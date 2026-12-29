<script lang="ts">
  import Opt from '../ui/Opt.svelte';
  import Page from '../ui/Page.svelte';
  import { joinExercises, once } from '../lib/actions';
  import { alike, allExercises, search } from '../lib/exercises';
  import { exercise, history, setsFor } from '../lib/lifting';
  import { short, ymd } from '../lib/dates';
  import { go } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  let { id }: { id: string } = $props(); let other = $state<string>(), keep = $state<string>(), q = $state(''); const d = $derived(store.data), a = $derived(exercise(d, id)), b = $derived(other ? exercise(d, other) : undefined), kept = $derived(keep ?? (b && setsFor(d, b.id).length > setsFor(d, a.id).length ? b.id : id)), info = (x: string) => { const h = history(d, x); return h.length ? `${h.length} ${h.length == 1 ? 'workout' : 'workouts'} since ${short(ymd(h.at(-1)!.workout.start))}` : 'Not used yet'; };
  const list = $derived((q ? search(q, allExercises(d.exercises)) : allExercises(d.exercises).toSorted((x, y) => alike(y.name, a.name) + (setsFor(d, y.id).length ? .3 : 0) - alike(x.name, a.name) - (setsFor(d, x.id).length ? .3 : 0))).filter((x) => x.id != id).slice(0, 8));
  const join = once(async () => { const stay = kept, away = stay == id ? other! : id; await joinExercises(stay, away); store.say('They are one exercise now'); go(`progress/${stay}`, true); });
</script>
{#snippet foot()}{#if b}<button class="btn" onclick={() => { other = undefined; keep = undefined; }}>Another</button><button class="btn p" onclick={join}>Join</button>{/if}{/snippet}
<Page title="Join two exercises" back="ex/{id}" {foot}>
  <p class="soft sm">The same thing under two names? Put them together, and keep all workouts.</p>
  <div class="card"><b>{a.name}</b><br><span class="soft sm">{info(id)}</span></div>
  {#if b}<div class="card"><b>{b.name}</b><br><span class="soft sm">{info(b.id)}</span></div><div><span class="lab">Keep this name</span><div class="stack"><Opt on={kept == id} title={a.name} onclick={() => { keep = id; }} /><Opt on={kept == b.id} title={b.name} onclick={() => { keep = b!.id; }} /></div></div>
    <div class="card"><b>Afterwards</b><p class="soft sm">{new Set([...setsFor(d, id), ...setsFor(d, b.id)].map((s) => s.workoutId)).size} workouts under one name. Records are worked out again. This cannot be undone, so save a backup first if you are not sure.</p></div>{#if a.count != b.count}<div class="y"><b>They are counted in two ways</b><p class="soft sm">The numbers stay as you wrote them, but they cannot be compared.</p></div>{/if}
  {:else}<h2>Join it with</h2><label class="fld"><input type="search" placeholder="Search" aria-label="Search" bind:value={q}></label>{#each list as x}<button class="card row" onclick={() => { other = x.id; }}><span class="grow"><b>{x.name}</b><br><span class="soft sm">{info(x.id)}</span></span><span class="soft">›</span></button>{/each}{/if}
</Page>
