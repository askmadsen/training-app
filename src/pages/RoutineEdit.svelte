<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Pose from '../ui/Pose.svelte';
  import Sortable from '../ui/Sortable.svelte';
  import Stepper from '../ui/Stepper.svelte';
  import { once } from '../lib/actions';
  import { go, router } from '../lib/router.svelte';
  import { newId, store } from '../lib/store.svelte';
  import { timer } from '../lib/stretch-timer.svelte';
  import { howLong, length, nameOf, stretchOf } from '../lib/stretching';
  import type { Routine, RoutineItem } from '../lib/types';
  /** item: the page for one stretch in the routine */
  let { id, item }: { id: string; item?: string } = $props();
  const d = $derived(store.data), s = $derived(store.settings), r = $derived(d.routines.find((x) => x.id == id)), it = $derived(r?.items.find((i) => i.stretchId == item)), save = (c: Partial<Routine>) => store.put('routines', { ...r!, ...c }), edit = (c: Partial<RoutineItem>) => save({ items: r!.items.map((i) => i.stretchId == item ? { ...i, ...c } : i) });
  function away(x: RoutineItem) { const rid = id, at = r!.items.indexOf(x), name = stretchOf(d, x.stretchId).name; void save({ items: r!.items.filter((i) => i.stretchId != x.stretchId) }); store.say(`${name} removed`, () => { const now = store.data.routines.find((y) => y.id == rid); if (now && !now.items.some((i) => i.stretchId == x.stretchId)) void store.put('routines', { ...now, items: now.items.toSpliced(at, 0, x) }); }); }
  const copy = once(async () => { const n: Routine = { ...r!, id: newId(), name: `${r!.name} 2`, order: Math.max(...d.routines.map((x) => x.order)) + 1 }; await store.put('routines', n); go(`routine/${n.id}`, true); store.say(`${n.name} is a copy`); });
  async function del() { const rid = id, used = d.weekdays.filter((w) => w.stretch == id), moved = d.moves.filter((w) => w.stretch == id), name = r!.name; router.back('stretch'); await store.put('weekdays', used.map((w) => ({ ...w, stretch: undefined }))); await store.put('moves', moved.map((w) => ({ ...w, stretch: undefined }))); await store.remove({ routines: [rid] }, `${name} removed. What you did stays`, () => { void store.put('weekdays', used); void store.put('moves', moved); }); }
</script>
{#if !r || (item && !it)}<Page title="Not here any more" back="stretch"><p></p></Page>
{:else if it}{const x = $derived(stretchOf(d, it.stretchId))}{const each = $derived(it.hold * it.sets / 60)}{const min = (n: number) => `${Math.round(n * 10) / 10} minute${n == 1 ? '' : 's'}`}
  {#snippet done()}<button class="btn p s" onclick={() => router.back(`routine/${id}`)}>Done</button>{/snippet}
  <Page title={x.name} back="routine/{id}" right={done}>
    <div style="display:grid;place-items:center"><Pose s={x} w={240} /></div>{#if x.how}<p class="soft">{x.how}</p>{/if}
    <div class="card"><Stepper label="Hold, seconds" size={46} min={5} max={900} step={5} value={it.hold} onchange={(hold) => edit({ hold })} /></div>
    <div class="card"><Stepper label="Sets" size={46} min={1} max={10} value={it.sets} onchange={(sets) => edit({ sets })} /></div>
    <div class="y"><b>{min(each)} for {x.main.map((m) => nameOf(m).toLowerCase()).join(' and ') || 'this stretch'}</b>{#if x.sides}<p class="soft sm">{min(each * 2)} in all, {min(each)} for each side</p>{/if}</div>
    {#if x.own}<button class="btn s" onclick={() => go(`stretch-edit/${x.id}`)}>Change name, muscles and picture</button>{/if}
  </Page>
{:else}
  {#snippet ok()}<button class="btn p s" onclick={() => router.back('stretch')}>Done</button>{/snippet}
  <Page title={r.name} back="stretch" right={ok}>
    <label class="fld"><span class="soft">Name</span><input style="text-align:right" value={r.name} onchange={(e) => { const v = e.currentTarget.value.trim(); if (v) void save({ name: v }); else e.currentTarget.value = r!.name; }}></label>
    {#if r.items.length}<div class="row sb"><b>About {Math.max(1, Math.round(length(d, r.items, s.ready) / 60))} minutes in all</b><span class="soft sm">Tap one to change it</span></div>{/if}
    <Sortable items={r.items} key={(i) => i.stretchId} name={(i) => stretchOf(d, i.stretchId).name} onorder={(items) => save({ items })}>{#snippet row(i)}{const x = $derived(stretchOf(d, i.stretchId))}<a class="grow row" style="margin:0 0 0 -6px" href="#/routine/{id}/{i.stretchId}"><Pose s={x} w={66} tile /><span><b>{x.name}</b><br><span class="soft sm">{howLong(d, i)}</span></span></a><button aria-label="Remove {x.name}" style="padding:12px 4px" onclick={() => away(i)}>✕</button>{/snippet}</Sortable>
    <button class={['btn', !r.items.length && 'p']} onclick={() => go(`stretches/routine/${id}`)}>+ Add stretches</button>
    <a class="card row" href="#/stretch-settings"><span class="grow"><b>Time to get ready</b><br><span class="soft sm">Before each stretch, and when you change side</span></span><span class="soft">{s.ready ? `${s.ready} s` : 'Off'} ›</span></a>
    {#if r.items.length}<button class="btn p" onclick={() => timer.start(r!)}>Start {r.name}</button>{/if}
    <div class="row"><button class="btn s grow" onclick={copy}>Copy it</button><button class="btn s grow" onclick={del}>Delete it</button></div>
  </Page>
{/if}
