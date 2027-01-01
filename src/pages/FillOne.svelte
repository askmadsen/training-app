<script lang="ts">
  /** One exercise of a workout that is written down afterwards */
  import { fillSets, likeLast, once, type Written } from '../lib/actions';
  import { amount, exercise, fmtSet, fmtSets, lastTime, perMachine, prefill, setsOf, supersetName } from '../lib/lifting';
  import { go } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import type { Workout, WorkoutItem } from '../lib/types';
  let { w, item, i }: { w: Workout; item: WorkoutItem; i: number } = $props(); let typed = $state<{ n?: string; reps?: string; weight?: string }>({});
  const d = $derived(store.data), e = $derived(exercise(d, item.exerciseId)), sets = $derived(setsOf(d, w.id, e.id)), last = $derived(lastTime(d, w, item)), first = $derived(prefill(d, w, item, 0)), time = $derived(e.count == 'time'), needs = $derived(perMachine(e) && !d.machines.some((m) => m.id == item.machineId)), name = $derived(supersetName(w.items, i));
  const n = $derived(typed.n ?? String(item.goal.length || last?.sets.length || 3)), reps = $derived(typed.reps ?? String(item.goal[0] ?? first.reps)), weight = $derived(typed.weight ?? amount(first.weight, first.unit).replace(/,/g, ''));
  const read = (s: string) => s.trim() == '' ? NaN : +s.trim().replace(',', '.').replace('−', '-'), kg = $derived(time && !typed.weight ? first.weight : first.unit == 'letter' ? /^[a-z]$/i.test(weight.trim()) ? weight.trim().toUpperCase().charCodeAt(0) - 64 : NaN : read(weight)), ok = $derived(Number.isInteger(read(n)) && read(n) >= 1 && read(n) <= 30 && Number.isInteger(read(reps)) && read(reps) >= 1 && Number.isFinite(kg) && (e.count == 'body' || kg >= 0));
  const put = once(async (l: Written[]) => { await fillSets(w, item, l); typed = {}; }), fill = () => put(Array.from({ length: read(n) }, () => ({ reps: read(reps), weight: kg, unit: first.unit }))), same = () => put(likeLast(w, item, last!.sets.length));
  const unit = $derived(e.count == 'body' ? `Extra ${first.unit}` : { kg: 'Kilos', lb: 'Pounds', block: 'Block', letter: 'Letter' }[first.unit]);
</script>
{#snippet box(label: string, value: string, key: 'n' | 'reps' | 'weight')}<label><span class="lab">{label}</span><span class="fld"><input aria-label="{label} of {e.name}" inputmode={key == 'weight' && (first.unit == 'letter' || e.count == 'body') ? 'text' : 'decimal'} {value} onfocus={(ev) => ev.currentTarget.select()} oninput={(ev) => { typed = { ...typed, [key]: ev.currentTarget.value }; }}></span></label>{/snippet}
<div class={['card stack', !sets.length && 'on']}>
  <div class="row sb"><span><b style="font-size:19px">{e.name}</b>{#if name}<br><span class="acc sm"><b>{name}</b></span>{/if}</span>{#if sets.length}<span class="ck on" role="img" aria-label="Written down">✓</span>{/if}</div>
  {#if sets.length}
    <div class="pills">{#each sets as s, k (s.id)}<button class="pill" aria-label="Change set {k + 1} of {e.name}" onclick={() => go(`log/${i}?w=${w.id}&set=${s.id}`)}>{fmtSet(s, e)}</button>{/each}<button class="pill" aria-label="One more set of {e.name}" onclick={() => go(`log/${i}?w=${w.id}`)}>+ Set</button></div>
    <p class="soft sm">Tap a set that was different: another weight, a drop, a pause.</p>
  {:else if needs}<p class="soft sm">New machine. Write the first set, and say if it shows kilos, pounds or blocks.</p><button class="btn p s" onclick={() => go(`log/${i}?w=${w.id}`)}>Write the first set</button>
  {:else}
    {#if last}<div class="row sb"><span class="soft sm">Last time {fmtSets(last.sets, e)}</span><button class="btn s" aria-label="{e.name}: same as last time" onclick={same}>Same again</button></div>{/if}
    <div class="three">{@render box('Sets', n, 'n')}{@render box(time ? 'Seconds' : 'Reps', reps, 'reps')}{#if !time}{@render box(unit, weight, 'weight')}{/if}</div>
    <button class="btn p s" disabled={!ok} aria-label="Fill in {e.name}" onclick={fill}>Fill in</button>
  {/if}
</div>
<style>.three{display:grid;grid-template-columns:repeat(auto-fit,minmax(70px,1fr));gap:10px}</style>
