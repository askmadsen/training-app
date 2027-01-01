import { describe, expect, it } from 'vitest';
import { stretchCsv } from '../src/lib/backup';
import { POSES, turned } from '../src/lib/poses';
import * as S from '../src/lib/stretching';
import type { Data, Hold, Side, StretchSession } from '../src/lib/types';
import { calendar, dayOf } from '../src/lib/week';
import { ago, at, data, settings, TODAY } from './helpers';
let n = 0;
const hold = (d: Data, date: string, stretchId: string, side: Side, time = 60, set = 0, sessionId = 's') => { const h: Hold = { id: `h${++n}`, sessionId, stretchId, side, n: set, time, at: at(date, 20) }; d.holds.push(h); return h; };
const session = (d: Data, items: [string, number][], date = TODAY, end = false): StretchSession => { const s = { id: 's', name: 'Test', start: at(date, 20), end: end ? at(date, 21) : undefined, items: items.map(([stretchId, sets]) => ({ stretchId, hold: 60, sets })) }; d.sessions.push(s); return s; };
describe('the list of stretches', () => {
  it('has a drawing, a muscle and a text for each', () => { expect(S.STRETCHES).toHaveLength(30); for (const s of S.STRETCHES) { expect(POSES[s.pose], s.id).toBeTypeOf('function'); expect(s.main.length, s.id).toBeGreaterThan(0); expect(s.main.every((m) => S.ALL.includes(m)), s.id).toBe(true); expect(s.how!.length, s.id).toBeGreaterThan(20); expect(POSES[s.pose]!()).not.toMatch(/NaN|undefined/); } expect(new Set(S.STRETCHES.map((s) => s.id)).size).toBe(30); });
  it('has the ones that were asked for in the ready-made routine', () => { expect(S.READY_MADE.items.map((i) => i.stretchId)).toEqual(['firelog', 'hamstring', 'hamstrings', 'toes', 'butterfly', 'pancake', 'hip', 'calf', 'itband']); });
  it('mirrors the drawing for the other side', () => { expect([turned({ pose: 'hip' }, 'L'), turned({ pose: 'hip' }, 'R'), turned({ pose: 'firelog' }, 'L'), turned({ pose: 'firelog' }, 'R'), turned({ pose: 'hip', photo: 'x' }, 'L'), turned({ pose: 'butterfly' }, 'B')]).toEqual([true, false, false, true, false, false]); });
  it('uses your own version, and survives one that is gone', () => { const d = data({ stretches: [{ id: 'hip', name: 'Mine', main: ['quads'], pose: 'hip', sides: true }] }); expect(S.stretchOf(d, 'hip').name).toBe('Mine'); expect(S.allStretches(d)).toHaveLength(30); expect(S.stretchOf(d, 'nope').name).toBe('Removed stretch'); });
});
describe('minutes', () => {
  it('counts one side', () => { const d = data(); hold(d, TODAY, 'hamstring', 'L'); hold(d, TODAY, 'hamstring', 'R'); expect(S.perMuscle(d, d.holds).get('hamstrings')).toBe(60); hold(d, TODAY, 'hamstrings', 'B'); expect(S.perMuscle(d, d.holds).get('hamstrings')).toBe(120); expect(S.spent(d.holds)).toBe(180); });
  it('counts half when only one side was done', () => { const d = data(); hold(d, TODAY, 'calf', 'L'); expect(S.perMuscle(d, d.holds).get('calves')).toBe(30); });
  it('gives the time to every muscle of a stretch', () => { const d = data(); hold(d, TODAY, 'pancake', 'B', 90); expect([...S.perMuscle(d, d.holds)]).toEqual([['adductors', 90], ['hamstrings', 90]]); });
  it('starts again on Monday, and keeps muscles from the last weeks at 0', () => { const d = data(); hold(d, ago(2), 'butterfly', 'B'); hold(d, TODAY, 'toes', 'B', 120); hold(d, ago(60), 'cobra', 'B'); expect(S.thisWeek(d, TODAY)).toEqual([['feet', 120], ['adductors', 0]]); });
  it('colours the figure, without the muscles it does not have', () => { const d = data(); hold(d, TODAY, 'butterfly', 'B', 300); hold(d, TODAY, 'toes', 'B'); expect(S.stretchColors(d, settings(), TODAY)).toEqual({ adductors: 'var(--s1)' }); });
  it('has a level for below, goal, double and triple', () => { expect([0, 270, 299, 300, 599, 600, 900, 5000].map((x) => S.level(x, 5))).toEqual([0, 0, 1, 1, 2, 2, 3, 3]); });
  it('says what is stretching and what is changing', () => { const d = data(); expect(S.about(d, [{ stretchId: 'hip', hold: 60, sets: 2 }], 10)).toBe('4 min of stretching, about 5 with changes'); expect(S.about(d, [{ stretchId: 'toes', hold: 60, sets: 1 }], 0)).toBe('About 1 min'); });
  it('writes minutes', () => { expect([0, 60, 90, 299].map(S.minutes)).toEqual(['0 min', '1 min', '1.5 min', '5 min']); });
});
describe('the order', () => {
  it('goes left, right, next set, next stretch', () => { const d = data(), s = session(d, [['hip', 2], ['toes', 1]]); let p: S.Place | undefined = S.placeIn(d, s, 0); const seen: string[] = []; while (p) { seen.push(`${p.i}${p.n}${p.side}`); hold(d, TODAY, s.items[p.i]!.stretchId, p.side, 60, p.n); p = S.after(d, s, p); } expect(seen).toEqual(['00L', '00R', '01L', '01R', '10B']); });
  it('goes back for one that was left out, but not for one you skipped', () => { const d = data(), s = session(d, [['toes', 1], ['butterfly', 1]]); hold(d, TODAY, 'butterfly', 'B'); expect(S.after(d, s, { i: 1, n: 0, side: 'B' })).toEqual({ i: 0, n: 0, side: 'B' }); expect(S.after(d, { ...s, skipped: ['toes'] }, { i: 1, n: 0, side: 'B' })).toBeUndefined(); });
  it('goes on where it stopped', () => { const d = data(), s = session(d, [['hip', 2]]); hold(d, TODAY, 'hip', 'L'); expect(S.placeIn(d, s, 0)).toEqual({ i: 0, n: 0, side: 'R' }); });
  it('knows how long it takes', () => { const d = data(); expect(S.length(d, [{ stretchId: 'hip', hold: 60, sets: 2 }, { stretchId: 'toes', hold: 30, sets: 1 }], 10)).toBe(320); expect(S.howLong(d, { stretchId: 'hip', hold: 60, sets: 2 })).toBe('2 × 60 s each side'); });
});
describe('in the rest of the app', () => {
  const base = () => data({ routines: [{ id: 'legs', name: 'Legs', items: [], order: 0 }], plans: [{ id: 'a', part: 'run', what: 'Easy run', days: [1], every: 1, from: '2026-12-01' }, { id: 'b', part: 'stretch', what: 'legs', days: [1], every: 1, from: '2026-12-01' }] });
  it('is in the week, and ticks itself off', () => { const d = base(), lines = () => dayOf(d, TODAY, TODAY).lines; expect(lines()).toMatchObject([{ name: 'Easy run' }, { name: 'Legs' }]); expect(lines()[1]!.href).toBeUndefined(); session(d, [], TODAY, true); expect(lines().map((l) => !!l.href)).toEqual([false, true]); });
  it('is in the calendar only when asked', () => { expect(calendar(base(), TODAY, 1, { stretch: '20:00' })).toContain('SUMMARY:Stretching: Legs'); expect(calendar(base(), TODAY, 1, {})).not.toContain('Legs'); });
  it('is in the spreadsheet', () => { const d = data(); session(d, [['hip', 1]], TODAY, true); hold(d, TODAY, 'hip', 'L', 45); expect(stretchCsv(d)).toContain('2026-12-22,Test,Kneeling hip flexor,hip flexors + quads,1,left,45'); });
});
