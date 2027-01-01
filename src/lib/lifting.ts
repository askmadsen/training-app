/** The rules for lifting. Everything is worked out from the saved sets, so correcting a set corrects everything. */
import { CRUSH, isGripper, allExercises } from './exercises';
import { daysAgo, ymd } from './dates';
import type { Data, Drop, Exercise, LiftShow, Machine, MoreRule, Muscle, RepPlan, SetRow, Settings, Tag, Training, Unit, Workout, WorkoutItem } from './types';

export const LB = 0.45359237;
export const round = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;
export const num = (n: number) => round(n, 2).toLocaleString('en-GB', { maximumFractionDigits: 2 });
export const letter = (n: number) => String.fromCharCode(64 + Math.max(1, Math.min(26, n)));
export const perMachine = (e: Pick<Exercise, 'count'>) => e.count == 'stack' || e.count == 'plates';
const PART: [string, Muscle[]][] = [['Legs', ['quads', 'hamstrings', 'glutes', 'calves', 'adductors', 'shins']], ['Back', ['back', 'lower back', 'traps']], ['Chest', ['chest']], ['Shoulders', ['shoulders']], ['Arms', ['biceps', 'triceps', 'forearms']], ['Core', ['abs', 'obliques']], ['Other', []]];
export const partOf = (e: Exercise) => PART.find(([, l]) => l.includes(e.main[0]!))?.[0] ?? 'Other';
/** Puts a list in groups: legs, back, chest and so on */
export const byPart = <T>(list: T[], of: (x: T) => Exercise): [string, T[]][] => PART.map(([name]): [string, T[]] => [name, list.filter((x) => partOf(of(x)) == name)]).filter(([, l]) => l.length);
/** no. 14, or the name it was given */
export const machineNo = (m: Machine) => /^\d/.test(m.label) ? `no. ${m.label}` : m.label;
export interface MachineLine { m: Machine; e: Exercise; best?: SetRow; last?: number }
/** The machines of a gym for each part of the body, with the best set and when it was last used. q searches in the name, the muscles and the number. */
export function gymMachines(d: Data, gymId: string, q = ''): [string, MachineLine[]][] {
  const words = q.toLowerCase().replace(/-/g, ' ').split(/\s+/).filter(Boolean);
  const list = d.machines.filter((m) => m.gymId == gymId).map((m): MachineLine => { const e = exercise(d, m.exerciseId), used = setsFor(d, e.id).filter((s) => s.machineId == m.id); return { m, e, best: best(d, e, 'single', 1, { machineId: m.id })?.set, last: used.length ? Math.max(...used.map((s) => s.at)) : undefined }; })
    .filter(({ m, e }) => perMachine(e) && words.every((w) => `${e.name} ${e.main.join(' ')} ${m.label}`.toLowerCase().replace(/-/g, ' ').includes(w)))
    .sort((a, b) => a.e.name.localeCompare(b.e.name) || a.m.label.localeCompare(b.m.label, undefined, { numeric: true }));
  return byPart(list, (x) => x.e);
}
export const machineName = (m: Machine | undefined, d: Data) => m ? `${d.gyms.find((g) => g.id == m.gymId)?.name ?? 'Gym'}${m.label ? `, ${/^\d/.test(m.label) ? 'no. ' : ''}${m.label}` : ''}` : '';

