<script lang="ts">
  import ExRow from '../ui/ExRow.svelte';
  import Page from '../ui/Page.svelte';
  import Switch from '../ui/Switch.svelte';
  import { gymNow, swaps } from '../lib/actions';
  import { allExercises } from '../lib/exercises';
  import { active, best, exercise, fmtSet, machineFor, setsOf } from '../lib/lifting';
  import { go } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  let { i }: { i: number } = $props(); let always = $state(false);
  const d = $derived(store.data), w = $derived(active(d)), it = $derived(w?.items[i]), e = $derived(exercise(d, it?.exerciseId ?? '')), list = $derived(it ? swaps(e.id, allExercises(d.exercises)).filter((x) => !w!.items.some((y) => y.exerciseId == x.id)).slice(0, 8) : []), t = $derived(d.trainings.find((x) => x.id == w?.trainingId));
  async function use(id: string) {
    const nu = { exerciseId: id, goal: it!.goal, machineId: machineFor(d, id, w!.gymId ?? gymNow())?.id }, started = setsOf(d, w!.id, e.id).length > 0, items = started ? w!.items.toSpliced(i + 1, 0, nu) : w!.items.with(i, nu); await store.put('workouts', { ...w!, items });
    if (always && t) await store.put('trainings', { ...t, items: t.items.map((x) => x.exerciseId == e.id ? { ...x, exerciseId: id } : x), plan: t.plan && { ...t.plan, exerciseIds: t.plan.exerciseIds.map((x) => x == e.id ? id : x) } }); go(`log/${started ? i + 1 : i}`, true);
  }
</script>
<Page title="Swap for today" back="workout">
  <div class="card"><span class="soft sm">Instead of</span><h2>{e.name}</h2></div>
  {#if t}<Switch on={always} label="Always use the new one" text="Off: {t.name} itself stays the same" onchange={(v) => { always = v; }} />{/if}
  <h2>Same muscles</h2>
  {#each list as x}{const b = $derived(best(d, x))}<ExRow e={x} text={b ? `Best ${fmtSet(b.set, x)}` : 'Not tried yet'} onclick={() => use(x.id)}>{#snippet right()}<span class="btn p s">Use</span>{/snippet}</ExRow>{/each}
  <button class="btn" onclick={() => go(`pick/swap/${i}${always ? '?always' : ''}`)}>Choose another</button>
</Page>
