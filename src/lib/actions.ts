/** What the buttons do with workouts, exercises and trainings. */
import { newId, store } from './store.svelte';
import { go } from './router.svelte';
import { active, exercise, itemsFor, moreWeight, planState, planWeights, setsOf } from './lifting';
import { alike, slug } from './exercises';
import type { Exercise, Machine, SetRow, Training, Unit, Workout, WorkoutItem } from './types.all';

export const gymNow = () => store.settings.gymId && store.data.gyms.some((g) => g.id == store.settings.gymId) ? store.settings.gymId : store.data.gyms[0]?.id;
/** Finishes a workout. One without sets leaves nothing behind. Forgotten for hours? Then it ended with its last set. */
export async function finish(w: Workout): Promise<boolean> {
  const sets = setsOf(store.data, w.id); store.stopRest(); if (!sets.length) { await store.remove({ workouts: [w.id] }); return false; }
  const last = Math.max(...sets.map((s) => s.at)); await store.put('workouts', { ...w, end: Date.now() - last > 2 * 36e5 ? last : Date.now() }); return true;
}
async function begin(name: string, items: WorkoutItem[], trainingId?: string): Promise<Workout> {
  const old = active(store.data); if (old && await finish(old)) store.say(`${old.name} was finished`);
  const w: Workout = { id: newId(), name, trainingId, gymId: gymNow(), start: Date.now(), items }; await store.put('workouts', w); void navigator.storage?.persist?.(); return w;
}
export const startEmpty = async () => { await begin('Workout', []); go('workout'); go('pick/workout'); };
/** Starts a training. When its rep plan is due, that is asked first. */
export async function startTraining(t: Training) {
  if (planState(store.data, t, Date.now())?.due) { if (!t.plan!.auto) return go(`planask/${t.id}`); return startStep(t); }
  await begin(t.name, itemsFor(store.data, t, gymNow()), t.id); go('workout');
}
export const startSame = async (t: Training) => { await begin(t.name, itemsFor(store.data, t, gymNow()), t.id); go('workout', true); };
/** The next step of a rep plan, with new weights filled in */
export async function startStep(t: Training, replace = false) {
  const step = planState(store.data, t, Date.now())!.next, next: Training = { ...t, plan: { ...t.plan!, step, since: Date.now() - 1 } }, before = store.data;
  await store.put('trainings', next); const items = itemsFor(store.data, next, gymNow()).map((i) => next.plan!.exerciseIds.includes(i.exerciseId) ? { ...i, planned: planWeights(before, t, i.exerciseId, i.goal, i.machineId).weights, justStepped: true } : i);
  await begin(t.name, items, t.id); go('workout', replace);
}
/** The same workout again */
export async function again(w: Workout) { const t = store.data.trainings.find((x) => x.id == w.trainingId); if (t) return startTraining(t); await begin(w.name, w.items.filter((i) => !i.skipped).map(({ exerciseId, goal, machineId }) => ({ exerciseId, goal, machineId }))); go('workout'); }

export const editItem = (w: Workout, i: number, change: Partial<WorkoutItem>) => store.put('workouts', { ...w, items: w.items.map((x, k) => k == i ? { ...x, ...change } : x) });
export async function saveSet(w: Workout, item: WorkoutItem, v: { reps: number; weight: number; unit: Unit }, old?: SetRow) {
  if (old) return store.put('sets', { ...old, ...v, machineId: item.machineId });
  const today = setsOf(store.data, w.id, item.exerciseId); await store.put('sets', { id: newId(), workoutId: w.id, exerciseId: item.exerciseId, machineId: item.machineId, n: (today.at(-1)?.n ?? -1) + 1, at: w.end ? w.end : Date.now(), ...v });
}
/** What comes after a set: the same exercise until its goal is reached, then the next one that is not done */
export function nextUp(w: Workout, i: number): number | undefined {
  const left = (k: number) => { const it = w.items[k]!, n = setsOf(store.data, w.id, it.exerciseId).length; return !it.skipped && (it.goal.length ? n < it.goal.length : n == 0); };
  if (!w.items[i]!.goal.length || left(i)) return i; for (let k = 1; k <= w.items.length; k++) { const j = (i + k) % w.items.length; if (left(j)) return j; } return undefined;
}
export const doneWith = (w: Workout, it: WorkoutItem) => { const n = setsOf(store.data, w.id, it.exerciseId).length; return it.goal.length ? n >= it.goal.length : n > 0; };

