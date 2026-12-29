import { describe, expect, it } from 'vitest';
import * as R from '../src/lib/running';
import { at, data, TODAY, ago } from './helpers';
import type { Lap, Run, Track } from '../src/lib/types';
let n = 0;
const run = (start: number, dist: number, time: number, o: Partial<Run> = {}): Run => ({ id: `r${++n}`, name: '', type: 'running', start, time, elapsed: time, dist, laps: [], ...o }), lap = (dist: number, time: number, start = 0, o: Partial<Lap> = {}): Lap => ({ dist, time, start, auto: false, ...o });
const steady = (dist: number, v: number, extra: Partial<Track> = {}): Track => { const t = Array.from({ length: Math.ceil(dist / v) + 1 }, (_, i) => i); return { id: 't', t, d: t.map((x) => Math.min(dist, x * v)), lat: t.map((x) => x / 1e5), lon: t.map(() => -30), hr: t.map(() => 150), alt: t.map(() => 10), cad: t.map(() => 170), ...extra }; };
/** Warm-up, 8 fast laps and cool-down, each saved as a run of its own */
const session = (o: { gap?: number } = {}) => { const out = [run(at(TODAY, 7), 2000, 680)]; let t = at(TODAY, 7) + 680e3 + (o.gap ?? 120) * 1000; for (let i = 0; i < 8; i++) { out.push(run(t, 400 + i % 3, 100 + i % 2)); t += 100e3 + 90e3; } out.push(run(t, 900, 330)); return out; };
describe('best times', () => {
  it('finds a fast 5 km inside a longer run', () => { const t: number[] = [0], d: number[] = [0]; for (const [m, v] of [[1000, 2.8], [5000, 3.5], [1000, 2.8]] as const) { const end = d.at(-1)! + m; while (d.at(-1)! < end) { t.push(t.at(-1)! + 1); d.push(Math.min(end, d.at(-1)! + v)); } } expect(R.fastest({ t, d }, 5000)!).toBeCloseTo(5000 / 3.5, 0); });
  it('is nothing when the run is too short', () => { expect(R.fastest(steady(4990, 3), 5000)).toBeUndefined(); expect(R.fastest({ t: [], d: [] }, 1000)).toBeUndefined(); });
  it('counts a pause, so stopping never helps', () => { const k = steady(1000, 4), t = k.t.map((x) => x > 125 ? x + 60 : x); expect(R.fastest({ t, d: k.d }, 1000)!).toBeCloseTo(310, 0); });
  it('works with few points', () => { expect(R.fastest({ t: [0, 600, 1200], d: [0, 2000, 4000] }, 1000)!).toBeCloseTo(300, 5); });
  it('only counts a run of that distance, not a fast part of a longer one', () => { const long = run(at(ago(9)), 7000, 2300, { best: { 5000: 1450 } }), own = run(at(ago(3)), 5000, 1500, { best: { 5000: 1500 } }); expect(R.pb([own, long], 5000)).toMatchObject({ time: 1500, inside: false }); expect(R.pb([long], 5000)).toBeUndefined(); expect(R.pb([own], 5000, at(ago(20)))).toBeUndefined(); });
  it('counts a 10 km that the watch measured a little short, at its own pace', () => { const slow = run(1, 10000, 2720, { best: { 10000: 2720 } }), short = run(2, 9950, 2540, { best: { 5000: 1260 } }); expect(R.pb([slow, short], 10000)).toMatchObject({ run: short, inside: false }); expect(R.pb([short], 10000)!.time).toBeCloseTo(2552.8, 1); expect(R.pb([run(1, 10020, 2540, { best: {} })], 10000)!.time).toBeCloseTo(2534.9, 1); expect(R.pb([run(1, 9790, 2400)], 10000)).toBeUndefined(); expect(R.pb([run(1, 10200, 2550)], 10000)!.time).toBeCloseTo(2500, 5); });
  it('uses the time on the watch, without pauses', () => { const rec = run(1, 10000, 2720, { best: { 10000: 2720 } }), paused = run(2, 10003, 2560, { elapsed: 2670, best: { 10000: 2662 } }); expect(R.pb([rec, paused], 10000)).toMatchObject({ run: paused, time: 2560 }); });
  it('does not count standing around before the run was saved', () => { expect(R.pb([run(1, 9996, 2560, { elapsed: 2661, best: { 5000: 1270 } })], 10000)!.time).toBe(2560); expect(R.pb([run(1, 9980, 2560, { elapsed: 2661, best: { 5000: 1270 } })], 10000)!.time).toBeCloseTo(2565.1, 1); });
  it('says why a run that looks faster is not the record', () => { const rec = run(1, 10000, 2720, { best: { 10000: 2720 } }), long = run(3, 10700, 2700, { best: { 10000: 2500 } }); expect(R.nearly([rec, long], 10000).map((x) => [x.run.id, x.why])).toEqual([[long.id, 'Too long to count']]); expect(R.nearly([rec], 10000)).toEqual([]); });
  it('allows a watch that measured a little too much', () => { const r = (dist: number) => run(0, dist, 3000, { best: { 10000: 2870 } }); expect(R.pb([r(10400)], 10000)!.time).toBe(2870); expect(R.pb([r(10600)], 10000)).toBeUndefined(); });
  it('knows when a pair was last used', () => { const s = (id: string) => ({ id, name: id, color: '', startKm: 0, limit: 700, isDefault: false, for: [] }), r = (n: number, shoeId: string) => run(at(ago(n)), 5000, 1500, { shoes: [{ shoeId, dist: 5000 }] }), d = data({ runs: [r(4, 'a'), r(1, 'a'), r(3, 'b')] }); expect([R.lastUsed(d, s('a')), R.lastUsed(d, s('b')), R.lastUsed(d, s('c'))]).toEqual([at(ago(1)), at(ago(3)), undefined]); });
  it('finds 1 km inside any run', () => { expect(R.pb([run(0, 7000, 2300, { best: { 1000: 270 } })], 1000)).toMatchObject({ time: 270, inside: true }); });
  it('uses the whole run when there is no file', () => { expect(R.pb([run(0, 10020, 3000)], 10000)!.time).toBeCloseTo(2994, 1); expect(R.pb([run(0, 10900, 3000)], 10000)).toBeUndefined(); });
});
describe('runs that belong together', () => {
  it('makes one session of ten activities', () => { const [s, ...rest] = R.sessions(session(), 60); expect(rest).toEqual([]); expect(s!.runs).toHaveLength(10); expect(s!.kind).toBe('Intervals'); expect(s!.parts.map((p) => p.kind)).toEqual(['warm', ...Array(8).fill('rep'), 'cool']); expect(R.scheme(s!)).toBe('8 × 400 m'); expect(s!.dist).toBeCloseTo(6107, 0); expect(R.pauseOf(s!)).toEqual({ seconds: 90, own: false }); });
  it('shows warm-up, all intervals as one line, and cool-down', () => { const g = R.overview(R.sessions(session(), 60)[0]!); expect(g.map((x) => [x.kind, x.parts.length])).toEqual([['warm', 1], ['rep', 8], ['cool', 1]]); });
  it('keeps morning and evening apart', () => { expect(R.sessions([run(at(TODAY, 7), 5000, 1500), run(at(TODAY, 17), 8000, 2700)], 60)).toHaveLength(2); });
  it('uses the time from the end of one to the start of the next', () => { const a = run(at(TODAY, 7), 5000, 1500); expect(R.sessions([a, run(a.start + 1500e3 + 59 * 60e3, 3000, 900)], 60)).toHaveLength(1); expect(R.sessions([a, run(a.start + 1500e3 + 60 * 60e3, 3000, 900)], 60)).toHaveLength(2); });
  it('does not join over midnight', () => { const a = run(at(TODAY, 23) + 50 * 60e3, 1000, 300); expect(R.sessions([a, run(a.start + 11 * 60e3, 1000, 300)], 60)).toHaveLength(2); });
  it('can be split and put together by hand', () => { expect(R.sessions(session().map((r) => ({ ...r, alone: true })), 60)).toHaveLength(10); expect(R.sessions([run(at(TODAY, 7), 5000, 1500), run(at(TODAY, 12), 5000, 1500, { joinPrev: true })], 60)).toHaveLength(1); });
  it('keeps a corrected part', () => { const l = session(); l[0]!.part = 'run'; expect(R.sessions(l, 60)[0]!.parts[0]!.kind).toBe('run'); });
  it('takes a pause written by hand', () => { const l = session(); l[0]!.pause = 75; expect(R.pauseOf(R.sessions(l, 60)[0]!)).toEqual({ seconds: 75, own: true }); });
  it('does not call two easy runs intervals', () => { const a = run(at(TODAY, 7), 5000, 1500), s = R.sessions([a, run(a.start + 1600e3, 3000, 930)], 60)[0]!; expect(s.kind).toBe('Easy run'); expect(R.scheme(s)).toBeUndefined(); });
});
describe('laps in one run', () => {
  const at0 = (l: [number, number, Partial<Lap>?][]) => { let t = 0; return l.map(([d, s, o]) => { const x = lap(d, s, t, o); t += s; return x; }); }, one = (l: Lap[], o: Partial<Run> = {}) => R.sessions([run(at(TODAY, 7), l.reduce((a, x) => a + x.dist, 0), l.reduce((a, x) => a + x.time, 0), { laps: l, ...o })], 60)[0]!;
  const track = at0([[2000, 680], ...Array.from({ length: 6 }, (_, i): [number, number][] => i < 5 ? [[1000, 250], [200, 90]] : [[1000, 250]]).flat(), [1500, 540]]);
  it('finds fast and slow laps', () => { const s = one(track); expect(s.kind).toBe('Intervals'); expect(R.scheme(s)).toBe('6 × 1 km'); expect(s.parts.filter((p) => p.kind == 'rest')).toHaveLength(5); expect(R.pauseOf(s)!.seconds).toBe(90); expect(R.overview(s).map((g) => g.kind)).toEqual(['warm', 'rep', 'cool']); });
  it('does not take a lap for every kilometre as intervals', () => { expect(one(at0([[1000, 340, { auto: true }], [1000, 300, { auto: true }], [1000, 345, { auto: true }], [1000, 290, { auto: true }], [400, 130, { auto: true }]])).parts).toEqual([]); });
  it('uses what the watch says', () => { const s = one(at0([[2000, 700, { kind: 'warm' }], [400, 100, { kind: 'rep' }], [200, 90, { kind: 'rest' }], [400, 100, { kind: 'rep' }], [1000, 400, { kind: 'cool' }]])); expect(R.scheme(s)).toBe('2 × 400 m'); });
  it('can be told that it was just one run', () => { const s = one(track.map((l) => ({ ...l, kind: 'run' }))); expect(s.parts).toEqual([]); expect(s.kind).not.toBe('Intervals'); });
  it('names mixed schemes', () => { expect(R.scheme(one(at0([[2000, 700], [800, 190], [200, 90], [800, 190], [200, 90], [400, 90], [200, 90], [400, 90], [1000, 400]])))).toBe('2 × 800 m + 2 × 400 m'); });
});
describe('a race', () => { it('is marked, and can also have a kind', () => { const s = R.session([run(0, 10000, 3000, { race: true })]); expect(s).toMatchObject({ race: true, kind: 'Race' }); expect(R.session([run(0, 10000, 3000, { race: true, kind: 'Tempo run' })])).toMatchObject({ race: true, kind: 'Tempo run' }); }); });
describe('a closer look', () => {
  const r = run(0, 5000, 1667), k = steady(5000, 3), whole = { run: r, from: 0, to: 1700, time: 1667, dist: 5000 };
  it('has the same details for the whole and for a part', () => { const a = R.look([whole], new Map([[r.id, k]]), 190); expect(a.splits).toHaveLength(5); expect(a.splits[2]!.time).toBeCloseTo(333.3, 0); expect(a.zones!.reduce((x, y) => x + y, 0)).toBeCloseTo(27.8, 0); expect(a.zones![2]).toBeGreaterThan(27); expect(a).toMatchObject({ hr: 150, maxHr: 150, cadence: 170 }); const b = R.look([{ run: r, from: 100, to: 500, time: 400, dist: 1200 }], new Map([[r.id, k]]), 190); expect(b.splits[0]!.d).toBe(100); expect(b.line[0]!.length).toBeCloseTo(401, -1); });
  it('works without a file', () => { expect(R.look([{ ...whole, hr: 140 }], new Map(), 190)).toMatchObject({ dist: 5000, hr: 140, splits: [], line: [] }); });
  it('counts climbing, not noise', () => { const alt = k.t.map((x) => x < 800 ? 10 + x / 40 + (x % 2) * .8 : 30 - (x - 800) / 60); expect(R.look([whole], new Map([[r.id, { ...k, alt }]]), 190).climb).toBeCloseTo(20, -1); });
  it('has five zones', () => { expect([100, 120, 140, 160, 185].map((h) => R.zoneOf(h, 200))).toEqual([0, 1, 2, 3, 4]); });
});
describe('shoes', () => {
  const shoe = (id: string, o = {}) => ({ id, name: id, color: '', startKm: 10, limit: 700, isDefault: false, for: [], ...o });
  it('always adds up to the whole run', () => { for (const [d, x] of [[8213.4, 5700], [1000, 0], [1000, 5000]] as const) expect(R.splitShoes(d, 'a', 'b', x).reduce((n, s) => n + s.dist, 0)).toBeCloseTo(d, 6); });
  it('counts what it had before', () => { const a = shoe('a'); expect(R.shoeKm(data({ shoes: [a], runs: [run(0, 8000, 1, { shoes: R.splitShoes(8000, 'a', 'b', 5000) })] }), a)).toBeCloseTo(15); });
  it('chooses the pair for the kind of run', () => { const d = data({ shoes: [shoe('a', { isDefault: true }), shoe('b', { for: ['Race'] }), shoe('c', { for: ['Intervals'], retired: true })] }); expect(R.defaultShoe(d, 'Race')!.id).toBe('b'); expect(R.defaultShoe(d, 'Easy run')!.id).toBe('a'); expect(R.defaultShoe(d, 'Intervals')!.id).toBe('a'); });
});
it('writes pace and distance', () => { expect(R.pace(2804, 8200)).toBe('5:42'); expect(R.pace(0, 0)).toBe('–'); expect(R.km(8249)).toBe('8.2'); expect(R.distName(R.HALF)).toBe('Half marathon'); expect(['running', 'trail_running', 'treadmill_running', 'cycling', 'swimming', 'swimrun'].filter(R.isRun)).toEqual(['running', 'trail_running', 'treadmill_running']); });
