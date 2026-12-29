import { addDays, daysBetween, fromYmd, isoWeek, MON, monday, ymd } from './dates';
import { best, exercise, finished, fmtSet, isRecord, machineName, num, perMachine, round, estimate, LB } from './lifting';
import { distShort, pb, timeFor } from './running';
import { hms } from './dates';
import type { Data, LiftShow, Muscle, Settings } from './types';
const endOf = (s: string) => fromYmd(addDays(s, 1)).getTime() - 1;
/** The last n weeks, oldest first, with a number for each */
export const weeks = (n: number, today: string) => Array.from({ length: n }, (_, i) => { const from = addDays(monday(today), (i - n + 1) * 7); return { from, to: addDays(from, 6), label: isoWeek(from) }; });
export const setsPerWeek = (d: Data, n: number, today: string) => { const w = new Map(d.workouts.filter((x) => x.end).map((x) => [x.id, ymd(x.start)])); return weeks(n, today).map((k) => ({ ...k, v: d.sets.filter((s) => { const x = w.get(s.workoutId); return x && x >= k.from && x <= k.to; }).length })); };
export interface Period { from: string; to: string; label: string; title: string }
/** The bars on the overview: 8 weeks, 12 months, or every year. Never more than can be read on a phone. */
export function periods(range: 'weeks' | 'months' | 'years', today: string, first = today): Period[] {
  if (range == 'weeks') return weeks(8, today).map((w) => ({ from: w.from, to: w.to, label: String(w.label), title: `Week ${w.label}` })); const y = +today.slice(0, 4), m = +today.slice(5, 7) - 1;
  if (range == 'years') { const y0 = Math.min(y, +first.slice(0, 4)); return Array.from({ length: y - y0 + 1 }, (_, i) => { const k = String(y0 + i); return { from: `${k}-01-01`, to: `${k}-12-31`, label: k, title: k }; }); }
  return Array.from({ length: 12 }, (_, i) => { const c = new Date(y, m - 11 + i, 1), k = ymd(c).slice(0, 7); return { from: `${k}-01`, to: `${k}-31`, label: MON[c.getMonth()]!, title: `${MON[c.getMonth()]} ${c.getFullYear()}` }; });
}
/** Adds up what lies in each period */
export function addUp<T>(list: T[], ps: Period[], day: (x: T) => string | undefined, value: (x: T) => number): number[] { const out = ps.map(() => 0); for (const x of list) { const k = day(x), i = k ? ps.findIndex((p) => k >= p.from && k <= p.to) : -1; if (i >= 0) out[i]! += value(x); } return out; }
export const kmPerWeek = (d: Data, n: number, today: string) => weeks(n, today).map((k) => ({ ...k, v: round(d.runs.filter((r) => { const x = ymd(r.start); return x >= k.from && x <= k.to; }).reduce((a, r) => a + r.dist, 0) / 1000) }));
export function setsPerMuscle(d: Data, from: string, to: string): [Muscle, number][] { const w = new Map(d.workouts.map((x) => [x.id, ymd(x.start)])), m = new Map<Muscle, number>(); for (const s of d.sets) { const x = w.get(s.workoutId); if (x && x >= from && x <= to) for (const k of exercise(d, s.exerciseId).main) m.set(k, (m.get(k) ?? 0) + 1); } return [...m].sort((a, b) => b[1] - a[1]); }

export const average = (l: { date: string; value: number }[], date: string, days = 7) => { const x = l.filter((e) => e.date <= date && daysBetween(e.date, date) < days); return x.length ? round(x.reduce((n, e) => n + e.value, 0) / x.length) : undefined; };
/** Weight now: the average of 7 days, or the last one there is */
export const weightAt = (d: Data, date: string) => average(d.weights, date) ?? [...d.weights].filter((e) => e.date <= date).sort((a, b) => a.date < b.date ? 1 : -1)[0]?.value;
const pulseAt = (d: Data, date: string) => { const x = average(d.days.filter((e) => e.restHr).map((e) => ({ date: e.id, value: e.restHr! })), date, 14); return x == null ? undefined : Math.round(x); };
export const vo2At = (d: Data, date: string) => { const x = d.days.filter((e) => e.vo2 && e.id <= date).sort((a, b) => a.id < b.id ? 1 : -1)[0]?.vo2; return x == null ? undefined : Math.round(x); };

