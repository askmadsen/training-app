<script lang="ts">
  import ExRow from '../ui/ExRow.svelte';
  import Page from '../ui/Page.svelte';
  import { picked } from './picking';
  import { gymNow } from '../lib/actions';
  import { allExercises, search } from '../lib/exercises';
  import { active, best, fmtSet, fmtSets, history, perMachine, setsFor } from '../lib/lifting';
  import { go, router } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import type { Exercise } from '../lib/types';
  let { to }: { to: string[] } = $props(); let q = $state(router.route.query.get('q') ?? ''), f = $state('All'), n = $state(30);
  const d = $derived(store.data), browse = $derived(!to.length), used = $derived(new Set(d.sets.map((s) => s.exerciseId))), gym = $derived(gymNow()), all = $derived(allExercises(d.exercises).filter((e) => !e.gymId || browse || !gym || e.gymId == gym || !d.gyms.some((g) => g.id == e.gymId))), taken = $derived(new Set(to[0] == 'workout' || to[0] == 'swap' ? active(d)?.items.map((i) => i.exerciseId) : to[0] == 'training' ? d.trainings.find((t) => t.id == to[1])?.items.map((i) => i.exerciseId) : []));
  const fits = (e: Exercise) => f == 'All' || (f == 'Mine' ? used.has(e.id) || e.own : f == 'Machine' ? perMachine(e) && e.equip == 'machine' : f == 'Body weight' ? e.equip == 'body' : e.equip == f.toLowerCase()), found = $derived(search(q, all.filter(fits)).toSorted((a, b) => q ? 0 : a.name < b.name ? -1 : 1)), most = $derived(all.filter((e) => used.has(e.id)).sort((a, b) => setsFor(d, b.id).length - setsFor(d, a.id).length));
  const text = (e: Exercise) => { const h = history(d, e.id)[0]; if (h && !browse) return fmtSets(h.sets, e); const b = browse && best(d, e); return b ? `Best ${fmtSet(b.set, e)}` : [e.main.map((m) => m[0]!.toUpperCase() + m.slice(1)).join(', '), e.equip == 'body' ? 'body weight' : e.equip].filter(Boolean).join(' · '); };
  const create = () => go(`new/${to.join('/')}?q=${encodeURIComponent(q.trim())}${router.route.query.has('always') ? '&always' : ''}`);
</script>
{#snippet right()}{#if browse}<button class="btn s" onclick={() => go('gyms')}>Gyms</button>{/if}{/snippet}
{#snippet row(e: Exercise)}<ExRow {e} text={text(e)} onclick={() => picked(e, to, router.route.query.has('always'))}>{#snippet right()}{#if taken.has(e.id)}<span class="tag">Already in</span>{:else if used.has(e.id) && !browse}<span class="tag">Yours</span>{/if}{/snippet}</ExRow>{/snippet}
<Page title={browse ? 'Exercises' : to[0] == 'workout' && !active(d)?.items.length ? 'What are you doing?' : 'Add an exercise'} back={browse ? 'lift' : to[0] == 'training' ? `training/${to[1]}` : to[0] ?? ''} {right}>
  <label class="fld"><input type="search" placeholder="Search, or write a new name" aria-label="Search" bind:value={q} oninput={() => { n = 30; }}></label>
  {#if !q && f == 'All' && most.length && !browse}<h2>You use these most</h2>{#each most.slice(0, 8) as e (e.id)}{@render row(e)}{/each}<h2>All exercises</h2>{/if}
  <div class="pills">{#each ['All', 'Mine', 'Barbell', 'Dumbbell', 'Machine', 'Cable', 'Body weight'] as x}<button class={['pill', f == x && 'on']} aria-pressed={f == x} onclick={() => { f = x; n = 30; }}>{x}</button>{/each}</div>
  {#each found.slice(0, n) as e (e.id)}{@render row(e)}{/each}
  {#if found.length > n}<button class="btn s" onclick={() => { n += 60; }}>Show more</button>{/if}
  <div class="card" style="border:2px dashed var(--acc)"><b>Not here?</b><p class="soft sm" style="margin:2px 0 10px">Your gym may have something special</p><button class="btn p s" style="width:100%" onclick={create}>+ {q.trim() ? `Create “${q.trim()}”` : 'New exercise'}</button></div>
</Page>
