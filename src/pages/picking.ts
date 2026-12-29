/** An exercise was chosen. Where it goes depends on where the list was opened from. */
import { gymNow } from '../lib/actions';
import { active, history, machineFor, perMachine, setsOf } from '../lib/lifting';
import { go, router } from '../lib/router.svelte';
import { store } from '../lib/store.svelte';
import type { Exercise } from '../lib/types';
export async function picked(e: Exercise, to: string[], always = false) {
  const d = store.data, [where, id] = to;
  if (where == 'workout') { const w = active(d); if (!w) return go('lift', true); const at = w.items.findIndex((i) => i.exerciseId == e.id); if (at >= 0) return go(`log/${at}`, true); await store.put('workouts', { ...w, items: [...w.items, { exerciseId: e.id, goal: [], machineId: machineFor(d, e.id, w.gymId ?? gymNow())?.id }] }); return go(`log/${w.items.length}`, true); }
  if (where == 'swap') { const w = active(d), i = +id!, old = w?.items[i]; if (!w || !old) return go('lift', true); const nu = { exerciseId: e.id, goal: old.goal, machineId: machineFor(d, e.id, w.gymId ?? gymNow())?.id }, started = setsOf(d, w.id, old.exerciseId).length > 0; await store.put('workouts', { ...w, items: started ? w.items.toSpliced(i + 1, 0, nu) : w.items.with(i, nu) }); const t = d.trainings.find((x) => x.id == w.trainingId); if (always && t) await store.put('trainings', { ...t, items: t.items.map((x) => x.exerciseId == old.exerciseId ? { ...x, exerciseId: e.id } : x) }); return go(`log/${started ? i + 1 : i}`, true); }
  if (where == 'old') { const w = d.workouts.find((x) => x.id == id); if (!w) return go('history', true); const at = w.items.findIndex((i) => i.exerciseId == e.id); if (at < 0) await store.put('workouts', { ...w, items: [...w.items, { exerciseId: e.id, goal: [], machineId: machineFor(d, e.id, w.gymId)?.id }] }); return go(`log/${at < 0 ? w.items.length : at}?w=${id}`, true); }
  if (where == 'training') { const t = d.trainings.find((x) => x.id == id); if (!t) return go('lift', true); if (!t.items.some((i) => i.exerciseId == e.id)) { const h = history(d, e.id)[0]?.sets; await store.put('trainings', { ...t, items: [...t.items, { exerciseId: e.id, goal: h?.map((s) => s.reps) ?? (e.count == 'time' ? [30, 30, 30] : [10, 10, 10]) }] }); } return router.back(`training/${id}`); }
  if (where == 'lifts') { if (!store.settings.lifts.some((l) => l.exerciseId == e.id)) await store.set('lifts', [...store.settings.lifts, { exerciseId: e.id, show: 'single', reps: 8, machineId: perMachine(e) ? machineFor(d, e.id, gymNow())?.id : undefined }]); return router.back('choose'); }
  if (where == 'block') { const k = store.wide ? 'pc' : 'phone'; await store.set(k, [...store.settings[k].filter((b) => b.kind != 'exercise' || b.ref != e.id), { kind: 'exercise', ref: e.id, on: true }]); return go('front', true); }
  go(`progress/${e.id}`);
}
