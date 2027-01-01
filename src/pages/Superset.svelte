<script lang="ts">
  /** Which exercises are done in turn. For a training (t), or only for one workout (w). */
  import Page from '../ui/Page.svelte';
  import { exercise, link, partners, supersetName, unlink } from '../lib/lifting';
  import { router } from '../lib/router.svelte';
  import { newId, store } from '../lib/store.svelte';
  let { kind, id }: { kind: 't' | 'w'; id: string } = $props();
  const d = $derived(store.data), t = $derived(d.trainings.find((x) => x.id == id)), w = $derived(d.workouts.find((x) => x.id == id)), row = $derived(kind == 't' ? t : w), items = $derived(row?.items ?? []), from = router.route.query.get('x');
  let chosen = $state<string[]>(from ? [from] : []);
  const free = $derived(items.filter((_, i) => partners(items, i).length < 2)), sets = $derived(items.flatMap((x, i) => { const p = partners(items, i); return p.length > 1 && p[0] == i ? [{ name: supersetName(items, i), group: x.group!, names: p.map((k) => exercise(d, items[k]!.exerciseId).name) }] : []; })), picked = $derived(chosen.filter((x) => free.some((i) => i.exerciseId == x)));
  const save = (change: <T extends { exerciseId: string; group?: string }>(l: T[]) => T[]) => kind == 't' ? store.put('trainings', { ...t!, items: change(t!.items) }) : store.put('workouts', { ...w!, items: change(w!.items) });
  async function make() { const ids = picked; chosen = []; await save((l) => link(l, ids, newId())); }
  const tap = (x: string) => { chosen = chosen.includes(x) ? chosen.filter((y) => y != x) : [...chosen, x]; };
</script>
{#snippet foot()}{#if free.length > 1}<button class="btn p" disabled={picked.length < 2} onclick={make}>{picked.length < 2 ? 'Choose two or more' : `Make a superset of ${picked.length}`}</button>{:else}<button class="btn p" onclick={() => router.back()}>Done</button>{/if}{/snippet}
{#if !row}<Page title="Not here any more" back="lift"><p></p></Page>{:else}
<Page title="Supersets" back={kind == 't' ? `training/${id}` : w?.end ? `w/${id}` : 'workout'} {foot}>
  <p class="soft">You do one set of each in turn, and rest after the round.{kind == 'w' ? ' Only for this workout.' : ''}</p>
  {#each sets as s (s.group)}<div class="card on row"><span class="grow"><b class="acc">{s.name}</b><br>{s.names.join(' + ')}</span><button class="btn s" aria-label="Split {s.name}" onclick={() => save((l) => unlink(l, s.group))}>Split up</button></div>{/each}
  {#if free.length > 1}<h2>{sets.length ? 'Make another' : 'Which ones together?'}</h2>{#each free as i (i.exerciseId)}{const on = $derived(picked.includes(i.exerciseId))}<button class={['opt', on && 'on']} role="checkbox" aria-checked={on} onclick={() => tap(i.exerciseId)}><i></i><b>{exercise(d, i.exerciseId).name}</b></button>{/each}{/if}
</Page>{/if}
