<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Seg from '../ui/Seg.svelte';
  import Shoe from '../ui/Shoe.svelte';
  import { dayShort, ymd } from '../lib/dates';
  import { router } from '../lib/router.svelte';
  import { km, sessions, shoeKm, splitShoes } from '../lib/running';
  import { store } from '../lib/store.svelte';
  let { id }: { id: string } = $props(); const d = $derived(store.data), s = $derived(sessions(d.runs, store.settings.gap).find((x) => x.runs.some((r) => r.id == id))), total = $derived(s?.dist ?? 0), list = $derived(d.shoes.filter((x) => !x.retired || used.some((u) => u.shoeId == x.id)));
  const used = $derived.by(() => { const out: { shoeId: string; dist: number }[] = []; for (const r of s?.runs ?? []) for (const x of r.shoes ?? []) { const l = out.at(-1); if (l?.shoeId == x.shoeId) l.dist += x.dist; else out.push({ ...x }); } return out; });
  let two = $state<boolean>(), a = $state<string>(), b = $state<string>(), cut = $state<number>(), pick = $state<'a' | 'b'>();
  const isTwo = $derived(two ?? used.length > 1), A = $derived(a ?? used[0]?.shoeId ?? list.find((x) => x.isDefault)?.id ?? list[0]?.id), B = $derived(b ?? (used.length > 1 ? used.at(-1)!.shoeId : undefined) ?? list.find((x) => x.id != A)?.id), at = $derived(Math.min(total, cut ?? (used.length > 1 ? used[0]!.dist : total / 2))), get = (x?: string) => d.shoes.find((y) => y.id == x);
  const marks = $derived.by(() => { const r = s?.runs.length == 1 ? s.runs[0]! : undefined, l = s?.parts.length ? s.parts.map((p) => p.dist) : r && r.laps.length > 1 ? r.laps.map((x) => x.dist) : []; let sum = 0; return l.slice(0, -1).map((x, i) => ({ n: i + 1, d: sum += x })); });
  async function save() { if (!s || !A) return; let left = isTwo && B ? at : total; await store.put('runs', s.runs.map((r) => { const x = Math.min(r.dist, left); left -= x; return { ...r, shoes: isTwo && B && x < r.dist ? x > 0 ? splitShoes(r.dist, A, B, x) : [{ shoeId: B, dist: r.dist }] : [{ shoeId: A, dist: r.dist }] }; })); router.back(`r/${id}`); }
</script>
{#snippet foot()}<button class="btn p" disabled={!A} onclick={save}>Save</button>{/snippet}
{#snippet card(which: 'a' | 'b', x: string | undefined, n: number)}{const sh = $derived(get(x))}<button class={['card row', pick == which && 'on']} onclick={() => { pick = pick == which ? undefined : which; }}>{#if sh}<Shoe color={sh.color} worn={shoeKm(d, sh) / sh.limit} w={96} />{/if}<span class="grow"><b>{sh?.name ?? 'Choose'}</b><br><span class="soft sm">Change ›</span></span><span class="num" style="font-size:26px">{km(n)}<small style="font-size:15px"> km</small></span></button>{#if pick == which}{#each list as y}<button class="opt" onclick={() => { if (which == 'a') a = y.id; else b = y.id; pick = undefined; }}><Shoe color={y.color} w={56} /><b class="grow">{y.name}</b></button>{/each}{/if}{/snippet}
{#if !s}<Page title="Not here any more" back="run"><p></p></Page>{:else if !list.length}<Page title="Shoes for this run" back="r/{id}"><p>Add your shoes first.</p><a class="btn p" href="#/shoe/new">+ New shoes</a></Page>{:else}
<Page title="Shoes for this run" back="r/{id}" {foot}>
  <div class="row sb"><b>{s.kind}, {dayShort(ymd(s.start))}</b><b>{km(total)} km</b></div>
  <Seg label="How many pairs" options={[[false, 'One pair'], [true, 'Two pairs']]} value={isTwo} onchange={(v) => { two = v; }} />
  {@render card('a', A, isTwo ? at : total)}
  {#if isTwo}{@render card('b', B, total - at)}
    <div style="padding:6px"><input type="range" aria-label="Where you changed shoes" min="0" max={Math.round(total)} step="100" value={at} oninput={(e) => { cut = +e.currentTarget.value; }} style="width:100%;height:34px;accent-color:var(--acc)"><div class="row sb sm soft"><span>0 km</span><span>Drag to where you changed</span><span>{km(total)}</span></div></div>
    {#if marks.length}<div><span class="lab">Or after a {s.parts.length ? 'part' : 'lap'}</span><div class="pills">{#each marks.slice(0, 24) as m}<button class={['pill', Math.abs(m.d - at) < 1 && 'on']} onclick={() => { cut = m.d; }}>{m.n}: {km(m.d)} km</button>{/each}</div></div>{/if}{/if}
  <p class="soft sm">Every other run still goes to the default pair.</p>
</Page>{/if}