/** A machine for this exercise in this gym. Made the first time it is used. */
export async function newMachine(e: Exercise, unit: Unit, gymId?: string, label = ''): Promise<Machine> {
  let g = gymId ?? gymNow(); if (!g) { g = newId(); await store.put('gyms', { id: g, name: 'My gym' }); await store.set('gymId', g); }
  const stack = { kg: [5, 100, 5], lb: [10, 200, 10], block: [1, 20, 1], letter: [1, 26, 1] }[unit] as [number, number, number], m: Machine = { id: newId(), exerciseId: e.id, gymId: g, label, unit, from: e.count == 'plates' ? 0 : stack[0], to: e.count == 'plates' ? 1000 : stack[1], step: e.count == 'plates' ? 2.5 : stack[2] };
  await store.put('machines', m); return m;
}
export async function saveExercise(e: Omit<Exercise, 'id'> & { id?: string }): Promise<Exercise> { let id = e.id; if (!id) { const base = `own-${slug(e.name) || 'exercise'}`; id = base; for (let n = 2; store.data.exercises.some((x) => x.id == id) || store.gone.has(`exercises/${id}`); n++) id = `${base}-${n}`; } const row = { ...e, id, own: !e.id || e.own } as Exercise; await store.put('exercises', row); return row; }
/** Puts two exercises together. The sets keep their machines, so blocks and kilos never mix. */
export async function joinExercises(keep: string, away: string) {
  const d = store.data, sw = (id: string) => id == away ? keep : id, uniq = <T extends { exerciseId: string }>(l: T[]) => { const seen = new Set<string>(); return l.map((x) => ({ ...x, exerciseId: sw(x.exerciseId) })).filter((x) => !seen.has(x.exerciseId) && !!seen.add(x.exerciseId)); };
  const old = d.exercises.find((e) => e.id == away) ?? exercise(d, away);
  await store.put('sets', d.sets.filter((s) => s.exerciseId == away).map((s) => ({ ...s, exerciseId: keep }))); await store.put('machines', d.machines.filter((m) => m.exerciseId == away).map((m) => ({ ...m, exerciseId: keep })));
  await store.put('workouts', d.workouts.filter((w) => w.items.some((i) => i.exerciseId == away)).map((w) => ({ ...w, items: uniq(w.items) }))); await store.put('trainings', d.trainings.filter((t) => t.items.some((i) => i.exerciseId == away) || t.plan?.exerciseIds.includes(away)).map((t) => ({ ...t, items: uniq(t.items), plan: t.plan && { ...t.plan, exerciseIds: [...new Set(t.plan.exerciseIds.map(sw))] } })));
  await store.set('lifts', uniq(store.settings.lifts)); await store.put('exercises', { ...old, mergedInto: keep });
}
/** Exercises for the same main muscles: the ones already used first */
export const swaps = (id: string, all: Exercise[]) => { const e = exercise(store.data, id), used = new Set(store.data.sets.map((s) => s.exerciseId)); return all.filter((x) => x.id != id && x.main.some((m) => e.main.includes(m))).map((x) => ({ x, s: (used.has(x.id) ? 4 : 0) + 2 * x.main.filter((m) => e.main.includes(m)).length - x.main.filter((m) => !e.main.includes(m)).length + alike(x.name, e.name) })).sort((a, b) => b.s - a.s).map((y) => y.x); };
export const suggestion = (w: Workout, item: WorkoutItem) => { const m = moreWeight(store.data, store.settings, item.exerciseId, { now: store.now, machineId: item.machineId, goal: item.goal, notIn: w.id }); return m?.ready && !m.snoozed && !item.raised && !item.justStepped ? m : undefined; };
