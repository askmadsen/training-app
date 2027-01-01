/** What the buttons do with workouts, exercises and trainings. */
import { newId, store } from './store.svelte';
import { go } from './router.svelte';
import { active, afterSet, exercise, itemsFor, prefill, repsOf, machineFor, moreWeight, planState, planWeights, setsOf } from './lifting';
import { alike, slug } from './exercises';
import { without, type Change } from './week';
import { startPage } from './defaults';
import type { Drop, Exercise, Machine, SetRow, Settings, Tag, Training, Unit, Workout, WorkoutItem } from './types.all';

/** What the app is used for. The front pages follow, unless the user made their own. */
export async function useFor(v: Settings['use']) { const s = store.settings, was = s.use, same = (a: unknown, b: unknown) => JSON.stringify(a) == JSON.stringify(b); for (const [k, pc] of [['phone', false], ['pc', true]] as const) if (same(s[k], startPage(was, pc))) await store.set(k, startPage(v, pc)); await store.set('use', v); }
export const gymNow = () => store.settings.gymId && store.data.gyms.some((g) => g.id == store.settings.gymId) ? store.settings.gymId : store.data.gyms[0]?.id;
/** A button that makes something: a quick double tap must not make two */
export function once<A extends unknown[]>(f: (...a: A) => Promise<unknown>) { let busy = false; return async (...a: A) => { if (busy) return; busy = true; try { await f(...a); } finally { busy = false; } }; }
const uniq = <T extends { exerciseId: string }>(l: T[]) => { const seen = new Set<string>(); return l.filter((x) => !seen.has(x.exerciseId) && !!seen.add(x.exerciseId)); };
/** Another exercise instead of number i. Returns where it is. One that is already in the workout is not put in twice. */
export async function swapIn(w: Workout, i: number, id: string, always: boolean, machineId?: string): Promise<number> {
  const d = store.data, old = w.items[i]!, there = w.items.findIndex((x) => x.exerciseId == id), started = setsOf(d, w.id, old.exerciseId).length > 0, nu: WorkoutItem = { exerciseId: id, goal: old.goal, machineId: machineId ?? machineFor(d, id, w.gymId ?? gymNow())?.id, ...(!started && old.group && { group: old.group }) };
  const items = there == i ? w.items : there >= 0 ? started ? w.items : w.items.filter((_, k) => k != i) : started ? w.items.toSpliced(i + 1, 0, nu) : w.items.with(i, nu), t = d.trainings.find((x) => x.id == w.trainingId), sw = (x: string) => x == old.exerciseId ? id : x;
  await store.put('workouts', { ...w, items }); if (always && t) await store.put('trainings', { ...t, items: uniq(t.items.map((x) => x.exerciseId == old.exerciseId ? { ...x, exerciseId: id, machineId } : x)), plan: t.plan && { ...t.plan, exerciseIds: [...new Set(t.plan.exerciseIds.map(sw))] } });
  return items.findIndex((x) => x.exerciseId == id);
}
/** Finishes a workout. One without sets leaves nothing behind. Forgotten for hours? Then it ended with its last set. */
export async function finish(w: Workout): Promise<boolean> {
  const sets = setsOf(store.data, w.id); store.stopRest(); if (!sets.length) { await store.remove({ workouts: [w.id] }); return false; }
  const last = Math.max(...sets.map((s) => s.at)); await store.put('workouts', { ...w, end: Date.now() - last > 2 * 36e5 ? last : Date.now() });
  await grow(w); return true;
}
/** A training without fixed exercises keeps the new ones */
async function grow(w: Workout) {
  const sets = setsOf(store.data, w.id), t = store.data.trainings.find((x) => x.id == w.trainingId), fresh = t?.free ? w.items.filter((i) => !t.items.some((x) => x.exerciseId == i.exerciseId) && sets.some((s) => s.exerciseId == i.exerciseId)) : [];
  if (t && fresh.length) await store.put('trainings', { ...t, items: [...t.items, ...fresh.map((i) => ({ exerciseId: i.exerciseId, machineId: i.machineId, goal: sets.filter((s) => s.exerciseId == i.exerciseId).map(repsOf), ...(i.group && { group: i.group }) }))] });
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
export async function again(w: Workout) { const t = store.data.trainings.find((x) => x.id == w.trainingId); if (t) return startTraining(t); toFirst(await begin(w.name, w.items.filter((i) => !i.skipped).map(({ exerciseId, goal, machineId, group }) => ({ exerciseId, goal, ...(group && { group }), machineId: store.data.machines.some((m) => m.id == machineId && m.gymId == gymNow()) ? machineId : machineFor(store.data, exerciseId, gymNow())?.id })))); }

export const editItem = (w: Workout, i: number, change: Partial<WorkoutItem>) => store.put('workouts', { ...w, items: w.items.map((x, k) => k == i ? { ...x, ...change } : x) });
export interface Written { reps: number; weight: number; unit: Unit; drops?: Drop[]; tag?: Tag; note?: string }
/** When a set was done. Written down afterwards, they follow each other from the start */
const timeOf = (w: Workout) => !w.end ? Date.now() : w.later ? Math.min(w.end, Math.max(w.start, ...setsOf(store.data, w.id).map((s) => s.at)) + 1000) : w.end;
export async function saveSet(w: Workout, item: WorkoutItem, v: Written, old?: SetRow) {
  if (old) return store.put('sets', { ...old, ...v, machineId: old.machineId ?? item.machineId });
  const today = setsOf(store.data, w.id, item.exerciseId); await store.put('sets', { id: newId(), workoutId: w.id, exerciseId: item.exerciseId, machineId: item.machineId, n: (today.at(-1)?.n ?? -1) + 1, at: timeOf(w), ...v });
}
/** What comes after exercise i, and if there is a rest first. more: sets that are not saved yet */
export const nextUp = (w: Workout, i: number, more = 0) => afterSet(w.items, w.items.map((x, k) => setsOf(store.data, w.id, x.exerciseId).length + (k == i ? more : 0)), i);

// ---------- My week ----------
/** Saves a change of the plan. Undo puts every row back as it was. */
export async function applyPlan(c: Change, text: string) {
  const ids = new Set([...c.put.map((p) => p.id), ...c.remove]), before = store.data.plans.filter((p) => ids.has(p.id)), fresh = c.put.map((p) => p.id).filter((id) => !before.some((p) => p.id == id));
  await store.put('plans', c.put); if (c.remove.length) await store.remove({ plans: c.remove });
  store.say(text, () => { void (async () => { if (fresh.length) await store.remove({ plans: fresh }); await store.put('plans', before); })(); });
}
/** Removes a training or a routine, and takes it out of the coming weeks */
export async function removePlanned(table: 'trainings' | 'routines', id: string, text: string) {
  const c = without(store.data, table == 'trainings' ? 'lift' : 'stretch', id, store.today), before = store.data.plans.filter((p) => c.put.some((x) => x.id == p.id));
  await store.put('plans', c.put); await store.remove({ [table]: [id], plans: c.remove }, text, () => void store.put('plans', before));
}

// ---------- Written down afterwards ----------
/** A workout that is already over. It never touches one that is going on. */
export async function beginLater(t: Training | undefined, start: number, minutes: number): Promise<Workout> {
  const end = Math.min(Date.now(), start + minutes * 60000), w: Workout = { id: newId(), name: t?.name ?? 'Workout', trainingId: t?.id, gymId: gymNow(), start: Math.min(start, end - 60000), end, later: true, items: t ? itemsFor(store.data, t, gymNow()) : [] };
  await store.put('workouts', w); void navigator.storage?.persist?.(); return w;
}
/** Several sets at once. Each can be corrected afterwards. */
export async function fillSets(w: Workout, item: WorkoutItem, list: Written[]) {
  const today = setsOf(store.data, w.id, item.exerciseId), n = (today.at(-1)?.n ?? -1) + 1, at = timeOf(w), rows = list.map((v, k): SetRow => ({ id: newId(), workoutId: w.id, exerciseId: item.exerciseId, machineId: item.machineId, n: n + k, at: Math.min(w.end ?? Infinity, at + k * 1000), ...v }));
  await store.put('sets', rows);
}
/** Every set as last time, with the goal as the number of sets when there is one */
export const likeLast = (w: Workout, item: WorkoutItem, sets: number): Written[] => Array.from({ length: sets }, (_, n) => { const { reps, weight, unit, drops } = prefill(store.data, w, item, n); return { reps, weight, unit, ...(drops && { drops }) }; });
/** Ready. Returns false when nothing was written, and then nothing is kept */
export async function finishLater(w: Workout) { if (!setsOf(store.data, w.id).length) { await store.remove({ workouts: [w.id] }); return false; } await grow(w); return true; }
/** The ones that were opened, but never filled in */
export async function dropEmpty() { const ids = store.data.workouts.filter((w) => w.later && !setsOf(store.data, w.id).length).map((w) => w.id); if (ids.length) await store.remove({ workouts: ids }); }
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