// ---------- Writing sets ----------
type W = Pick<SetRow, 'reps' | 'weight' | 'unit' | 'drops' | 'tag'>;
export const TAGS: [Tag, string][] = [['pause', 'Pause'], ['slow', 'Slow'], ['other', 'Other']];
/** All reps of a set, also the ones after the weight was dropped */
export const repsOf = (s: Pick<SetRow, 'reps' | 'drops'>) => s.reps + (s.drops ?? []).reduce((n, x) => n + x.reps, 0);
/** The parts of a set: one, or more when the weight was dropped */
export const partsOf = <T extends Pick<SetRow, 'reps' | 'weight' | 'drops'>>(s: T): T[] => [{ ...s, drops: undefined }, ...(s.drops ?? []).map((x) => ({ ...s, ...x, drops: undefined }))];
/** 6 × 80 kg, 2 × 24 → 4 × 18 kg when the weight was dropped, and (pause) behind a set with a tag */
export const amount = (w: number, unit: Unit) => unit == 'letter' ? letter(w) : num(w);
export function fmtSet(s: W, e: Pick<Exercise, 'count'>, unit = true): string {
  if (s.tag) return `${fmtSet({ ...s, tag: undefined }, e, unit)} (${s.tag})`;
  if (s.drops?.length) { const first = s.unit == 'block' || s.unit == 'letter', l = partsOf(s); return l.map((x, i) => fmtSet(x, e, unit && i == (first ? 0 : l.length - 1))).join(' → '); }
  if (e.count == 'time') return `${s.reps} s${s.weight ? ` + ${num(s.weight)}${unit ? ` ${s.unit}` : ''}` : ''}`;
  if (e.count == 'body') return s.weight ? `${s.reps} × ${s.weight > 0 ? '+' : '−'}${num(Math.abs(s.weight))}${unit ? ` ${s.unit}` : ''}` : `${s.reps}${unit ? ' reps' : ''}`;
  if (s.unit == 'block' || s.unit == 'letter') return `${s.reps} × ${unit ? `${s.unit} ` : ''}${amount(s.weight, s.unit)}`;
  return `${s.reps} × ${num(s.weight)}${unit ? ` ${s.unit}` : ''}`;
}
/** 12 × 50, 10 × 55, 8 × 60 kg. Blocks say it on the first one. */
export const fmtSets = (sets: W[], e: Pick<Exercise, 'count'>) => sets.map((s, i) => { const block = s.unit == 'block' || s.unit == 'letter', same = sets.every((x) => x.unit == s.unit); return fmtSet(s, e, !same || (block ? i == 0 : i == sets.length - 1)); }).join(', ');
export const fmtGoal = (g: number[], time = false) => !g.length ? 'Goal' : (g.length > 1 && g.every((r) => r == g[0]) ? `${g.length} × ${g[0]}` : g.join(', ')) + (time ? ' s' : '');
export const kilos = (s: Pick<SetRow, 'weight' | 'unit'>, m?: Machine): number | null => s.unit == 'kg' ? s.weight : s.unit == 'lb' ? s.weight * LB : m?.kilos?.[s.weight] ?? null;

