/** My week: what is planned on which day, what is done of it, and a calendar file. Every change is worked out here as rows to save and rows to remove, so it can be undone as one. */
import { addDays, daysBetween, fromYmd, long, monday, WEEKDAYS, WD, weekday, ymd } from './dates';
import { setsOf } from './lifting';
import { sessions } from './running';
import { holdsOf, minutes, spent } from './stretching';
import type { Data, Part, Plan, Settings } from './types';
export type { Part, Plan } from './types';
export const RUN_KINDS = ['Easy run', 'Long run', 'Intervals', 'Race'], PARTS: Part[] = ['lift', 'run', 'stretch'];
export const COLOR: Record<Part, string> = { lift: 'var(--acc)', run: 'var(--run)', stretch: 'var(--str)' }, PART_NAME: Record<Part, string> = { lift: 'Lifting', run: 'Running', stretch: 'Stretching' };
const sameWeeks = (a: string, b: string) => Math.round(daysBetween(monday(a), monday(b)) / 7) % 2 == 0;
/** Is this planned on that day? */
export const isOn = (p: Plan, date: string) => p.date ? p.date == date : date >= p.from && (!p.until || date <= p.until) && !!p.days?.includes(weekday(date)) && !p.not?.includes(date) && (p.every != 2 || sameWeeks(p.anchor ?? p.from, date));
/** What is planned on a day: lifting, running, stretching. The same thing is never there twice. */
export const plansOn = (d: Pick<Data, 'plans'>, date: string): Plan[] => d.plans.filter((p) => isOn(p, date)).sort((a, b) => PARTS.indexOf(a.part) - PARTS.indexOf(b.part) || +!!a.date - +!!b.date || (a.id < b.id ? -1 : 1)).filter((p, i, l) => l.findIndex((x) => x.part == p.part && x.what == p.what) == i);
/** The name to show. Nothing when the training or the routine was removed */
export const nameOf = (d: Data, p: Pick<Plan, 'part' | 'what'>) => p.part == 'run' ? p.what : (p.part == 'lift' ? d.trainings : d.routines).find((x) => x.id == p.what)?.name;
/** The plans that repeat, from a day on */
export const repeating = (d: Pick<Data, 'plans'>, today: string) => d.plans.filter((p) => !p.date && p.days?.length && (!p.until || p.until >= today));
/** The next time, at most some weeks away */
export const nextTime = (p: Plan, today: string) => { const from = p.from > today ? p.from : today; for (let i = 0; i < 21; i++) { const x = p.date ?? addDays(from, i); if (x >= today && isOn(p, x)) return x; } return; };

// ---------- In words ----------
export const daysText = (days: number[]) => { const l = [...days].sort((a, b) => a - b); return l.length == 7 ? 'day' : l.length == 5 && l[4] == 4 ? 'weekday' : l.length < 3 ? l.map((x) => WEEKDAYS[x]).join(' and ') : `${l.slice(0, -1).map((x) => WD[x]).join(', ')} and ${WD[l.at(-1)!]}`; };
/** every Monday and Thursday, every day, every other Sunday, only Thursday 7 January */
export const when = (p: Pick<Plan, 'date' | 'days' | 'every'>) => p.date ? `only ${WEEKDAYS[weekday(p.date)]} ${long(p.date)}` : p.every == 2 ? p.days!.length == 7 ? 'every day, every other week' : `every other ${daysText(p.days!)}` : `every ${daysText(p.days!)}`;

// ---------- Changes ----------
export interface Change { put: Plan[]; remove: string[] }
/** A new text each time, for rows that are made */
type Id = () => string;
const all = (...l: Change[]): Change => ({ put: l.flatMap((x) => x.put), remove: l.flatMap((x) => x.remove) }), NONE: Change = { put: [], remove: [] };
/** Stops a plan from a day on. What was before stays. */
export const stop = (p: Plan, from: string): Change => p.date ? p.date >= from ? { put: [], remove: [p.id] } : NONE : p.from >= from ? { put: [], remove: [p.id] } : { put: [{ ...p, until: addDays(from, -1) }], remove: [] };
/** Changes a plan from a day on */
export function change(p: Plan, to: Partial<Plan>, from: string, id: Id): Change {
  if (to.days && !to.days.length) return stop(p, from); if (p.from >= from) return { put: [{ ...p, ...to }], remove: [] };
  const { updatedAt: _, ...rest } = p; return all(stop(p, from), { put: [{ ...rest, not: p.not?.filter((x) => x >= from), ...to, id: id(), from }], remove: [] });
}
/** Takes one day away, and leaves the others */
export const skip = (p: Plan, date: string): Change => p.date ? { put: [], remove: [p.id] } : { put: [{ ...p, not: [...new Set([...p.not ?? [], date])] }], remove: [] };
/** Moves one time to another day. What is on that day stays there. */
export const move = (p: Plan, date: string, to: string, id: Id): Change => p.date ? { put: [{ ...p, date: to, from: to }], remove: [] } : all(skip(p, date), { put: [{ id: id(), part: p.part, what: p.what, date: to, from: to }], remove: [] });

