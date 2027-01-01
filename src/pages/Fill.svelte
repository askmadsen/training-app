<script lang="ts">
  /** Writes down a workout that is over: all sets of an exercise at once, and then only the ones that were different */
  import Page from '../ui/Page.svelte';
  import FillOne from './FillOne.svelte';
  import { finishLater, once } from '../lib/actions';
  import { clock, dayLong, ymd } from '../lib/dates';
  import { go, router } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  let { id }: { id: string } = $props(); const d = $derived(store.data), w = $derived(d.workouts.find((x) => x.id == id)), any = $derived(d.sets.some((s) => s.workoutId == id));
  const done = once(async () => { if (await finishLater(w!)) go(`done/${id}`, true); else { store.say('Nothing was written, so nothing was saved'); router.back('lift'); } });
</script>
{#snippet foot()}<button class="btn p" disabled={!any} onclick={done}>{any ? 'Done' : 'Fill in one exercise first'}</button>{/snippet}
{#if !w}<Page title="Not here any more" back="lift"><button class="btn p" onclick={() => go('lift', true)}>To Lifting</button></Page>{:else}
<Page title={w.name} back="lift" {foot}>
  <p class="soft sm" style="margin-top:-8px">{dayLong(ymd(w.start))}, {clock(w.start)} to {clock(w.end!)}</p>
  {#each w.items as item, i (item.exerciseId)}<FillOne {w} {item} {i} />{:else}<p class="soft">Add the exercises you did.</p>{/each}
  <button class={['btn', !w.items.length && 'p']} onclick={() => go(`pick/old/${id}`)}>+ Add an exercise</button>
  {#if w.items.length > 1}<button class="btn s" onclick={() => go(`superset/w/${id}`)}>Supersets</button>{/if}
</Page>{/if}
