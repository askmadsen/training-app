<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Seg from '../ui/Seg.svelte';
  import Stepper from '../ui/Stepper.svelte';
  import Switch from '../ui/Switch.svelte';
  import { exercise, num, perMachine, ruleFor, step } from '../lib/lifting';
  import { go } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import type { MoreRule } from '../lib/types';
  let { id }: { id?: string } = $props(); const d = $derived(store.data), e = $derived(id ? exercise(d, id) : undefined), own = $derived(!!e?.more), r = $derived(e ? ruleFor(e, store.settings) : store.settings.more), row = () => d.exercises.find((x) => x.id == id) ?? e!;
  const save = (c: Partial<MoreRule>) => id ? store.put('exercises', { ...row(), more: { ...e!.more, ...c } }) : store.set('more', { ...r, ...c });
</script>
<Page title={e ? `More weight: ${e.name}` : 'More weight'} back={id ? `ex/${id}` : 'settings'}>
  {#if id}<Seg label="Rule" options={[[false, 'As for all'], [true, 'Own rule']]} value={own} onchange={(v) => void store.put('exercises', { ...row(), more: v ? { ...r } : undefined })} />{/if}
  {#if !id || own}<Switch on={r.on} label="Suggest more weight" onchange={(on) => save({ on })} />{#if r.on}
    <div class="card"><Stepper label="All reps in this many workouts in a row" size={40} min={1} max={12} value={r.workouts} onchange={(workouts) => save({ workouts })} /></div>
    <div class="card"><Stepper label="At most this many days between them" size={40} min={2} max={60} value={r.days} onchange={(days) => save({ days })} /></div>
    <div><span class="lab">Raise</span><Seg label="Raise" options={[['all', 'Every set'], ['last', 'Only the last set']] as ['all' | 'last', string][]} value={r.raise} onchange={(raise) => save({ raise })} /></div>{/if}
  {:else}<p class="soft">{r.on ? `All reps in ${r.workouts} workouts in a row, at most ${r.days} days apart.` : 'Off for all exercises.'}</p>{/if}
  {#if e && !perMachine(e)}<button class="card row" onclick={() => go(`ex/${id}`)}><b class="grow">Smallest step</b><span class="soft">{num(step(e, e.unit ?? 'kg'))} {e.unit ?? 'kg'} ›</span></button>{:else if !e}<div class="card"><b>Smallest step</b><p class="soft sm">Barbell 2.5 kg, dumbbell 2 kg each, and the next one on a machine. Change it for one exercise under Exercises.</p></div><p class="soft sm">Everything here can also be changed for one exercise.</p>{/if}
</Page>