// ---------- Looking things up ----------
const memo = <K extends object, V>(make: (k: K) => V) => { const m = new WeakMap<K, V>(); return (k: K) => { let v = m.get(k); if (v === undefined) m.set(k, v = make(k)); return v; }; };
const byId = memo((own: Exercise[]) => { const live = new Map(allExercises(own).map((e) => [e.id, e])), out = new Map(live); for (const e of own) { let x: Exercise | undefined = e; for (let i = 0; x?.mergedInto && i < 5; i++) { const to: string = x.mergedInto; x = own.find((y) => y.id == to) ?? live.get(to); } if (e.mergedInto && x) out.set(e.id, x); } return out; });
const group = (key: 'exerciseId' | 'workoutId') => memo((sets: SetRow[]) => { const m = new Map<string, SetRow[]>(); for (const s of sets) { const l = m.get(s[key]); l ? l.push(s) : m.set(s[key], [s]); } return m; });
const byExercise = group('exerciseId'), byWorkout = group('workoutId');
/** All sets of one exercise */
export const setsFor = (d: Data, exerciseId: string) => byExercise(d.sets).get(exerciseId) ?? [];
export const exercise = (d: Data, id: string): Exercise => byId(d.exercises).get(id) ?? { id, name: 'Deleted exercise', main: [], help: [], equip: 'other', count: 'free' };
export const setsOf = (d: Data, workoutId: string, exerciseId?: string) => (byWorkout(d.sets).get(workoutId) ?? []).filter((s) => !exerciseId || s.exerciseId == exerciseId).sort((a, b) => a.n - b.n || a.at - b.at);
export const finished = (d: Data) => d.workouts.filter((w) => w.end).sort((a, b) => b.start - a.start);
export const active = (d: Data) => d.workouts.filter((w) => !w.end).sort((a, b) => b.start - a.start)[0];
export interface Past { workout: Workout; sets: SetRow[]; goal: number[]; machineId?: string }
/** A normal set, which can be compared with other normal sets */
export const plain = (s: Pick<SetRow, 'tag'>) => !s.tag;
/** Earlier times this exercise was done, newest first. plain: only normal sets. tag: only sets with that tag */
export function history(d: Data, exerciseId: string, o: { machineId?: string; before?: number; notIn?: string; plain?: boolean; tag?: Tag } = {}): Past[] {
  const by = new Map<string, SetRow[]>(); for (const s of setsFor(d, exerciseId)) if (s.workoutId != o.notIn && (!o.plain || plain(s)) && (!o.tag || s.tag == o.tag) && (!o.machineId || s.machineId == o.machineId)) { const l = by.get(s.workoutId); l ? l.push(s) : by.set(s.workoutId, [s]); }
  return d.workouts.filter((w) => by.has(w.id) && (!o.before || w.start < o.before)).sort((a, b) => b.start - a.start).map((workout) => { const sets = by.get(workout.id)!.sort((a, b) => a.n - b.n || a.at - b.at); return { workout, sets, goal: workout.items.find((i) => i.exerciseId == exerciseId)?.goal ?? [], machineId: sets[0]!.machineId }; });
}
const sameGoal = (a: number[], b: number[]) => a.length == b.length && a.every((x, i) => x == b[i]);

/** What one step more is. Plates have no steps of their own: it is the smallest pair. */
export function step(e: Exercise, unit: Unit, m?: Machine) { if (e.count == 'plates') return unit == 'lb' ? 5 : 2.5; if (e.count == 'stack') return m?.step || (unit == 'lb' ? 10 : unit == 'kg' ? 5 : 1); if (e.step) return e.step; return e.equip == 'dumbbell' ? unit == 'lb' ? 5 : 2 : unit == 'lb' ? 5 : 2.5; }
export const clampTo = (v: number, e: Exercise, m?: Machine) => e.count == 'stack' && m ? Math.max(m.from, Math.min(m.to, v)) : e.count == 'body' ? v : Math.max(0, v);

