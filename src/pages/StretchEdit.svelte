<script lang="ts">
  import Body from '../ui/Body.svelte';
  import Page from '../ui/Page.svelte';
  import Pose from '../ui/Pose.svelte';
  import Switch from '../ui/Switch.svelte';
  import { onFront } from '../lib/body';
  import { POSES } from '../lib/poses';
  import { once } from '../lib/actions';
  import { router } from '../lib/router.svelte';
  import { newId, store } from '../lib/store.svelte';
  import { timer } from '../lib/stretch-timer.svelte';
  import { EXTRA, holdsOf, nameOf, onFigure, stretchOf } from '../lib/stretching';
  import type { Muscle, Stretch, StretchMuscle } from '../lib/types';
  let { id, to = [], name = '' }: { id: string; to?: string[]; name?: string } = $props();
  // svelte-ignore state_referenced_locally
  const old = id == 'new' ? undefined : stretchOf(store.data, id);
  // svelte-ignore state_referenced_locally
  let f = $state<Omit<Stretch, 'id'>>({ name: old?.name ?? name, main: [...old?.main ?? []], pose: old?.pose ?? 'hip', sides: old?.sides ?? true, how: old?.how ?? '', photo: old?.photo }), all = $state(!!old), input = $state<HTMLInputElement>();
  const picks = $derived(all ? Object.keys(POSES) : Object.keys(POSES).slice(0, 8)), use = $derived(Object.fromEntries(f.main.filter(onFigure).map((m) => [m, 1]))), ok = $derived(!!f.name.trim() && f.main.length > 0);
  const flip = (m: StretchMuscle) => { f.main = f.main.includes(m) ? f.main.filter((x) => x != m) : [...f.main, m]; };
  /** Made small before it is saved, so backups stay small */
  async function photo(file?: File) { if (!file) return; try { const b = await createImageBitmap(file), k = Math.min(1, 640 / b.width), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d')!.drawImage(b, 0, 0, c.width, c.height); f.photo = c.toDataURL('image/jpeg', .8); } catch { store.say('This picture could not be read'); } if (input) input.value = ''; }
  const save = once(async () => {
    const row: Stretch = { ...$state.snapshot(f), name: f.name.trim(), how: f.how?.trim(), id: old?.id ?? newId(), own: old ? old.own : true }; await store.put('stretches', row);
    if (!old && to[0] == 'routine') { const r = store.data.routines.find((x) => x.id == to[1]); if (r) await store.put('routines', { ...r, items: [...r.items, { stretchId: row.id, hold: 60, sets: 1 }] }); }
    if (!old && to[0] == 'one') return timer.one(row.id); router.back('stretches');
  });
  async function del() { const x = old!, inUse = store.data.routines.filter((r) => r.items.some((i) => i.stretchId == x.id)); if (store.data.holds.some((h) => h.stretchId == x.id)) return store.say('You have used it, so it stays. Take it out of your routines instead'); router.back('stretches'); await store.put('routines', inUse.map((r) => ({ ...r, items: r.items.filter((i) => i.stretchId != x.id) }))); await store.remove({ stretches: [x.id] }, `${x.name} removed`, () => void store.put('routines', inUse)); }
</script>
{#snippet right()}<button class="btn p s" disabled={!ok} onclick={save}>Save</button>{/snippet}
<Page title={old ? old.name : 'New stretch'} back="stretches" {right}>
  {#if old}<div style="display:grid;place-items:center"><Pose s={f} w={230} /></div>{/if}
  <label><span class="lab">Name</span><span class="fld"><input bind:value={f.name} placeholder="For example Frog"></span></label>
  <div><span class="lab">Muscles: tap the body</span><div class="card"><div class="row" style="justify-content:center;gap:18px"><Body {use} h={190} which="front" onmuscle={flip} /><Body {use} h={190} which="back" onmuscle={flip} /></div><div class="pills" style="margin-top:10px">{#each EXTRA as m}<button class={['pill', f.main.includes(m) && 'on']} aria-pressed={f.main.includes(m)} onclick={() => flip(m)}>{nameOf(m)}</button>{/each}</div></div>{#if f.main.length}<p class="sm" style="margin-top:6px">{f.main.map(nameOf).join(', ')}</p>{/if}</div>
  <Switch on={f.sides} label="Left and right" text="Each side gets the full time" onchange={(v) => { f.sides = v; }} />
  <label><span class="lab">How to do it</span><textarea class="fld" rows="3" placeholder="Shown while you get ready" bind:value={f.how}></textarea></label>
  <div><span class="lab">Picture</span><div class="g">{#if f.photo}<button class="card on" style="padding:5px" aria-label="Your photo. Tap to remove it" onclick={() => { f.photo = undefined; }}><Pose s={f} w={200} /></button>{/if}{#each picks as p}<button class={['card', !f.photo && f.pose == p && 'on']} style="padding:5px" aria-label="Drawing: {p}" aria-pressed={!f.photo && f.pose == p} onclick={() => { f.pose = p; f.photo = undefined; }}><Pose s={{ pose: p }} w={200} /></button>{/each}<button class="card c sm" onclick={() => input?.click()}><b>Your own photo</b></button></div>{#if !all}<button class="btn s" style="margin-top:10px" onclick={() => { all = true; }}>More drawings</button>{/if}</div><input bind:this={input} type="file" accept="image/*" hidden aria-label="Photo" onchange={(e) => photo(e.currentTarget.files?.[0])}>
  {#if old?.own}<button class="btn s" onclick={del}>Delete it</button>{:else if old && store.data.stretches.some((x) => x.id == old.id)}<button class="btn s" onclick={async () => { router.back('stretches'); await store.remove({ stretches: [old!.id] }, 'Back to how it was'); }}>Back to how it was</button>{/if}
</Page>
<style>.g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}.g button{min-height:84px;display:grid;grid-template-columns:minmax(0,1fr);place-items:center}.g :global(.pose){width:100%!important}</style>