/** What is written on the page where something is planned */
export interface Draft { part: Part; what: string; date?: string; days?: number[]; every?: 1 | 2; anchor?: string }
const meet = (x: Plan, n: Draft, from: string) => !n.days?.includes(x.date ? weekday(x.date) : -1) ? [] : x.date! >= from && (n.every != 2 || sameWeeks(n.anchor!, x.date!)) ? [x.date!] : [];
/** Other things of the same kind on the same days, for example another training. own: the plan that is being changed */
export function clashes(d: Data, n: Draft, from: string, own?: string): Plan[] {
  const others = d.plans.filter((p) => p.id != own && p.part == n.part && p.what != n.what && nameOf(d, p)); if (n.date) return others.filter((p) => isOn(p, n.date!));
  return others.filter((p) => p.date ? meet(p, n, from).length : (!p.until || p.until >= from) && p.days?.some((x) => n.days!.includes(x)) && !(p.every == 2 && n.every == 2 && !sameWeeks(p.anchor ?? p.from, n.anchor!)));
}
/** Makes room for n. A weekly plan that meets one for every other week keeps the weeks between. */
function giveWay(p: Plan, n: Draft, from: string, id: Id): Change {
  if (n.date) return skip(p, n.date); if (p.date) return { put: [], remove: [p.id] };
  const both = p.days!.filter((x) => n.days!.includes(x)), rest = change(p, { days: p.days!.filter((x) => !both.includes(x)) }, from, id); if (p.every == 2 || n.every != 2) return rest;
  const { updatedAt: _, until: _u, ...base } = p; return all(rest, { put: [{ ...base, id: id(), days: both, every: 2, anchor: addDays(monday(n.anchor!), 7), from: p.from > from ? p.from : from, not: p.not?.filter((x) => x >= from) }], remove: [] });
}
/** Saves a new plan, or changes one. from: the first day it counts. instead: other things of the same kind on those days give way. */
export function plan(d: Data, n: Draft, o: { from: string; instead: boolean; own?: Plan; id: Id }): Change {
  const { from, own, id } = o, room = o.instead ? all(...clashes(d, n, from, own?.id).map((p) => giveWay(p, n, from, id))) : NONE, days = n.days && [...n.days].sort((a, b) => a - b), to: Partial<Plan> = n.date ? { part: n.part, what: n.what, date: n.date, from: n.date, days: undefined, every: undefined, anchor: undefined } : { part: n.part, what: n.what, date: undefined, days, every: n.every ?? 1, anchor: n.every == 2 ? monday(n.anchor!) : undefined };
  if (own) { if (!own.date == !n.date) return all(room, own.date ? { put: [{ ...own, from, ...to }], remove: [] } : change(own, to, from, id)); return all(room, { put: [{ ...to, from: n.date ?? from, id: id() } as Plan], remove: [] }, stop(own, from)); }
  if (n.date) return plansOn(d, n.date).some((p) => p.part == n.part && p.what == n.what) ? room : all(room, { put: [{ ...to, id: id() } as Plan], remove: [] });
  const same = repeating(d, from).find((p) => p.part == n.part && p.what == n.what && p.every == to.every && !p.until && (p.every != 2 || sameWeeks(p.anchor ?? p.from, n.anchor!))); // more days for something that is there already
  if (same) return days!.every((x) => same.days!.includes(x)) && same.from <= from ? room : all(room, change({ ...same, from: same.from > from ? from : same.from }, { days: [...new Set([...same.days!, ...days!])].sort((a, b) => a - b) }, from, id));
  return all(room, { put: [{ ...to, from, id: id() } as Plan], remove: [] });
}
/** When a training or a routine is removed */
export const without = (d: Data, part: Part, what: string, today: string): Change => all(...d.plans.filter((p) => p.part == part && p.what == what && (!p.until || p.until >= today)).map((p) => stop(p, today)));