// ---------- Filling in ----------
/** Is this exercise in a workout under a rep plan? Then only workouts with the same goal are compared. */
export const planOf = (d: Data, w: Workout, exerciseId: string): RepPlan | undefined => { const t = d.trainings.find((x) => x.id == w.trainingId), p = t?.free ? undefined : t?.plan; return p?.on && p.exerciseIds.includes(exerciseId) ? p : undefined; };
/** The time shown as "last time": normal sets on the same machine, and the same step when there is a rep plan. With a tag, the last sets with the same one */
export function lastTime(d: Data, w: Workout, item: WorkoutItem, tag?: Tag): Past | undefined { const e = exercise(d, item.exerciseId), h = history(d, item.exerciseId, { before: w.start, notIn: w.id, machineId: perMachine(e) ? item.machineId ?? '-' : undefined, ...(tag ? { tag } : { plain: true }) }); return (!tag && planOf(d, w, item.exerciseId) ? h.find((p) => sameGoal(p.goal, item.goal)) : undefined) ?? h[0]; }
export interface Filled { reps: number; weight: number; unit: Unit; drops?: Drop[]; note?: string; from: 'last' | 'before' | 'plan' | 'more' | 'new' }
/** Reps and weight for set n (from 0): the same set last time, or the set before it today. Normal sets follow normal sets, and a tag follows the same tag. */
export function prefill(d: Data, w: Workout, item: WorkoutItem, n: number, tag?: Tag): Filled {
  const e = exercise(d, item.exerciseId), m = d.machines.find((x) => x.id == item.machineId), today = setsOf(d, w.id, item.exerciseId), like = today.slice(0, n).filter((s) => s.tag == tag), k = n - today.slice(0, n).filter((s) => s.tag != tag).length, unit: Unit = perMachine(e) && m ? m.unit : e.unit ?? 'kg';
  if (!tag && item.planned?.[n] != null) return { reps: item.goal[n] ?? item.goal.at(-1) ?? 8, weight: item.planned[n]!, unit, from: item.raised ? 'more' : 'plan' };
  const last = lastTime(d, w, item, tag), same = last?.sets[k], prev = (like.length ? like : today).filter((s) => !perMachine(e) || s.machineId == item.machineId).at(-1); // another machine has other numbers
  if (same) return { reps: same.reps, weight: same.weight, unit: same.unit, ...(same.drops && { drops: same.drops }), ...(same.note && { note: same.note }), from: 'last' };
  if (tag && !like.length) { const { drops: _, ...normal } = prefill(d, w, item, n); return { ...normal, from: 'new' }; } // the first time with this tag: what you were going to lift anyway
  if (prev) return { reps: item.goal[n] ?? prev.reps, weight: prev.weight, unit: prev.unit, ...(tag && prev.tag == tag && prev.note && { note: prev.note }), from: 'before' };
  const goal = item.goal[n] ?? (e.count == 'time' ? 30 : 8);
  return { reps: goal, weight: last?.sets.at(-1)?.weight ?? (e.count == 'stack' ? m ? Math.min(m.to, m.from + m.step * 3) : 1 : e.count == 'free' ? e.equip == 'barbell' ? 20 : isGripper(e) ? CRUSH[0]![1] : 10 : 0), unit, from: 'new' };
}

// ---------- Records ----------
/** Higher is better, except on machines that help */
export const better = (a: number, b: number, e: Exercise) => e.less ? a < b : a > b;
export const estimate = (kg: number, reps: number) => reps <= 1 ? kg : kg * (1 + reps / 30);
export interface Best { set: SetRow; value: number }
export function best(d: Data, e: Exercise, show: LiftShow['show'] = 'single', reps = 1, o: { machineId?: string; until?: number } = {}): Best | undefined {
  let b: Best | undefined;
  for (const s of setsFor(d, e.id)) {
    if (s.reps < 1 || s.tag || (o.machineId && s.machineId != o.machineId) || (o.until && s.at > o.until) || (show == 'best' && s.reps < reps)) continue;
    const kg = s.unit == 'lb' ? s.weight * LB : s.weight, reach = e.count == 'time' || (e.count == 'body' && !s.weight), value = reach ? s.reps / 1000 : show == 'est' && (s.unit == 'kg' || s.unit == 'lb') && e.count != 'body' ? estimate(kg, s.reps) : kg;
    if (!b || better(value, b.value, e) || (value == b.value && (s.reps > b.set.reps || (s.reps == b.set.reps && s.at < b.set.at)))) b = { set: s, value };
  }
  return b;
}
/** Records of one exercise: one line for free weights, one for each machine */
export function records(d: Data): { e: Exercise; machine?: Machine; best: Best }[] {
  const seen = new Map<string, { e: Exercise; machine?: Machine; best: Best }>();
  for (const id of new Set(d.sets.map((s) => s.exerciseId))) { const e = exercise(d, id); if (perMachine(e)) for (const m of d.machines.filter((x) => x.exerciseId == id)) { const b = best(d, e, 'single', 1, { machineId: m.id }); if (b) seen.set(m.id, { e, machine: m, best: b }); } else { const b = best(d, e); if (b) seen.set(id, { e, best: b }); } }
  const n = (id: string) => new Set(setsFor(d, id).map((s) => s.workoutId)).size;
  return [...seen.values()].map((r) => ({ r, n: n(r.e.id) })).sort((a, b) => b.n - a.n).map((x) => x.r);
}
/** Is a set better than everything before it, for its number of reps or more? The first time something is done is not a record. */
export function isRecord(d: Data, s: SetRow): boolean {
  if (s.tag) return false; const e = exercise(d, s.exerciseId), val = (x: SetRow) => x.unit == 'lb' ? x.weight * LB : x.weight; let any = false;
  for (const o of setsFor(d, s.exerciseId)) { if (o.id == s.id || o.tag || (perMachine(e) && o.machineId != s.machineId) || o.at > s.at || (o.at == s.at && o.id > s.id)) continue; if (o.workoutId != s.workoutId) any = true; if (o.reps >= s.reps && !better(val(s), val(o), e)) return false; }
  return any;
}

