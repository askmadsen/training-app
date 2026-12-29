<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Shoe from '../ui/Shoe.svelte';
  import Switch from '../ui/Switch.svelte';
  import { ymd } from '../lib/dates';
  import { router } from '../lib/router.svelte';
  import { lastUsed, shoeKm } from '../lib/running';
  import { newId, store } from '../lib/store.svelte';
  import { untrack } from 'svelte';
  import type { Shoe as S } from '../lib/types';
  let { id }: { id: string } = $props(); const d = $derived(store.data), old = $derived(d.shoes.find((x) => x.id == id));
  let s = $state<S>(untrack(() => old ? { ...old, for: [...old.for] } : { id: newId(), name: '', color: '#3f7fe0', startKm: 0, limit: 700, isDefault: !store.data.shoes.some((x) => !x.retired), for: [] })), from = $state(''), to = $state(store.today);
  const COLORS = [['#2f9e6e', 'Green'], ['#3f7fe0', 'Blue'], ['#dc4b4b', 'Red'], ['#e59a2f', 'Orange'], ['#8b93a0', 'Grey'], ['#e8eaee', 'White'], ['#4b525c', 'Black'], ['#c45fb0', 'Pink']] as const, FOR = [['Trail', 'Trail'], ['Intervals', 'Intervals'], ['Race', 'Races'], ['Long run', 'Long runs']] as const, km = $derived(old ? shoeKm(d, old) : s.startKm), hits = $derived(from ? d.runs.filter((r) => ymd(r.start) >= from && ymd(r.start) <= to) : []);
  async function keep(c: Partial<S> = {}) { const x = { ...$state.snapshot(s), ...c }; if (!x.name.trim()) x.name = 'Running shoes'; x.startKm = Math.max(0, +x.startKm || 0); x.limit = Math.max(1, +x.limit || 700); if (x.isDefault) await store.put('shoes', d.shoes.filter((y) => y.isDefault && y.id != x.id).map((y) => ({ ...y, isDefault: false }))); await store.put('shoes', x); }
  async function save() { await keep(); router.back('shoes'); }
  async function give() { const before = new Map(hits.map((r) => [r.id, r.shoes])); await keep(); await store.put('runs', hits.map((r) => ({ ...r, shoes: [{ shoeId: s.id, dist: r.dist }] }))); store.say(`${before.size} ${before.size == 1 ? 'run' : 'runs'} moved to this pair`, () => void store.put('runs', store.data.runs.filter((r) => before.has(r.id)).map((r) => ({ ...r, shoes: before.get(r.id) })))); from = ''; }
  /** New runs need a default pair: without one they would be counted on nothing. The one used last takes over. */
  async function next() { if (!old?.isDefault) return; const l = d.shoes.filter((x) => !x.retired && x.id != id).sort((a, b) => (lastUsed(d, b) ?? 0) - (lastUsed(d, a) ?? 0))[0]; if (l) { await store.put('shoes', { ...l, isDefault: true }); return l.name; } }
  async function retire() { const back = !!old!.retired, to = back ? undefined : await next(); await keep({ retired: !back, isDefault: false }); if (to) store.say(`New runs go to ${to} now`); router.back('shoes'); }
  async function away() { const row = old!, sid = id, to = await next(); await store.remove({ shoes: [sid] }, `${row.name} removed${to ? `. New runs go to ${to}` : ''}`, () => { if (to) void store.put('shoes', store.data.shoes.filter((x) => x.isDefault && x.id != sid).map((x) => ({ ...x, isDefault: false }))); }); router.back('shoes'); }
</script>
{#snippet right()}<button class="btn p s" onclick={save}>Save</button>{/snippet}
<Page title={old ? old.name : 'New shoes'} back="shoes" {right}>
  <div style="display:grid;place-items:center;padding:6px 0"><Shoe color={s.color} worn={km / (s.limit || 700)} w={240} />{#if old}<b class="num" style="font-size:27px;margin-top:8px">{Math.round(km)} km</b>{/if}</div>
  <label><span class="lab">Name</span><span class="fld"><input placeholder="Blue everyday shoes" bind:value={s.name}></span></label>
  <div><span class="lab">Colour</span><div class="sws">{#each COLORS as [c, n]}<button aria-label={n} class={[s.color == c && 'on']} style="background:{c}" onclick={() => { s.color = c; }}></button>{/each}</div></div>
  <div class="row"><label class="grow"><span class="lab">Already run</span><span class="fld"><input type="number" inputmode="numeric" min="0" bind:value={s.startKm}><span class="soft">km</span></span></label><label class="grow"><span class="lab">Worn out at</span><span class="fld"><input type="number" inputmode="numeric" min="1" bind:value={s.limit}><span class="soft">km</span></span></label></div>
  <Switch on={s.isDefault} label="Use as default" text="New runs are counted on this pair" onchange={(v) => { s.isDefault = v; if (v) s.retired = false; }} />
  <div><span class="lab">Choose by itself for</span><div class="pills">{#each FOR as [k, t]}<button class={['pill', s.for.includes(k) && 'on']} aria-pressed={s.for.includes(k)} onclick={() => { s.for = s.for.includes(k) ? s.for.filter((x) => x != k) : [...s.for, k]; }}>{t}</button>{/each}</div></div>
  {#if d.runs.length}<div class="card stack"><b>Give it to old runs</b><div class="row g8"><label class="fld grow"><input type="date" aria-label="From" max={store.today} bind:value={from}></label><span>–</span><label class="fld grow"><input type="date" aria-label="To" max={store.today} bind:value={to}></label></div><button class="btn s" disabled={!hits.length} onclick={give}>{from ? `Use it for ${hits.length} ${hits.length == 1 ? 'run' : 'runs'}` : 'Choose the dates first'}</button></div>{/if}
  {#if old}<div class="row"><button class="btn s grow" onclick={retire}>{old.retired ? 'Use it again' : 'Retire it'}</button>{#if !d.runs.some((r) => r.shoes?.some((x) => x.shoeId == id))}<button class="btn s grow" onclick={away}>Remove</button>{/if}</div><p class="soft sm">Retired pairs keep their kilometres.</p>{/if}
</Page>