/** What a chosen lift shows: 130 kg, 1 rep */
export function liftValue(d: Data, l: LiftShow, until?: number): { name: string; value: string; text: string; raw: number } | undefined {
  const e = exercise(d, l.exerciseId), b = best(d, e, l.show, l.reps, { machineId: l.machineId, until }); if (!b) return; const s = b.set;
  if (e.count == 'time') return { name: e.name, value: `${s.reps} s`, text: '', raw: s.reps }; if (e.count == 'body' && !s.weight) return { name: e.name, value: String(s.reps), text: 'reps', raw: s.reps };
  if (l.show == 'est' && (s.unit == 'kg' || s.unit == 'lb')) { const v = Math.round(estimate(s.unit == 'lb' ? s.weight * LB : s.weight, s.reps)); return { name: e.name, value: `${v} kg`, text: 'estimate', raw: v }; }
  return { name: e.name, value: s.unit == 'block' || s.unit == 'letter' ? fmtSet(s, e).replace(/^\d+ × /, '').replace(/^./, (c) => c.toUpperCase()) : `${num(s.weight)} ${s.unit}`, text: s.reps == 1 ? '1 rep' : `${s.reps} reps`, raw: s.unit == 'lb' ? s.weight * LB : s.weight };
}
export const shortName = (n: string) => ({ 'Bench press': 'Bench', 'Overhead press': 'Overhead', 'Romanian deadlift': 'Romanian' })[n] ?? n;
export const liftName = (d: Data, l: LiftShow) => { const e = exercise(d, l.exerciseId), m = perMachine(e) ? d.machines.find((x) => x.id == l.machineId) : undefined; return `${shortName(e.name)}${m?.label ? `, ${/^\d/.test(m.label) ? 'no. ' : ''}${m.label}` : ''}`; };

