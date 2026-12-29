<script lang="ts">
  /** Logging sets, one line per set. Everything is filled in from last time, so one tap is usually enough. */
  import Page from '../ui/Page.svelte';
  import Seg from '../ui/Seg.svelte';
  import Stepper from '../ui/Stepper.svelte';
  import RestBar from './RestBar.svelte';
  import { editItem, gymNow, newMachine, nextUp, saveSet, suggestion } from '../lib/actions';
  import { dayShort, short, ymd } from '../lib/dates';
  import { CRUSH, isGripper } from '../lib/exercises';
  import { active, exercise, fmtSet, fmtSets, history, kilos, lastTime, LB, machineName, num, perMachine, prefill, restFor, setsOf, snoozeUntil, step } from '../lib/lifting';
  import { go } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import type { SetRow, Unit, WorkoutItem } from '../lib/types';
  let { i, wid }: { i: number; wid?: string } = $props();
  const d = $derived(store.data), w = $derived(wid ? d.workouts.find((x) => x.id == wid) : active(d)), item = $derived(w?.items[i]);
  let edit = $state<string>(), chosen = $state<Unit>(), own = $state.raw<{ key: string; reps?: number; weight?: number }>({ key: '' }), saving = false;
  const e = $derived(item ? exercise(d, item.exerciseId) : undefined), sets = $derived(w && item ? setsOf(d, w.id, item.exerciseId) : []), old = $derived(sets.find((x) => x.id == edit)), m = $derived(d.machines.find((x) => x.id == (old?.machineId ?? item?.machineId))), n = $derived(old ? sets.indexOf(old) : sets.length);
  const last = $derived(w && item ? lastTime(d, w, item) : undefined), rows = $derived(Math.max(item?.goal.length ?? 0, last?.sets.length ?? 0, n + (old ? 0 : 1), sets.length)), needs = $derived(!!e && perMachine(e) && !m), elsewhere = $derived(e && w && perMachine(e) ? history(d, e.id, { before: w.start, notIn: w.id }).find((p) => p.machineId != item!.machineId) : undefined);
  const filled = $derived(w && item ? prefill(d, w, item, n) : undefined), unit = $derived<Unit>(old?.unit ?? (needs ? chosen ?? 'kg' : filled?.unit ?? 'kg'));
  /** What is typed belongs to one set on one machine. Another set starts from its own numbers. */
  const key = $derived(`${item?.exerciseId}/${edit ?? n}/${item?.machineId ?? chosen ?? ''}/${item?.raised ?? ''}`), typed = $derived(own.key == key ? own : undefined);
  const reps = $derived(typed?.reps ?? old?.reps ?? filled?.reps ?? 8), weight = $derived(typed?.weight ?? old?.weight ?? (needs && !sets.length && (chosen || e?.count == 'stack') ? { kg: 20, lb: 50, block: 4, letter: 4 }[unit] : filled?.weight) ?? 0);
  const st = $derived(e ? step(e, unit, m ?? (needs && e.count == 'stack' ? { step: { kg: 5, lb: 10, block: 1, letter: 1 }[unit] } as never : undefined)) : 1), more = $derived(w && item && !old && !sets.length && !wid ? suggestion(w, item) : undefined), pause = $derived(w && e ? restFor(d, store.settings, w, e.id) : 0), machines = $derived(e ? d.machines.filter((x) => x.exerciseId == e.id && x.gymId == (w?.gymId ?? gymNow())) : []);
  const set = (c: { reps?: number; weight?: number }) => { own = { ...(own.key == key ? own : { key }), ...c }; };
  async function save() {
    if (!w || !item || !e || saving) return; saving = true; const v = { reps, weight, unit }, was = old; let it: WorkoutItem = item, ww = w;
    try { if (needs) { const x = await newMachine(e, unit, w.gymId); await editItem(w, i, { machineId: x.id }); it = { ...item, machineId: x.id }; ww = { ...w, items: w.items.map((y, k) => k == i ? it : y) }; }
      await saveSet(ww, it, v, was); own = { key: '' }; edit = undefined; chosen = undefined; if (was || wid) return;
      const next = nextUp(ww, i); if (next == null) { store.stopRest(); go('workout', true); return; }
      if (pause) { const ne = exercise(d, ww.items[next]!.exerciseId), k = setsOf(store.data, w.id, ne.id).length, lt = lastTime(store.data, ww, ww.items[next]!)?.sets[k]; store.startRest(pause, `log/${next}`, `${ne.name}, set ${k + 1}`, lt && `Set ${k + 1} last time: ${fmtSet(lt, ne)}`); } if (next != i) go(`log/${next}`, true); }
    finally { saving = false; }
  }
  async function remove(s: SetRow) { edit = undefined; await store.remove({ sets: [s.id] }, `Set ${sets.indexOf(s) + 1} removed`); }
  const prev = $derived(sets.filter((x) => !e || !perMachine(e) || x.machineId == item?.machineId).at(-1)), same = () => { const p = prev; if (p) set({ reps: p.reps, weight: p.weight }); };
  const wlabel = $derived(!e ? '' : e.count == 'body' ? unit == 'lb' ? 'Extra pounds' : 'Extra kilos' : e.count == 'plates' ? unit == 'lb' ? 'Pounds you put on' : 'Kilos you put on' : e.count == 'stack' ? { kg: 'Kilos on the machine', lb: 'Pounds on the machine', block: 'Block', letter: 'Letter' }[unit] : `${unit == 'lb' ? 'Pounds' : 'Kilos'}${e.equip == 'dumbbell' ? ' in each hand' : ''}`), kg = $derived(unit == 'kg' ? null : kilos({ weight, unit }, m)), crush = $derived(e && isGripper(e) && unit == 'kg' ? CRUSH.find((x) => x[1] == weight)?.[0] : undefined), wnote = $derived([crush ? `Captains of Crush ${/\d/.test(crush) ? 'No. ' : ''}${crush}` : '', e?.less ? 'It helps you, so less is better' : '', kg != null && weight ? `= ${num(Math.round((unit == 'lb' ? weight * LB : kg) * 10) / 10)} kg` : '', e?.count == 'body' ? 'The plate or dumbbell you hold. Below 0 when a band helps' : unit == 'letter' || unit == 'block' && st == 1 ? '' : `− and + change ${num(st)} ${unit}`].filter(Boolean).join(' · '));
