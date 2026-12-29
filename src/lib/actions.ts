/** What the buttons do with workouts, exercises and trainings. */
import { newId, store } from './store.svelte';
import { go } from './router.svelte';
import { active, exercise, itemsFor, machineFor, moreWeight, planState, planWeights, setsOf } from './lifting';
import { alike, slug } from './exercises';
import { startPage } from './defaults';
import type { Exercise, Machine, SetRow, Settings, Training, Unit, Workout, WorkoutItem } from './types.all';

/** What the app is used for. The front pages follow, unless the user made their own. */
export async function useFor(v: Settings['use']) { const s = store.settings, was = s.use, same = (a: unknown, b: unknown) => JSON.stringify(a) == JSON.stringify(b); for (const [k, pc] of [['phone', false], ['pc', true]] as const) if (same(s[k], startPage(was, pc))) await store.set(k, startPage(v, pc)); await store.set('use', v); }
export const gymNow = () => store.settings.gymId && store.data.gyms.some((g) => g.id == store.settings.gymId) ? store.settings.gymId : store.data.gyms[0]?.id;
/** A button that makes something: a quick double tap must not make two */
export function once<A extends unknown[]>(f: (...a: A) => Promise<unknown>) { let busy = false; return async (...a: A) => { if (busy) return; busy = true; try { await f(...a); } finally { busy = false; } }; }
const uniq = <T extends { exerciseId: string }>(l: T[]) => { const seen = new Set<string>(); return l.filter((x) => !seen.has(x.exerciseId) && !!seen.add(x.exerciseId)); };
/** Another exercise instead of number i. Returns where it is. One that is already in the workout is not put in twice. */
export async function swapIn(w: Workout, i: number, id: string, always: boolean, machineId?: string): Promise<number> {
  const d = store.data, old = w.items[i]!, there = w.items.findIndex((x) => x.exerciseId == id), started = setsOf(d, w.id, old.exerciseId).length > 0, nu: WorkoutItem = { exerciseId: id, goal: old.goal, machineId: machineId ?? machineFor(d, id, w.gymId ?? gymNow())?.id };
  const items = there == i ? w.items : there >= 0 ? started ? w.items : w.items.filter((_, k) => k != i) : started ? w.items.toSpliced(i + 1, 0, nu) : w.items.with(i, nu), t = d.trainings.find((x) => x.id == w.trainingId), sw = (x: string) => x == old.exerciseId ? id : x;
  await store.put('workouts', { ...w, items }); if (always && t) await store.put('trainings', { ...t, items: uniq(t.items.map((x) => x.exerciseId == old.exerciseId ? { ...x, exerciseId: id, machineId } : x)), plan: t.plan && { ...t.plan, exerciseIds: [...new Set(t.plan.exerciseIds.map(sw))] } });
  return items.findIndex((x) => x.exerciseId == id);
}
/** Finishes a workout. One without sets leaves nothing behind. Forgotten for hours? Then it ended with its last set. */
export async function finish(w: Workout): Promise<boolean> {
  const sets = setsOf(store.data, w.id); store.stopRest(); if (!sets.length) { await store.remove({ workouts: [w.id] }); return false; }
  const last = Math.max(...sets.map((s) => s.at)); await store.put('workouts', { ...w, end: Date.now() - last > 2 * 36e5 ? last : Date.now() });
  const t = store.data.trainings.find((x) => x.id == w.trainingId), fresh = t?.free ? w.items.filter((i) => !t.items.some((x) => x.exerciseId == i.exerciseId) && sets.some((s) => s.exerciseId == i.exerciseId)) : [];
  if (t && fresh.length) await store.put('trainings', { ...t, items: [...t.items, ...fresh.map((i) => ({ exerciseId: i.exerciseId, machineId: i.machineId, goal: sets.filter((s) => s.exerciseId == i.exerciseId).map((s) => s.reps) }))] });
  return true;
}
async function begin(name: string, items: WorkoutItem[], trainingId?: string): Promise<Workout> {
  const old = active(store.data); if (old && await finish(old)) store.say(`${old.name} was finished`);
  const w: Workout = { id: newId(), name, trainingId, gymId: gymNow(), start: Date.now(), items }; await store.put('workouts', w); void navigator.storage?.persist?.(); return w;
}
/** To the first exercise at once. The list is behind it, one step back. */
const toFirst = (w: Workout, replace = false) => { go('workout', replace); if (w.items.length) go('log/0'); };
export const startEmpty = async () => { await begin('Workout', []); go('workout'); go('pick/workout'); };
/** Starts a training. When its rep plan is due, that is asked first. */
export async function startTraining(t: Training) {
  if (planState(store.data, t, Date.now())?.due) { if (!t.plan!.auto) return go(`planask/${t.id}`); return startStep(t); }
  const w = await begin(t.name, itemsFor(store.data, t, gymNow()), t.id); if (!t.free) return toFirst(w);
  go('workout'); if (!w.items.length) go('pick/workout'); // nothing is fixed, so you choose what to start with
}
export const startSame = async (t: Training) => toFirst(await begin(t.name, itemsFor(store.data, t, gymNow()), t.id), true);
/** The next step of a rep plan, with new weights filled in */
export async function startStep(t: Training, replace = false) {
  const step = planState(store.data, t, Date.now())!.next, next: Training = { ...t, plan: { ...t.plan!, step, since: Date.now() - 1 } }, before = store.data;
  await store.put('trainings', next); const items = itemsFor(store.data, next, gymNow()).map((i) => next.plan!.exerciseIds.includes(i.exerciseId) ? { ...i, planned: planWeights(before, t, i.exerciseId, i.goal, i.machineId).weights, justStepped: true } : i);
  toFirst(await begin(t.name, items, t.id), replace);
}
/** The same workout again */
export async function again(w: Workout) { const t = store.data.trainings.find((x) => x.id == w.trainingId); if (t) return startTraining(t); toFirst(await begin(w.name, w.items.filter((i) => !i.skipped).map(({ exerciseId, goal, machineId }) => ({ exerciseId, goal, machineId: store.data.machines.some((m) => m.id == machineId && m.gymId == gymNow()) ? machineId : machineFor(store.data, exerciseId, gymNow())?.id })))); }