export interface Then { name: string; a: string; b: string; change: string; good?: boolean }
/** Two dates beside each other. A dash when there was no number yet. */
export function thenAndNow(d: Data, s: Settings, from: string, to: string): Then[] {
  const out: Then[] = [], row = (name: string, a: number | undefined, b: number | undefined, show: (n: number) => string, diff: (n: number) => string = (n) => num(Math.abs(n)), up: 1 | -1 | 0 = 0) => { if (a == null && b == null) return; const x = a != null && b != null ? round(b - a, 2) : 0; out.push({ name, a: a == null ? '–' : show(a), b: b == null ? '–' : show(b), good: !!x && Math.sign(x) == up, change: a == null ? 'first' : b == null ? '' : x ? `${x > 0 ? '+' : '−'}${diff(x)}` : 'same' }); };
  /** Towards the goal is better. Without a goal, nobody knows what is better. */
  const toward = (goal: number | undefined, a?: number, b?: number): 1 | -1 | 0 => goal == null || a == null || b == null || Math.abs(b - goal) >= Math.abs(a - goal) ? 0 : b > a ? 1 : -1;
  if (s.followWeight) row('Weight', weightAt(d, from), weightAt(d, to), (n) => `${n.toFixed(1)} kg`, (n) => Math.abs(n).toFixed(1), toward(s.weightGoal, weightAt(d, from), weightAt(d, to)));
  for (const o of d.numbers.filter((x) => x.inThen)) { const l = d.entries.filter((e) => e.numberId == o.id).sort((a, b) => a.date < b.date ? 1 : -1), at = (x: string) => l.find((e) => e.date <= x)?.value; row(o.name, at(from), at(to), (n) => `${num(n)} ${o.unit}`, undefined, toward(o.goal, at(from), at(to))); }
  if (s.use != 'run') for (const l of s.lifts) { const a = liftValue(d, l, endOf(from)), b = liftValue(d, l, endOf(to)); if (a || b) { const x = a && b ? round(b.raw - a.raw, 1) : 0; out.push({ name: `${liftName(d, l)}${l.show == 'best' && l.reps > 1 ? `, set of ${l.reps}` : ''}`, a: a?.value ?? '–', b: b?.value ?? '–', good: !!x && x > 0 != !!exercise(d, l.exerciseId).less, change: !a ? 'first' : x ? `${x > 0 ? '+' : '−'}${num(Math.abs(x))}` : 'same' }); } }
  if (s.use != 'lift') { for (const m of s.dists) row(distShort(m), pb(d.runs, m, endOf(from))?.time, pb(d.runs, m, endOf(to))?.time, hms, (n) => hms(Math.abs(n)), -1); row('Resting pulse', pulseAt(d, from), pulseAt(d, to), String, undefined, -1); const per = (x: string) => { const f = addDays(x, -27), r = d.runs.filter((y) => ymd(y.start) >= f && ymd(y.start) <= x); return d.runs.some((y) => ymd(y.start) <= x) ? Math.round(r.reduce((n, y) => n + y.dist, 0) / 4000) : undefined; }; row('Running per week', per(from), per(to), (n) => `${n} km`, undefined, 1); }
  if (s.use != 'run') { const per = (x: string) => { const f = addDays(x, -27); return d.workouts.some((y) => y.end && ymd(y.start) <= x) ? round(d.workouts.filter((y) => y.end && ymd(y.start) >= f && ymd(y.start) <= x).length / 4) : undefined; }; row('Workouts per week', per(from), per(to), (n) => n.toFixed(1), (n) => Math.abs(n).toFixed(1), 1); }
  return out;
}
export interface Year { year: number; workouts: number; runs: number; km: number; active: number; records: number; months: number[]; days: Record<string, 1 | 2 | 3>; most?: Muscle; longest?: { km: number; date: string }; lifts: { name: string; a: string; b: string }[]; dists: { name: string; a: string; b: string }[]; step?: string }
/** One year. days: 1 lifting, 2 running, 3 both */
export function yearOf(d: Data, s: Settings, year: number): Year {
  const inY = (t: number) => new Date(t).getFullYear() == year, ws = finished(d).filter((w) => inY(w.start)), rs = d.runs.filter((r) => inY(r.start)), days: Year['days'] = {}, first = `${year}-01-01`, last = `${year}-12-31`;
  for (const w of ws) days[ymd(w.start)] = 1; for (const r of rs) { const k = ymd(r.start); days[k] = days[k] == 1 || days[k] == 3 ? 3 : 2; }
  const months = Array(12).fill(0) as number[]; for (const k of Object.keys(days)) months[+k.slice(5, 7) - 1]!++;
  const ids = new Set(ws.map((w) => w.id)), long = [...rs].sort((a, b) => b.dist - a.dist)[0]; let step: { name: string; v: number } | undefined;
  const firstEver = <T,>(l: T[], at: (x: T) => number) => l.map(at).filter(inY).sort((a, b) => a - b)[0];
  const lifts = s.lifts.flatMap((l) => { const t0 = firstEver(d.sets.filter((x) => x.exerciseId == l.exerciseId), (x) => x.at), a = liftValue(d, l, endOf(addDays(first, -1))) ?? (t0 ? liftValue(d, l, t0 + 6 * 36e5) : undefined), b = liftValue(d, l, endOf(last)); if (!a || !b) return []; const v = round(b.raw - a.raw, 1); if (v > 0 && !exercise(d, l.exerciseId).less && b.value.endsWith('kg') && (!step || v > step.v)) step = { name: liftName(d, l), v }; return [{ name: liftName(d, l), a: a.value, b: b.value }]; });
  const dists = s.dists.flatMap((m) => { const l = d.runs.filter((r) => timeFor(r, m)), t0 = firstEver(l, (r) => r.start), a = pb(d.runs, m, endOf(addDays(first, -1))) ?? (t0 ? pb(d.runs, m, t0) : undefined), b = pb(d.runs, m, endOf(last)); return a && b ? [{ name: distShort(m), a: hms(a.time), b: hms(b.time) }] : []; });
  return { year, workouts: ws.length, runs: rs.length, km: Math.round(rs.reduce((n, r) => n + r.dist, 0) / 1000), active: Object.keys(days).length, records: d.sets.filter((x) => ids.has(x.workoutId) && isRecord(d, x)).length, months, days, most: setsPerMuscle(d, first, last)[0]?.[0], longest: long && { km: round(long.dist / 1000), date: ymd(long.start) }, lifts, dists, step: step && `${step.name} +${num(step.v)} kg` };
}
