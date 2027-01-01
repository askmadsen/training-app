/** The week as it was saved before: one row for each weekday, and one for each changed day. Only used to turn it into plans, once. */
import { daysBetween, monday, weekday } from './dates';
import type { Data, Part, Plan, WeekMove } from './types';
type Old = Pick<Data, 'weekdays' | 'moves'>;
const PARTS = ['lift', 'run', 'stretch'] as const;
const fixed = (m: WeekMove): Part[] => m.set ?? PARTS.filter((k) => k != 'stretch' || m.stretch);
const even = (date: string) => Math.abs(Math.round(daysBetween('2024-01-01', monday(date)) / 7)) % 2;
/** What the old plan said for a day */
export function oldPlan(d: Old, date: string): Partial<Record<Part, string>> {
  const w = d.weekdays.find((x) => x.id == String(weekday(date))), m = d.moves.find((x) => x.id == date), weeks = w ? Math.round(daysBetween(monday(w.from), monday(date)) / 7) : -9, on = weeks >= 0 && !(w?.every == 2 && weeks % 2);
  return Object.fromEntries(PARTS.map((k) => [k, (m && fixed(m).includes(k) ? m[k] : w && (on || (w.every == 2 && weeks >= -1 && w.always?.includes(k))) ? w[k] : undefined) || undefined]));
}
/** The same plan in the new form. Days with the same thing become one plan. The ids are always the same, so two devices that both do this do not get everything twice. */
export function convert(d: Old, today: string): Plan[] {
  const groups = new Map<string, Plan>();
  for (const w of [...d.weekdays].sort((a, b) => +a.id - +b.id)) for (const part of PARTS) {
    const what = w[part]; if (!what) continue; const every = w.every == 2 && !w.always?.includes(part) ? 2 : 1, first = w.from > today && every == 1 ? today : w.from, key = [part, what, every, every == 2 ? even(w.from) : '', first > today ? first : ''].join('/'), g = groups.get(key);
    if (g) { g.days!.push(+w.id); if (first > g.from) g.from = first; } else groups.set(key, { id: `old-${part}-${w.id}`, part, what, days: [+w.id], every, from: first, ...(every == 2 && { anchor: monday(w.from) }), updatedAt: w.updatedAt });
  }
  const out = [...groups.values()];
  for (const m of d.moves) for (const part of fixed(m)) {
    const date = m.id, what = m[part] || undefined, usual = oldPlan({ weekdays: d.weekdays, moves: [] }, date)[part]; if (what == usual) continue;
    for (const p of out) if (p.days?.includes(weekday(date)) && p.part == part && p.what == usual) p.not = [...p.not ?? [], date];
    if (what) out.push({ id: `old-${part}-${date}`, part, what, date, from: date, updatedAt: m.updatedAt });
  }
  return out;
}