</script>
{#snippet right()}<button class="btn s" aria-label="About this exercise" onclick={() => go(`sheet/${i}${wid ? `?w=${wid}` : ''}`)}>More</button>{/snippet}
{#snippet foot()}<button class="btn p xl" onclick={save}>{old ? 'Save' : pause && !wid ? 'Save set and rest' : 'Save set'}</button>{/snippet}
{#if !w || !item || !e}<Page title="Not here any more" back="lift"><button class="btn p" onclick={() => go('lift', true)}>To Lifting</button></Page>{:else}
<Page title={e.name} back={wid ? `w/${wid}` : 'workout'} {right} {foot}>
  <RestBar />
  {#if perMachine(e)}<div class="row g8 wrap">{#if m}<button class="pill" onclick={() => go(`machines/${e.id}?i=${i}${wid ? `&w=${wid}` : ''}`)}>{machines.length > 1 || m.label || d.gyms.length > 1 ? machineName(m, d) : 'This machine'} ⌄</button>{/if}</div>
    {#if needs}<div class="card on"><b>What does the {e.count == 'plates' ? 'plate' : 'stack'} show?</b><p class="soft sm" style="margin-bottom:9px">Asked once for each machine</p><Seg label="Unit" options={(e.count == 'plates' ? [['kg', 'Kilos'], ['lb', 'Pounds']] : [['kg', 'Kilos'], ['lb', 'Pounds'], ['block', 'Blocks'], ['letter', 'Letters']]) as [Unit, string][]} value={unit} onchange={(v) => { chosen = v; }} />{#if d.machines.some((x) => x.exerciseId == e.id)}<button class="link sm" style="margin-top:10px" onclick={() => go(`machines/${e.id}?i=${i}${wid ? `&w=${wid}` : ''}`)}>Choose one I have used ›</button>{/if}</div>{/if}{/if}
  <table class="sets"><tbody><tr><th>Set</th><th>{last ? `Last time, ${short(ymd(last.workout.start))}` : 'Goal'}</th><th>{wid ? 'This day' : 'Today'}</th></tr>
    {#each Array.from({ length: rows }) as _, k}{const x = $derived(sets[k])}{const p = $derived(last?.sets[k])}{const now = $derived(k == n)}
      <tr class={[now && 'now']} role={x ? 'button' : undefined} tabindex={x ? 0 : undefined} aria-label={x ? `Change set ${k + 1}` : undefined} onclick={() => { if (x) edit = edit == x.id ? undefined : x.id; }} onkeydown={(ev) => { if (x && ev.key == 'Enter') edit = x.id; }}><td>{k + 1}</td><td class="soft">{last ? p ? fmtSet(p, e) : '–' : item.goal[k] ? `${item.goal[k]}${e.count == 'time' ? ' s' : ' reps'}` : '–'}</td><td><b>{x ? fmtSet(x, e) : now ? 'Now' : '–'}</b>{#if x && !now}<i>✓</i>{/if}</td></tr>{/each}</tbody></table>
  {#if more}<div class="card row"><span class="grow"><b>Ready for {e.less ? 'less help' : unit == 'block' || unit == 'letter' ? 'the next one' : `+${num(more.step)} ${unit}`}</b><br><span class="soft sm">{more.raise == 'all' ? 'On every set' : 'On the last set'}</span></span><button class="btn s" onclick={() => go(`why/${e.id}?i=${i}`)}>Why?</button><button class="btn p s" onclick={() => { own = { key: '' }; void editItem(w!, i, { planned: more!.next, raised: true }); }}>Use</button></div>{/if}
  <div class="card"><Stepper label={e.count == 'time' ? 'Seconds' : 'Reps'} value={reps} step={e.count == 'time' ? 5 : 1} max={e.count == 'time' ? 36000 : 1000} onchange={(v) => set({ reps: Math.round(v) })} /></div>
  {#if isGripper(e) && unit == 'kg'}<div class="pills" role="group" aria-label="Captains of Crush">{#each CRUSH as [name, kg]}<button class={['pill crush', kg == weight && 'on']} aria-pressed={kg == weight} aria-label="{/\d/.test(name) ? 'No. ' : ''}{name}, {kg} kg" onclick={() => set({ weight: kg })}>{name}</button>{/each}</div>{/if}
  {#if e.count != 'time'}<div class="card" style={e.count == 'body' ? 'padding:9px 16px' : ''}><Stepper label={wlabel} size={e.count == 'body' ? 40 : 74} value={weight} step={st} min={e.count == 'body' ? -300 : e.count == 'stack' && m ? m.from : unit == 'letter' ? 1 : 0} max={e.count == 'stack' && m ? m.to : unit == 'letter' ? 26 : 2000} letters={unit == 'letter'} note={wnote} onchange={(weight) => set({ weight })} /></div>{/if}
  {#if old}<div class="row"><button class="btn s grow" onclick={() => remove(old!)}>Remove set {n + 1}</button><button class="btn s grow" onclick={() => { edit = undefined; own = { key: '' }; }}>Cancel</button></div>
  {:else}<div class="row">{#if prev}<button class="btn s grow" onclick={same}>Same as set {sets.indexOf(prev) + 1}</button>{/if}{#if !wid && sets.length && sets.length >= item.goal.length}<button class="btn s grow" onclick={() => go('workout', true)}>Done with this one</button>{/if}</div>
    <p class="soft sm">{typed ? '' : filled?.from == 'last' ? `Filled in from set ${n + 1} last time${pause ? '.' : '. Rest is off, so the next set is ready at once.'}` : filled?.from == 'plan' ? 'New weights for this step of the rep plan.' : filled?.from == 'more' ? 'With more weight than last time.' : filled?.from == 'before' ? `Filled in from set ${n}.` : ''}</p>{/if}
  {#if elsewhere}<div class="row sb sm soft"><span>{machineName(d.machines.find((x) => x.id == elsewhere!.machineId), d) || 'Another machine'}, {dayShort(ymd(elsewhere.workout.start))}</span><span>{fmtSets(elsewhere.sets, e)}</span></div>{/if}
</Page>{/if}
<style>.crush{min-width:48px;justify-content:center;padding:0 11px}</style>
