/** An exercise was chosen. Where it goes depends on where the list was opened from. */
import { gymNow, newMachine, swapIn } from '../lib/actions';
import { active, history, machineFor, perMachine, repsOf } from '../lib/lifting';
import { go, router } from '../lib/router.svelte';
import { store } from '../lib/store.svelte';
import type { Exercise } from '../lib/types';
export async function picked(e: Exercise, to: string[], always = false, stay = false, machineId?: string) {
  const d = store.data, [where, id] = to;
  if (where == 'workout') { const w = active(d); if (!w) return go('lift', true); const at = w.items.findIndex((i) => i.exerciseId == e.id); if (at >= 0) return go(`log/${at}`, true); await store.put('workouts', { ...w, items: [...w.items, { exerciseId: e.id, goal: [], machineId: machineId ?? machineFor(d, e.id, w.gymId ?? gymNow())?.id }] }); return go(`log/${w.items.length}`, true); }
  if (where == 'swap') { const w = active(d); if (!w?.items[+id!]) return go('lift', true); return go(`log/${await swapIn(w, +id!, e.id, always, machineId)}`, true); }
  if (where == 'old') { const w = d.workouts.find((x) => x.id == id); if (!w) return go('history', true); const at = w.items.findIndex((i) => i.exerciseId == e.id); if (at < 0) await store.put('workouts', { ...w, items: [...w.items, { exerciseId: e.id, goal: [], machineId: machineId ?? machineFor(d, e.id, w.gymId)?.id }] }); return w.later ? go(`fill/${id}`, true) : go(`log/${at < 0 ? w.items.length : at}?w=${id}`, true); }
  if (where == 'training') { const t = d.trainings.find((x) => x.id == id); if (!t) return go('lift', true); if (!t.items.some((i) => i.exerciseId == e.id)) { const h = history(d, e.id)[0]?.sets; await store.put('trainings', { ...t, items: [...t.items, { exerciseId: e.id, machineId, goal: h?.map(repsOf) ?? (e.count == 'time' ? [30, 30, 30] : [10, 10, 10]) }] }); } return stay ? undefined : router.back(`training/${id}`); }
  if (where == 'gym') { const g = d.gyms.find((x) => x.id == id); if (!g) return go('gyms', true); if (!perMachine(e)) { store.say(`${e.name} is the same everywhere, so it needs no gym`); return router.back(`gyms?g=${g.id}`); } const m = d.machines.find((x) => x.gymId == g.id && x.exerciseId == e.id) ?? await newMachine(e, 'kg', g.id); return go(`machines/${e.id}?m=${m.id}`, true); }
  if (where == 'lifts') { if (!store.settings.lifts.some((l) => l.exerciseId == e.id)) await store.set('lifts', [...store.settings.lifts, { exerciseId: e.id, show: 'single', reps: 8, machineId: perMachine(e) ? machineFor(d, e.id, gymNow())?.id : undefined }]); return router.back('choose'); }
  if (where == 'block') { const k = store.wide ? 'pc' : 'phone'; await store.set(k, [...store.settings[k].filter((b) => b.kind != 'exercise' || b.ref != e.id), { kind: 'exercise', ref: e.id, on: true }]); return go('front', true); }
  go(`progress/${e.id}`);
}
