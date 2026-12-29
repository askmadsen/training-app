<script lang="ts">
  import Page from '../ui/Page.svelte';
  import { gymNow, startSame, startStep } from '../lib/actions';
  import { exercise, fmtSet, machineOf, planState, planWeights } from '../lib/lifting';
  import { store } from '../lib/store.svelte';
  let { id }: { id: string } = $props(); const d = $derived(store.data), t = $derived(d.trainings.find((x) => x.id == id)), st = $derived(t && planState(d, t, store.now)), next = $derived(t?.plan?.steps[st?.next ?? 0] ?? []);
</script>
{#snippet foot()}<button class="btn" onclick={() => startSame(t!)}>Not yet</button><button class="btn p" onclick={() => startStep(t!, true)}>Change</button>{/snippet}
{#if !t || !st}<Page title="No rep plan here" back="lift"><p></p></Page>{:else}
<Page title={t.name} back="lift" {foot}>
  <div class="card hot"><b>Time for the next step</b><div class="num" style="font-size:40px;margin:4px 0">{next.join(', ')}</div><p class="soft sm">You have done {t.plan!.steps[t.plan!.step]!.join(', ')} in {st.done} workouts</p></div>
  {#each t.plan!.exerciseIds.filter((x) => t!.items.some((i) => i.exerciseId == x)) as x}{const e = $derived(exercise(d, x))}{const p = $derived(planWeights(d, t, x, next, machineOf(d, t!.items.find((i) => i.exerciseId == x)!, gymNow())?.id))}<h2>{e.name}</h2>{#if p.now && p.weights}<table><tbody><tr><th>Set</th><th>Until now</th><th>From today</th></tr>{#each next as r, i}<tr><td>{i + 1}</td><td class="soft">{p.now.sets[i] ? fmtSet(p.now.sets[i], e) : '–'}</td><td><b>{fmtSet({ reps: r, weight: p.weights[i]!, unit: p.unit }, e)}</b></td></tr>{/each}</tbody></table>{:else}<p class="soft sm">Not done yet, so you choose the weight.</p>{/if}{/each}
  <p class="soft sm">Each set gets the weight you last used for that many reps. New reps get one step more.</p>
</Page>{/if}
