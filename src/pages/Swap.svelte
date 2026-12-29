<script lang="ts">
  import ExRow from '../ui/ExRow.svelte';
  import Page from '../ui/Page.svelte';
  import Switch from '../ui/Switch.svelte';
  import { once, swapIn, swaps } from '../lib/actions';
  import { allExercises } from '../lib/exercises';
  import { active, best, exercise, fmtSet } from '../lib/lifting';
  import { go } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  let { i }: { i: number } = $props(); let always = $state(false);
  const d = $derived(store.data), w = $derived(active(d)), it = $derived(w?.items[i]), e = $derived(exercise(d, it?.exerciseId ?? '')), list = $derived(it ? swaps(e.id, allExercises(d.exercises)).filter((x) => !w!.items.some((y) => y.exerciseId == x.id)).slice(0, 8) : []), t = $derived(d.trainings.find((x) => x.id == w?.trainingId));
  const use = once(async (id: string) => { go(`log/${await swapIn(w!, i, id, always)}`, true); });
</script>
{#if !w || !it}<Page title="Not here any more" back="lift"><p></p></Page>{:else}
<Page title="Swap for today" back="workout">
  <div class="card"><span class="soft sm">Instead of</span><h2>{e.name}</h2></div>
  {#if t}<Switch on={always} label="Always use the new one" text="Off: {t.name} itself stays the same" onchange={(v) => { always = v; }} />{/if}
  <h2>Same muscles</h2>
  {#each list as x}{const b = $derived(best(d, x))}<ExRow e={x} text={b ? `Best ${fmtSet(b.set, x)}` : 'Not tried yet'} onclick={() => use(x.id)}>{#snippet right()}<span class="btn p s">Use</span>{/snippet}</ExRow>{/each}
  <button class="btn" onclick={() => go(`pick/swap/${i}${always ? '?always' : ''}`)}>Choose another</button>
</Page>{/if}