// ---------- One day ----------
/** One line on a day. plan: when it was planned. href: what was done */
export interface Line { key: string; part: Part; what: string; name: string; plan?: Plan; href?: string; info?: string; missed?: boolean }
export interface PlannedDay { date: string; lines: Line[] }
/** s: what is switched off in the settings is not shown, but kept for when it is switched on again */
export function dayOf(d: Data, date: string, today: string, s?: Pick<Settings, 'use' | 'stretch'> & { gap?: number }): PlannedDay {
  const off = (k: Part) => (k == 'lift' && s?.use == 'run') || (k == 'run' && s?.use == 'lift') || (k == 'stretch' && s?.stretch === false), planned = plansOn(d, date).filter((p) => !off(p.part) && nameOf(d, p)), lines: Line[] = [];
  const did: Record<Part, { id: string; what?: string; name: string; href: string; info: string }[]> = {
    lift: d.workouts.filter((w) => w.end && ymd(w.start) == date).map((w) => { const n = setsOf(d, w.id).length; return { id: w.id, what: w.trainingId, name: w.name, href: `#/w/${w.id}`, info: `${n} ${n == 1 ? 'set' : 'sets'}` }; }),
    run: sessions(d.runs.filter((r) => ymd(r.start) == date), s?.gap ?? 60).reverse().map((r) => ({ id: r.id, what: r.kind, name: r.kind, href: `#/r/${r.id}`, info: `${(r.dist / 1000).toFixed(1)} km` })),
    stretch: d.sessions.filter((x) => x.end && ymd(x.start) == date).map((x) => ({ id: x.id, what: x.routineId, name: x.name, href: `#/stretched/${x.id}`, info: minutes(spent(holdsOf(d, x.id))) })),
  };
  for (const part of PARTS) {
    const left = [...did[part]], mine = planned.filter((p) => p.part == part), of = new Map<Plan, (typeof left)[number]>(), take = (p: Plan, i: number) => { if (i >= 0) of.set(p, left.splice(i, 1)[0]!); };
    for (const p of mine) take(p, left.findIndex((x) => x.what == p.what)); for (const p of mine) if (!of.has(p) && left.length) take(p, 0); // another training than planned also counts
    for (const p of mine) { const x = of.get(p), name = nameOf(d, p)!; lines.push({ key: p.id, part, what: p.what, name, plan: p, ...(x ? { href: x.href, info: part == 'lift' && x.what != p.what && x.name != name ? `${x.name}, ${x.info}` : x.info } : { missed: date < today }) }); }
    for (const x of left) lines.push({ key: x.id, part, what: x.what ?? '', name: x.name, href: x.href, info: x.info });
  }
  return { date, lines };
}
export const weekOf = (d: Data, date: string, today: string, s?: Parameters<typeof dayOf>[3]) => { const m = monday(date); return Array.from({ length: 7 }, (_, i) => dayOf(d, addDays(m, i), today, s)); };

// ---------- The phone's calendar ----------
const esc = (s: string) => s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'), stamp = (date: string, t: string) => `${date.replace(/-/g, '')}T${t.replace(':', '')}00`;
const fold = (l: string) => { const out: string[] = []; let s = l; while (new TextEncoder().encode(s).length > 74) { let n = 74; while (new TextEncoder().encode(s.slice(0, n)).length > 74) n--; out.push(s.slice(0, n)); s = ` ${s.slice(n)}`; } return [...out, s].join('\r\n'); };
export function calendar(d: Data, from: string, weeks: number, o: { lift?: string; run?: string; stretch?: string; now?: number } = {}): string {
  const now = new Date(o.now ?? Date.now()).toISOString().replace(/[-:]|\.\d+/g, ''), lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Training App//My week//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Training'];
  const event = (uid: string, date: string, time: string, text: string) => { const e = new Date(fromYmd(date).getTime()); const [h = 0, m = 0] = time.split(':').map(Number); e.setHours(h + 1, m); lines.push('BEGIN:VEVENT', `UID:${uid}@fitness-app`, `DTSTAMP:${now}`, `DTSTART:${stamp(date, time)}`, `DTEND:${stamp(ymd(e), `${String(e.getHours()).padStart(2, '0')}:${String(e.getMinutes()).padStart(2, '0')}`)}`, `SUMMARY:${esc(text)}`, 'END:VEVENT'); };
  for (let i = 0; i < weeks * 7; i++) {
    const date = addDays(from, i), seen: Partial<Record<Part, number>> = {};
    // a second training on the same day comes an hour later. The first keeps the name it always had, so it is replaced and not added again
    for (const p of plansOn(d, date)) { const time = o[p.part], name = nameOf(d, p); if (!time || !name) continue; const n = seen[p.part] = (seen[p.part] ?? 0) + 1, [h = 0, m = 0] = time.split(':').map(Number), two = (x: number) => String(x).padStart(2, '0'); event(`${date}-${p.part}${n > 1 ? `-${n}` : ''}`, date, `${two(Math.min(23, h + n - 1))}:${two(m)}`, p.part == 'stretch' ? `Stretching: ${name}` : name); }
  }
  return [...lines, 'END:VCALENDAR', ''].map(fold).join('\r\n');
}