// ---------- One workout ----------
/** All kilos of one set: every rep with the weight it was done with. */
export const setKilos = (s: SetRow, e: Exercise, m?: Machine, none = 0) => partsOf(s).reduce((n, x) => n + (kilos(x, m) ?? none) * x.reps * (e.equip == 'dumbbell' ? 2 : 1), 0);
/** All kilos of a workout. Dumbbells count for both hands. Blocks without known kilos and body weight are left out. */
export const volume = (d: Data, sets: SetRow[]) => sets.reduce((sum, s) => { const e = exercise(d, s.exerciseId); if (e.count == 'body' || e.count == 'time' || e.less) return sum; return sum + setKilos(s, e, d.machines.find((m) => m.id == s.machineId)); }, 0);
/** What went up since last time, for the summary. Sets with a tag are not compared. */
export function gains(d: Data, w: Workout): { e: Exercise; text: string; up: boolean; record?: SetRow }[] {
  return w.items.flatMap((item): { e: Exercise; text: string; up: boolean; record?: SetRow }[] => {
    const all = setsOf(d, w.id, item.exerciseId), sets = all.filter(plain), e = exercise(d, item.exerciseId); if (!all.length) return []; if (!sets.length) return [{ e, text: '', up: false }];
    const last = lastTime(d, w, { ...item, machineId: sets[0]!.machineId }), record = sets.filter((s) => isRecord(d, s)).sort((a, b) => better(a.weight, b.weight, e) ? -1 : 1)[0];
    if (!last) return [{ e, text: 'First time', up: false, record }];
    const top = (x: SetRow[]) => x.reduce((a, b) => better(b.weight, a.weight, e) || (b.weight == a.weight && b.reps > a.reps) ? b : a), a = top(last.sets), b = top(sets), dw = round(b.weight - a.weight, 2), dr = sets.reduce((n, s) => n + repsOf(s), 0) - last.sets.reduce((n, s) => n + repsOf(s), 0);
    const u = b.unit == 'block' ? ` block${Math.abs(dw) == 1 ? '' : 's'}` : b.unit == 'letter' ? ' step' : ` ${b.unit}`, sign = (n: number) => n > 0 ? '+' : '−';
    return [{ e, record, up: a.unit == b.unit && dw ? better(dw, 0, e) : dr > 0, text: a.unit == b.unit && dw ? `${sign(dw)}${num(Math.abs(dw))}${u}` : dr ? `${sign(dr)}${Math.abs(dr)} ${e.count == 'time' ? 's' : Math.abs(dr) == 1 ? 'rep' : 'reps'}` : 'same' }];
  });
}
export const muscles = (d: Data, sets: SetRow[]) => { const m = new Set<Muscle>(); for (const s of sets) for (const x of exercise(d, s.exerciseId).main) m.add(x); return [...m]; };

