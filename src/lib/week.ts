/** My week: a pattern for each weekday, days that were moved, and a calendar file. */
import { addDays, daysBetween, fromYmd, monday, weekday, ymd } from './dates';
import type { Data, RunKind, Settings, StretchSession, WeekMove } from './types';
export interface Plan { lift?: string; run?: RunKind; stretch?: string }
export const RUN_KINDS: RunKind[] = ['Easy run', 'Long run', 'Intervals', 'Race'];
const PARTS = ['lift', 'run', 'stretch'] as const;
/** What the weekly plan says for a day */
function patternFor(d: Data, date: string): Plan {
  const w = d.weekdays.find((x) => x.id == String(weekday(date))); if (!w || date < monday(w.from)) return {}; if (w.every == 2 && Math.round(daysBetween(monday(w.from), monday(date)) / 7) % 2) return {}; return { lift: w.lift, run: w.run, stretch: w.stretch };
}
/** What is planned on a day. What was changed for that one day wins over the weekly plan, and the rest follows it. */
export function planFor(d: Data, date: string): Plan {
  const m = d.moves.find((x) => x.id == date), p = patternFor(d, date), of = <K extends keyof Plan>(k: K): Plan[K] => (m && (!m.set || m.set.includes(k)) ? m : p)[k]; return { lift: of('lift'), run: of('run'), stretch: of('stretch') };
}
/** The row for one changed day. Only what differs from the weekly plan is fixed, so something added to every week later still shows. */
export function onlyOn(d: Data, date: string, v: Plan): WeekMove { const p = patternFor(d, date); return { id: date, lift: v.lift, run: v.run, stretch: v.stretch, set: PARTS.filter((k) => (v[k] || undefined) != (p[k] || undefined)) }; }
export interface PlannedDay { date: string; lift?: { id: string; name: string; done: boolean }; run?: { kind: RunKind; done: boolean }; stretch?: { id: string; name: string; done: boolean }; stretched: StretchSession[]; workouts: string[]; runs: string[]; dist: number; sets: number }
/** s: what is switched off in the settings is not shown, but kept for when it is switched on again */
export function dayOf(d: Data, date: string, s?: Pick<Settings, 'use' | 'stretch'>): PlannedDay {
  const all = planFor(d, date), p: Plan = { lift: s?.use == 'run' ? undefined : all.lift, run: s?.use == 'lift' ? undefined : all.run, stretch: s?.stretch === false ? undefined : all.stretch }, ws = d.workouts.filter((w) => w.end && ymd(w.start) == date), rs = d.runs.filter((r) => ymd(r.start) == date), t = d.trainings.find((x) => x.id == p.lift), q = d.routines.find((x) => x.id == p.stretch), stretched = d.sessions.filter((x) => x.end && ymd(x.start) == date);
  return { date, lift: t && { id: t.id, name: t.name, done: ws.some((w) => w.trainingId == t.id) }, run: p.run ? { kind: p.run, done: rs.length > 0 } : undefined, stretch: q && { id: q.id, name: q.name, done: stretched.length > 0 }, stretched, workouts: ws.map((w) => w.id), runs: rs.map((r) => r.id), dist: rs.reduce((n, r) => n + r.dist, 0), sets: d.sets.filter((s) => ws.some((w) => w.id == s.workoutId)).length };
}
export const someDone = (x: PlannedDay) => x.workouts.length + x.runs.length + x.stretched.length > 0;
/** Something was done, and when more than one thing was planned, all of them */
export const allDone = (x: PlannedDay) => { const plan = [x.lift && x.workouts.length, x.run && x.runs.length, x.stretch && x.stretched.length].filter((n) => n !== undefined); return someDone(x) && (plan.length < 2 || plan.every((n) => n)); };
export const weekOf = (d: Data, date: string, s?: Pick<Settings, 'use' | 'stretch'>) => { const m = monday(date); return Array.from({ length: 7 }, (_, i) => dayOf(d, addDays(m, i), s)); };
/** Moving a day only changes those two days. What was on the other day is swapped back. */
export function moveDay(d: Data, from: string, to: string): WeekMove[] { return [onlyOn(d, to, planFor(d, from)), onlyOn(d, from, planFor(d, to))]; }

// ---------- The phone's calendar ----------
const esc = (s: string) => s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'), stamp = (date: string, t: string) => `${date.replace(/-/g, '')}T${t.replace(':', '')}00`;
const fold = (l: string) => { const out: string[] = []; let s = l; while (new TextEncoder().encode(s).length > 74) { let n = 74; while (new TextEncoder().encode(s.slice(0, n)).length > 74) n--; out.push(s.slice(0, n)); s = ` ${s.slice(n)}`; } return [...out, s].join('\r\n'); };
export function calendar(d: Data, from: string, weeks: number, o: { lift?: string; run?: string; stretch?: string; now?: number } = {}): string {
  const now = new Date(o.now ?? Date.now()).toISOString().replace(/[-:]|\.\d+/g, ''), lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Training App//My week//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Training'];
  const event = (uid: string, date: string, time: string, text: string) => { const e = new Date(fromYmd(date).getTime()); const [h = 0, m = 0] = time.split(':').map(Number); e.setHours(h + 1, m); lines.push('BEGIN:VEVENT', `UID:${uid}@fitness-app`, `DTSTAMP:${now}`, `DTSTART:${stamp(date, time)}`, `DTEND:${stamp(ymd(e), `${String(e.getHours()).padStart(2, '0')}:${String(e.getMinutes()).padStart(2, '0')}`)}`, `SUMMARY:${esc(text)}`, 'END:VEVENT'); };
  for (let i = 0; i < weeks * 7; i++) { const date = addDays(from, i), p = planFor(d, date), t = d.trainings.find((x) => x.id == p.lift); if (t && o.lift) event(`${date}-lift`, date, o.lift, t.name); if (p.run && o.run) event(`${date}-run`, date, o.run, p.run); const q = d.routines.find((x) => x.id == p.stretch); if (q && o.stretch) event(`${date}-stretch`, date, o.stretch, `Stretching: ${q.name}`); }
  return [...lines, 'END:VCALENDAR', ''].map(fold).join('\r\n');
}
