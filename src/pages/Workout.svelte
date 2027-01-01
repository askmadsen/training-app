<script lang="ts">
  import Body from '../ui/Body.svelte';
  import Page from '../ui/Page.svelte';
  import RestBar from './RestBar.svelte';
  import { doneWith, finish } from '../lib/actions';
  import { uses } from '../lib/body';
  import { active, doneCount, exercise, fmtGoal, fmtSets, lastTime, setsOf, supersetName } from '../lib/lifting';
  import { go, router } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  const d = $derived(store.data), w = $derived(active(d)), first = $derived(w ? w.items.findIndex((i) => !i.skipped && !doneWith(w!, i)) : -1), n = $derived(w ? doneCount(d, w) : 0);
  async function end() { const id = w!.id; if (await finish(w!)) go(`done/${id}`, true); else { store.say('Nothing was logged, so nothing was saved'); router.back('lift'); } }
</script>
{#snippet right()}<b>{n} of {w!.items.length}</b>{/snippet}
{#snippet foot()}<button class="btn p" onclick={end}>Finish workout</button>{/snippet}
{#if !w}<Page title="No workout right now" back="lift"><button class="btn p" onclick={() => go('lift', true)}>To Lifting</button></Page>{:else}
<Page title={w.name} back="lift" {right} {foot}>
  <div class="bar"><i style="width:{w.items.length ? n / w.items.length * 100 : 0}%"></i></div>
  <RestBar />
  {#each w.items as it, i}{const e = $derived(exercise(d, it.exerciseId))}{const sets = $derived(setsOf(d, w.id, it.exerciseId))}{const ok = $derived(doneWith(w, it))}{const left = $derived(it.goal.length - sets.length)}{const before = $derived(sets.length || it.skipped ? undefined : lastTime(d, w, it))}
    <button class={['card row', i == first && 'on']} style={it.skipped ? 'opacity:.55' : ''} onclick={() => go(`log/${i}`)}><Body use={uses(e)} h={60} /><span class="grow"><b style="font-size:19px">{e.name}</b>{#if supersetName(w.items, i)}<br><span class="acc sm"><b>{supersetName(w.items, i)}</b></span>{/if}<br><span class="soft sm">{it.skipped ? 'Skipped today' : sets.length ? fmtSets(sets, e) + (left > 0 ? `, ${left} ${left == 1 ? 'set' : 'sets'} left` : '') : it.goal.length ? `Goal ${fmtGoal(it.goal, e.count == 'time')}${e.count == 'time' ? '' : ' reps'}` : before ? '' : 'Not started'}{#if before}{#if it.goal.length}<br>{/if}Last time {fmtSets(before.sets, e)}{/if}</span></span>{#if ok}<span class="ck on">✓</span>{:else if !it.skipped}<span class={['btn s', i == first && 'p']}>Log</span>{/if}</button>{/each}
  <button class="btn" onclick={() => go('pick/workout')}>+ Add an exercise</button>
  {#if w.items.length > 1}<button class="btn s" onclick={() => go(`superset/w/${w.id}`)}>Supersets</button>{/if}
</Page>{/if}