// ---------- Muscles ----------
export const RUN_MUSCLES: Muscle[] = ['quads', 'calves', 'shins'];
/** When each muscle was last trained. Only main muscles count. Runs are kept apart, except for someone who only runs: then they colour the legs. */
export function lastTrained(d: Data): Partial<Record<Muscle, { at: number; what: string }>> {
  const out: Partial<Record<Muscle, { at: number; what: string }>> = {}, names = new Map(d.workouts.map((w) => [w.id, w])), put = (m: Muscle, at: number, what: string) => { if (!out[m] || out[m]!.at < at) out[m] = { at, what }; }, main = new Map<string, Muscle[]>();
  for (const s of d.sets) { const w = names.get(s.workoutId); if (!w) continue; let ms = main.get(s.exerciseId); if (!ms) main.set(s.exerciseId, ms = exercise(d, s.exerciseId).main); for (const m of ms) put(m, w.start, w.name); }
  if (d.settings.some((x) => x.id == 'use' && x.value == 'run')) for (const r of d.runs) for (const m of RUN_MUSCLES) put(m, r.start, r.name || 'Run');
  return out;
}
export const level = (days: number) => days < 3 ? 1 : days < 7 ? 2 : days < 14 ? 3 : 4;
export function muscleColors(d: Data, now: number): Partial<Record<Muscle, string>> { return Object.fromEntries(Object.entries(lastTrained(d)).map(([m, x]) => [m, `var(--d${level(daysAgo(x!.at, now))})`])); }

// ---------- More weight ----------
export interface MoreWeight { ready: boolean; checks: { ok: boolean; title: string; text: string }[]; past: Past[]; next?: number[]; raise: Raise2; step: number; unit: Unit; rule: MoreRule; snoozed: boolean }
type Raise2 = MoreRule['raise'];
export const ruleFor = (e: Exercise, s: Settings): MoreRule => ({ ...s.more, ...e.more });
/** Should the weight go up? All reps, several workouts in a row, trained steadily, and the same weights set by set. */
export function moreWeight(d: Data, s: Settings, exerciseId: string, o: { now: number; machineId?: string; goal?: number[]; notIn?: string }): MoreWeight | undefined {
  const e = exercise(d, exerciseId), rule = ruleFor(e, s); if (!rule.on || e.count == 'time') return;
  const all = history(d, exerciseId, { plain: true, notIn: o.notIn, machineId: perMachine(e) ? o.machineId ?? '-' : undefined }).filter((p) => p.workout.end || o.notIn), goal = o.goal?.length ? o.goal : all[0]?.goal ?? [];
  const h = goal.length ? all.filter((p) => !p.goal.length || sameGoal(p.goal, goal)) : all; if (!h.length) return;
  const first = h[0]!, m = d.machines.find((x) => x.id == first.machineId), unit = first.sets[0]!.unit, st = step(e, unit, m), hit = (p: Past) => { const g = goal.length ? goal : first.sets.map((x) => x.reps); return p.sets.length >= g.length && g.every((r, i) => p.sets[i]!.reps >= r); }, sameW = (p: Past) => p.sets.length >= first.sets.length && first.sets.every((x, i) => p.sets[i]!.weight == x.weight && p.sets[i]!.unit == x.unit);
  if (e.count == 'body' && !first.sets.some((x) => x.weight)) return;
  const n = rule.workouts, run = h.slice(0, n); let good = 0; while (good < run.length && hit(run[good]!)) good++;
  const dates = [ymd(o.now), ...run.map((p) => ymd(p.workout.start))], gaps = dates.slice(1).map((x, i) => daysAgo(new Date(`${x}T12:00`).getTime(), new Date(`${dates[i]}T12:00`).getTime())), worst = Math.max(0, ...gaps), same = run.every(sameW);
  const checks = [{ ok: good >= n, title: `All reps in ${n} workouts in a row`, text: good >= n ? `${goal.length ? goal.join(', ') : 'All of them'} every time` : `${good} of ${n} so far` }, { ok: worst <= rule.days && run.length > 0, title: 'Trained steadily', text: worst <= rule.days ? `Never more than ${rule.days} days between them` : `${worst} days between, ${rule.days} is the limit` }, { ok: same && run.length >= n, title: 'Same weights as before', text: same ? 'Each set is compared with the same set' : 'The weights have changed' }];
  const up = (w: number) => { const v = e.less ? w - st : w + st; return round(clampTo(v, e, m), 2); }, next = first.sets.map((x, i) => rule.raise == 'all' || i == first.sets.length - 1 ? up(x.weight) : x.weight), room = next.some((v, i) => v != first.sets[i]!.weight);
  const key = perMachine(e) && first.machineId ? first.machineId : exerciseId, snoozed = all.length < (s.snooze[key] ?? 0);
  return { ready: checks.every((c) => c.ok) && room, checks, past: h.slice(0, 4), next, raise: rule.raise, step: st, unit, rule, snoozed };
}
/** "Not yet": quiet until this many workouts have been done */
export const snoozeUntil = (d: Data, e: Exercise, machineId?: string) => ({ key: perMachine(e) && machineId ? machineId : e.id, n: history(d, e.id, { plain: true, machineId: perMachine(e) ? machineId : undefined }).filter((p) => p.workout.end).length + 3 });

