<script lang="ts">
  import Body from '../ui/Body.svelte';
  import Page from '../ui/Page.svelte';
  import Progress from './Progress.svelte';
  import { gymNow, once, startEmpty, startTraining } from '../lib/actions';
  import { usesOf } from '../lib/body';
  import { ago, dayShort, daysAgo, ymd } from '../lib/dates';
  import { active, best, exercise, finished, fmtSet, num, setsFor, setsOf, volume } from '../lib/lifting';
  import { go, router } from '../lib/router.svelte';
  import { newId, store } from '../lib/store.svelte';
  import type { Training } from '../lib/types';
  const d = $derived(store.data), s = $derived(store.settings), list = $derived(d.trainings.toSorted((a, b) => a.order - b.order)), done = $derived(finished(d)), w = $derived(active(d));
  const last = (t: Training) => { const x = done.find((y) => y.trainingId == t.id); return x ? ago(daysAgo(x.start, store.now)) : 'not done yet'; };
  const used = $derived([...new Set(d.sets.map((x) => x.exerciseId))].map((id) => exercise(d, id)).sort((a, b) => setsFor(d, b.id).length - setsFor(d, a.id).length)), pick = $derived(router.route.query.get('ex') ?? used[0]?.id);
  const create = once(async () => { const t: Training = { id: newId(), name: list.length ? `Training ${list.length + 1}` : 'My training', color: '', items: [], order: Math.max(-1, ...list.map((x) => x.order)) + 1 }; await store.put('trainings', t); go(`training/${t.id}`); });
</script>
{#snippet right()}{#if d.gyms.length > 1}<label class="pill"><select aria-label="Gym" value={gymNow()} onchange={(e) => store.set('gymId', e.currentTarget.value)}>{#each d.gyms as g}<option value={g.id}>{g.name}</option>{/each}</select></label>{/if}{/snippet}
{#snippet trainings()}
  {#each list as t (t.id)}{const es = $derived(t.items.map((i) => exercise(d, i.exerciseId)))}<div class="card row"><a class="grow row" href="#/training/{t.id}"><Body use={usesOf(es)} h={80} which="both" /><span class="grow"><b style="font-size:19px">{t.name}</b><br><span class="soft sm">{last(t)}</span><br><span class="soft sm names">{es.map((e) => e.name).join(', ') || 'No exercises yet'}</span></span></a><button class="btn p s" disabled={!t.items.length && !t.free} aria-label="Start {t.name}" onclick={() => startTraining(t)}>Start</button></div>{/each}
  {#if !list.length}<div class="y"><b>Start any way you like</b><p class="soft sm">Tap <b>Empty workout</b> and add exercises as you go. Afterwards you can save it as a training. Or make a training first.</p></div>{/if}
  <div class="row"><button class={['btn s grow', !list.length && 'p']} onclick={startEmpty}>Empty workout</button><button class="btn s grow" onclick={create}>+ Training</button></div>
  <button class="btn s" onclick={() => go('later')}>Write down a workout you have done</button>
{/snippet}
{#snippet recent()}{#if done.length}<div class="row sb"><h2>Recent</h2><a class="link sm" href="#/history">See all</a></div>{#each done.slice(0, 4) as x (x.id)}{const sets = $derived(setsOf(d, x.id))}{const v = $derived(volume(d, sets))}<a class="card row" href="#/w/{x.id}"><span class="grow"><b>{x.name}</b><br><span class="soft sm">{dayShort(ymd(x.start))}, {sets.length} sets</span></span><span>{v ? `${num(Math.round(v))} kg` : ''}</span></a>{/each}{/if}{/snippet}
<Page title="Lifting" {right} wide={store.wide}>
  {#if w}<button class="card on row" onclick={() => go('workout')}><b class="grow">{w.name} is not finished</b><span class="acc"><b>Continue ›</b></span></button>{/if}
  {#if store.wide}<div class="cols" style="grid-template-columns:400px minmax(0,1fr)"><div>{@render trainings()}<div class="card"><div class="row sb"><h2>Exercises</h2><a class="link sm" href="#/exercises">All</a></div>{#each used.slice(0, 14) as e}{const b = $derived(best(d, e))}<button class="li" style={e.id == pick ? 'background:var(--tint);border-radius:var(--r);padding:10px' : ''} onclick={() => go(`lift?ex=${e.id}`, true)}><b class="grow">{e.name}</b><span class="soft">{b ? fmtSet(b.set, e) : ''}</span></button>{:else}<p class="soft sm">Shown when you have trained</p>{/each}</div></div><div>{#if pick}{#key pick}<Progress id={pick} inside />{/key}{/if}{@render recent()}</div></div>
  {:else}{@render trainings()}{@render recent()}<a class="card row" href="#/exercises"><b class="grow">Exercises and gyms</b><span class="soft">›</span></a>{/if}
</Page>
<style>.names{display:-webkit-box;-webkit-line-clamp:2;line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}</style>