export const editItem = (w: Workout, i: number, change: Partial<WorkoutItem>) => store.put('workouts', { ...w, items: w.items.map((x, k) => k == i ? { ...x, ...change } : x) });
export async function saveSet(w: Workout, item: WorkoutItem, v: { reps: number; weight: number; unit: Unit }, old?: SetRow) {
  if (old) return store.put('sets', { ...old, ...v, machineId: old.machineId ?? item.machineId });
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
  const stack = { kg: [5, 100, 5], lb: [10, 200, 10], block: [1, 20, 1], letter: [1, 26, 1] }[unit] as [number, number, number], m: Machine = { id: newId(), exerciseId: e.id, gymId: g, label, unit, from: e.count == 'plates' ? 0 : stack[0], to: e.count == 'plates' ? 1000 : stack[1], step: e.count == 'plates' ? unit == 'lb' ? 5 : 2.5 : stack[2] };
  await store.put('machines', m); return m;
}
export async function saveExercise(e: Omit<Exercise, 'id'> & { id?: string }): Promise<Exercise> { let id = e.id; if (!id) { const base = `own-${slug(e.name) || 'exercise'}`; id = base; for (let n = 2; store.data.exercises.some((x) => x.id == id) || store.gone.has(`exercises/${id}`); n++) id = `${base}-${n}`; } const row = { ...e, id, own: !e.id || e.own } as Exercise; await store.put('exercises', row); return row; }
/** Puts two exercises together. The sets keep their machines, so blocks and kilos never mix. */
export async function joinExercises(keep: string, away: string) {
  const d = store.data, sw = (id: string) => id == away ? keep : id, one = <T extends { exerciseId: string }>(l: T[]) => uniq(l.map((x) => ({ ...x, exerciseId: sw(x.exerciseId) })));
  const old = d.exercises.find((e) => e.id == away) ?? exercise(d, away);
  await store.put('sets', d.sets.filter((s) => s.exerciseId == away).map((s) => ({ ...s, exerciseId: keep }))); await store.put('machines', d.machines.filter((m) => m.exerciseId == away).map((m) => ({ ...m, exerciseId: keep })));
  await store.put('workouts', d.workouts.filter((w) => w.items.some((i) => i.exerciseId == away)).map((w) => ({ ...w, items: one(w.items) }))); await store.put('trainings', d.trainings.filter((t) => t.items.some((i) => i.exerciseId == away) || t.plan?.exerciseIds.includes(away)).map((t) => ({ ...t, items: one(t.items), plan: t.plan && { ...t.plan, exerciseIds: [...new Set(t.plan.exerciseIds.map(sw))] } })));
  await store.set('lifts', one(store.settings.lifts)); await store.put('exercises', { ...old, mergedInto: keep });
}
/** Exercises for the same main muscles: the ones already used first */
export const swaps = (id: string, all: Exercise[]) => { const e = exercise(store.data, id), used = new Set(store.data.sets.map((s) => s.exerciseId)); return all.filter((x) => x.id != id && x.main.some((m) => e.main.includes(m))).map((x) => ({ x, s: (used.has(x.id) ? 4 : 0) + 2 * x.main.filter((m) => e.main.includes(m)).length - x.main.filter((m) => !e.main.includes(m)).length + alike(x.name, e.name) })).sort((a, b) => b.s - a.s).map((y) => y.x); };
/** Not in a free training: the reps change there, so they say nothing about the weight */
export const suggestion = (w: Workout, item: WorkoutItem) => { if (store.data.trainings.find((t) => t.id == w.trainingId)?.free) return; const m = moreWeight(store.data, store.settings, item.exerciseId, { now: store.now, machineId: item.machineId, goal: item.goal, notIn: w.id }); return m?.ready && !m.snoozed && !item.raised && !item.justStepped ? m : undefined; };