// ---------- Rep plan ----------
export const BREAK_DAYS = 14, BREAK_EXTRA = 2;
export interface PlanState { done: number; due: boolean; waiting: number; next: number }
const counts = (t: Training, w: Workout) => t.plan!.count == 'all' || w.trainingId == t.id || !!w.trainingId && !!t.plan!.also?.includes(w.trainingId);
/** How far a rep plan is. After a break, two more workouts are needed before it changes. */
export function planState(d: Data, t: Training, now: number): PlanState | undefined {
  const p = t.plan; if (t.free || !p?.on || p.steps.length < 2) return;
  const list = finished(d).filter((w) => w.start >= p.since && counts(t, w)).map((w) => w.start).reverse(), done = list.length; let after = Infinity;
  if (p.wait) { const every = finished(d).filter((w) => counts(t, w)).map((w) => w.start).reverse(); for (let i = every.length - 1, k = 0; i >= 0; i--, k++) { const next = every[i + 1] ?? now; if (next >= p.since && daysAgo(every[i]!, next) >= BREAK_DAYS) { after = k; break; } } }
  const waiting = Math.max(0, BREAK_EXTRA - after);
  return { done, due: done >= p.every && !waiting, waiting: done >= p.every ? waiting : 0, next: (p.step + 1) % p.steps.length };
}
/** Weights for the next step: the weight last used for that many reps, and one step more than the heaviest for reps never done */
export function planWeights(d: Data, t: Training, exerciseId: string, goal: number[], machineId?: string): { now?: Past; weights?: number[]; unit: Unit } {
  const e = exercise(d, exerciseId), h = history(d, exerciseId, { plain: true, machineId: perMachine(e) ? machineId : undefined }), now = h.find((p) => p.workout.trainingId == t.id) ?? h[0]; if (!now) return { unit: 'kg' };
  const unit = now.sets[0]!.unit, m = d.machines.find((x) => x.id == now.machineId), same = h.filter((p) => p.sets[0]!.unit == unit && p.machineId == now.machineId), top = now.sets.reduce((a, b) => better(b.weight, a, e) ? b.weight : a, now.sets[0]!.weight), low = Math.min(...now.sets.map((x) => x.reps), ...now.goal);
  const weights = goal.map((r) => { for (const p of same) { const i = p.goal.indexOf(r), s = (i >= 0 ? p.sets[i] : undefined) ?? [...p.sets].reverse().find((x) => x.reps == r); if (s) return s.weight; } return r < low ? clampTo(round(top + step(e, unit, m) * (e.less ? -1 : 1), 2), e, m) : now.sets[0]!.weight; });
  return { now, weights, unit };
}
// ---------- Supersets ----------
type Linked = { exerciseId: string; group?: string };
/** The places of the exercises in the same superset, this one too. One that is alone is no superset. */
export function partners(items: Linked[], i: number): number[] { const g = items[i]?.group, l = g ? items.flatMap((x, k) => x.group == g ? [k] : []) : []; return l.length > 1 ? l : [i]; }
/** Superset A, Superset B. Empty for an exercise on its own */
export function supersetName(items: Linked[], i: number): string { const p = partners(items, i); if (p.length < 2) return ''; const first = items.flatMap((_, k) => { const q = partners(items, k); return q.length > 1 && q[0] == k ? [k] : []; }); return `Superset ${letter(first.indexOf(p[0]!) + 1)}`; }
export const link = <T extends Linked>(items: T[], ids: string[], group: string): T[] => items.map((x) => ids.includes(x.exerciseId) ? { ...x, group } : x);
export const unlink = <T extends Linked>(items: T[], group: string): T[] => items.map((x) => x.group == group ? { ...x, group: undefined } : x);
/** What comes after a set, when n[k] sets of exercise k are done. In a superset the others take their turn first, and the rest comes after the round. Otherwise the same exercise until its goal is reached, then the next one that is not done. */
export function afterSet(items: WorkoutItem[], n: number[], i: number): { next?: number; rest: boolean } {
  const open = (k: number) => !items[k]!.skipped && (!items[k]!.goal.length || n[k]! < items[k]!.goal.length), left = (k: number) => open(k) && (!!items[k]!.goal.length || !n[k]), group = partners(items, i);
  if (group.length > 1) {
    const turn = [...group.filter((k) => k > i), ...group.filter((k) => k < i)].find((k) => open(k) && n[k]! < n[i]!); if (turn != null) return { next: turn, rest: false };
    const round = group.filter(open).sort((a, b) => n[a]! - n[b]! || a - b)[0]; if (round != null) return { next: round, rest: true };
  } else if (!items[i]!.goal.length || left(i)) return { next: i, rest: true };
  for (let k = 1; k <= items.length; k++) { const j = (i + k) % items.length; if (left(j)) return { next: j, rest: true }; } return { rest: false };
}

export const doneCount = (d: Data, w: Workout) => w.items.filter((i) => { const n = setsOf(d, w.id, i.exerciseId).length; return i.goal.length ? n >= i.goal.length : n > 0; }).length;
/** Items for a new workout from a training */
export const itemsFor = (d: Data, t: Training, gymId?: string): WorkoutItem[] => t.items.map((i) => ({ exerciseId: i.exerciseId, goal: t.free ? [] : t.plan?.on && t.plan.exerciseIds.includes(i.exerciseId) ? [...t.plan.steps[t.plan.step]!] : [...i.goal], machineId: machineOf(d, i, gymId)?.id, ...(i.group && { group: i.group }) }));
/** The machine chosen in the training when it is in this gym, or else the one used last here */
export const machineOf = (d: Data, i: Pick<WorkoutItem, 'exerciseId' | 'machineId'>, gymId?: string) => d.machines.find((m) => m.id == i.machineId && m.exerciseId == i.exerciseId && m.gymId == gymId) ?? machineFor(d, i.exerciseId, gymId);
/** The machine used last for this exercise in this gym */
export function machineFor(d: Data, exerciseId: string, gymId?: string): Machine | undefined { const ms = d.machines.filter((m) => m.exerciseId == exerciseId && m.gymId == gymId); if (ms.length < 2) return ms[0]; const last = d.sets.filter((s) => ms.some((m) => m.id == s.machineId)).sort((a, b) => b.at - a.at)[0]; return ms.find((m) => m.id == last?.machineId) ?? ms[0]; }
export const restFor = (d: Data, s: Settings, w: Workout, exerciseId: string) => exercise(d, exerciseId).rest ?? d.trainings.find((t) => t.id == w.trainingId)?.rest ?? s.rest;
