/** The rules for running: which runs belong together, what was warm-up and what was intervals, best times, zones and shoes. */
import { ymd } from './dates';
import type { Data, Lap, PartKind, Run, RunKind, Shoe, Track } from './types';

export const HALF = 21097.5, MARATHON = 42195, STANDARD = [1000, 5000, 10000, HALF, MARATHON];
export const distName = (m: number) => m == HALF ? 'Half marathon' : m == MARATHON ? 'Marathon' : m % 1000 ? `${Math.round(m)} m` : `${m / 1000} km`;
export const distShort = (m: number) => m == HALF ? 'Half' : distName(m);
export const km = (m: number, d = 1) => (Math.round(m / 1000 * 10 ** d) / 10 ** d).toFixed(d);
export const pace = (time: number, dist: number) => { if (!(dist > 0) || !(time > 0)) return '–'; const s = Math.round(time / dist * 1000); return s > 3599 ? '–' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const isRun = (type: string) => /run/i.test(type) && !/swim|bike|cycl|multi/i.test(type);

// ---------- Best times ----------
/** Fastest time over a distance anywhere inside the run, by the clock, also when the watch was paused */
export function fastest(track: Pick<Track, 't' | 'd'>, dist: number): number | undefined {
  const { t, d } = track, n = d.length; if (n < 2 || d[n - 1]! - d[0]! < dist) return;
  let best = Infinity, i = 0;
  for (let j = 1; j < n; j++) { while (i + 1 < j && d[j]! - d[i + 1]! >= dist) i++; const over = d[j]! - d[i]! - dist; if (over < 0) continue; const seg = d[i + 1]! - d[i]!, back = seg > 0 && over <= seg ? (t[i + 1]! - t[i]!) * over / seg : 0; best = Math.min(best, t[j]! - t[i]! - back); }
  return best == Infinity ? undefined : best;
}
export const bestsOf = (track: Pick<Track, 't' | 'd'>, dists: number[]) => Object.fromEntries(dists.map((x) => [x, fastest(track, x)] as const).filter((x): x is readonly [number, number] => x[1] != null));
export interface Pb { run: Run; time: number; inside: boolean }
/** From 3 km, a best time needs a run of that distance. A watch is not exact, so 2% shorter to 5% longer is still that distance. Nobody goes out to run 1 km, so shorter ones are found inside any run. */
export const counts = (r: Run, dist: number) => dist < 3000 || (r.dist >= dist * .98 && r.dist <= dist * 1.05);
/** What the watch showed, at the same pace for exactly this distance */
const atPace = (r: Run, dist: number) => r.time * dist / r.dist;
/** From 3 km it is the time on the watch, without pauses: the same time as on the run itself. Shown as 10.00 km? Then it is exactly that time. A little longer or shorter is worked out at the same pace, so a short run never gains from it. */
export const timeFor = (r: Run, dist: number): number | undefined => { if (!counts(r, dist)) return; if (dist < 3000) return r.best?.[dist] ?? (!r.best && r.dist >= dist && r.dist <= dist * 1.01 ? r.time : undefined); const whole = r.time > 0 ? km(r.dist, 2) == km(dist, 2) ? r.time : atPace(r, dist) : Infinity, t = Math.min(whole, r.best?.[dist] ?? Infinity); return t < Infinity ? t : undefined; };
/** Runs of about this distance that look faster than the record on the watch, and why they are not it */
export function nearly(runs: Run[], dist: number): { run: Run; why: string }[] {
  const b = pb(runs, dist); if (dist < 3000) return [];
  return runs.filter((r) => r.time > 0 && !counts(r, dist) && r.dist >= dist * .95 && r.dist <= dist * 1.1 && (!b || atPace(r, dist) < b.time - 5)).map((run) => ({ run, why: run.dist < dist ? 'Too short to count' : 'Too long to count' })).sort((x, y) => atPace(x.run, dist) - atPace(y.run, dist)).slice(0, 3);
}
export function pb(runs: Run[], dist: number, until = Infinity): Pb | undefined { let b: Pb | undefined; for (const run of runs) { if (run.start > until) continue; const time = timeFor(run, dist); if (time && (!b || time < b.time || (time == b.time && run.start < b.run.start))) b = { run, time, inside: run.dist > dist * 1.05 }; } return b; }

// ---------- What was what ----------
interface Piece { dist: number; time: number; kind?: PartKind; auto?: boolean }
/** Warm-up, fast reps, slow parts between, and cool-down. Undefined when it was not intervals. */
export function classify(p: Piece[]): PartKind[] | undefined {
  if (p.some((x) => x.kind == 'rep') && p.some((x) => x.kind && x.kind != 'rep')) return p.map((x) => x.kind ?? 'run');
  if (p.length && p.every((x) => x.kind) && !p.some((x) => x.kind == 'rep')) return; // the user said it was not intervals
  const use = p.map((x, i) => ({ i, v: x.time > 0 ? x.dist / x.time : 0, d: x.dist })).filter((x) => x.d >= 60 && x.v > 0); if (use.length < 3) return;
  const last = p.length - 1, body = p.filter((_, i) => i < last), even = body.filter((x) => Math.abs(x.dist - 1000) < 15 || Math.abs(x.dist - 1609) < 20 || Math.abs(x.dist - 5000) < 30).length; if (even >= body.length * .9 && p.length > 2 && !p.some((x) => x.auto === false)) return; // a lap for every kilometre
  const sorted = [...use].sort((a, b) => a.v - b.v); let cut = -1, gap = 1.1; for (let i = 1; i < sorted.length; i++) { const g = sorted[i]!.v / sorted[i - 1]!.v; if (g > gap && sorted.length - i >= 2) { gap = g; cut = i; } }
  const fast = new Set(cut < 0 ? [] : sorted.slice(cut).map((x) => x.i));
  if (cut < 0) { if (p.every((x) => x.dist <= 2500 && x.auto === false)) p.forEach((_, i) => fast.add(i)); else return; }
  if (fast.size < 2 || [...fast].some((i) => p[i]!.dist > 3500)) return;
  const a = Math.min(...fast), z = Math.max(...fast); return p.map((_, i) => fast.has(i) ? 'rep' : i < a ? 'warm' : i > z ? 'cool' : 'rest');
}

export interface Part { key: string; kind: PartKind; run: Run; from: number; to: number; time: number; dist: number; hr?: number; lap?: number; rep?: number }
export interface Session { id: string; runs: Run[]; start: number; end: number; dist: number; time: number; climb: number; hr?: number; kind: RunKind; race: boolean; parts: Part[]; pause?: number }
export const KIND: Record<PartKind, string> = { warm: 'Warm-up', rep: 'Intervals', rest: 'Slow part', cool: 'Cool-down', run: 'Run' };
const end = (r: Run) => r.start + r.elapsed * 1000;
const mean = (l: { hr?: number; time: number }[]) => { const x = l.filter((r) => r.hr); const t = x.reduce((n, r) => n + r.time, 0); return t ? Math.round(x.reduce((n, r) => n + r.hr! * r.time, 0) / t) : undefined; };
/** Runs on the same day with little time between become one session. */
export function sessions(runs: Run[], gapMinutes: number): Session[] {
  const list = [...runs].sort((a, b) => a.start - b.start), groups: Run[][] = [];
  for (const r of list) { const g = groups.at(-1), p = g?.at(-1), near = p && ymd(p.start) == ymd(r.start) && r.start - end(p) < gapMinutes * 60000; if (g && p && (r.joinPrev ? ymd(p.start) == ymd(r.start) : near && !r.alone && !p.alone)) g.push(r); else groups.push([r]); }
  return groups.map(session).reverse();
}
export function session(runs: Run[]): Session {
  const first = runs[0]!, pieces: (Piece & { run: Run; lap?: number; l?: Lap })[] = [];
  for (const run of runs) { const inner = run.laps.length > 1 ? classify(run.laps) : undefined; if (inner && !run.part) run.laps.forEach((l, i) => pieces.push({ run, lap: i, l, dist: l.dist, time: l.time, kind: l.kind, auto: l.auto })); else pieces.push({ run, dist: run.dist, time: run.time, kind: run.part, auto: false }); }
  const named = runs.length > 1 && runs.some((r) => r.part), kinds = pieces.length > 1 ? named ? merge(classify(pieces.map((p) => ({ ...p, kind: undefined }))), pieces) : classify(pieces) : undefined; let rep = 0;
  const parts: Part[] = kinds || pieces.length > 1 ? pieces.map((p, i) => { const kind = kinds?.[i] ?? 'run', from = p.l?.start ?? 0; return { key: `${p.run.id}${p.lap != null ? `.${p.lap}` : ''}`, kind, run: p.run, from, to: p.l ? from + p.l.time : p.run.elapsed, time: p.time, dist: p.dist, hr: p.l ? p.l.hr : p.run.hr, lap: p.lap, rep: kind == 'rep' ? ++rep : undefined }; }) : [];
  const dist = runs.reduce((n, r) => n + r.dist, 0), race = runs.some((r) => r.race), name = runs.find((r) => r.kind)?.kind, hasReps = parts.filter((p) => p.kind == 'rep').length > 1;
  return { id: first.id, runs, start: first.start, end: end(runs.at(-1)!), dist, time: runs.reduce((n, r) => n + r.time, 0), climb: runs.reduce((n, r) => n + (r.climb ?? 0), 0), hr: mean(runs), race, kind: name ?? (race ? 'Race' : hasReps ? 'Intervals' : dist >= 13000 ? 'Long run' : 'Easy run'), parts, pause: first.pause };
}
const merge = (auto: PartKind[] | undefined, p: (Piece & { run: Run })[]): PartKind[] => p.map((x, i) => x.run.part ?? auto?.[i] ?? 'run');
/** 8 × 400 m. Laps are rounded to what people run on a track. */
export function scheme(s: Session): string | undefined {
  const reps = s.parts.filter((p) => p.kind == 'rep'); if (!reps.length) return;
  const nice = (d: number) => { const n = [100, 150, 200, 300, 400, 500, 600, 800, 1000, 1200, 1500, 1600, 2000, 2400, 3000, 4000, 5000].find((x) => Math.abs(d - x) <= x * .06); return n ?? Math.round(d / 50) * 50; }, txt = (d: number) => d >= 1000 && d % 1000 == 0 ? `${d / 1000} km` : `${d} m`, out: { d: number; n: number }[] = [];
  for (const r of reps) { const d = nice(r.dist), l = out.at(-1); if (l?.d == d) l.n++; else out.push({ d, n: 1 }); }
  if (out.length > 4) return `${reps.length} fast parts`;
  return out.map((x) => x.n > 1 ? `${x.n} × ${txt(x.d)}` : txt(x.d)).join(' + ');
}
/** Seconds between the fast parts: what the user wrote, or what is found from the clock */
export function pauseOf(s: Session): { seconds: number; own: boolean } | undefined {
  if (s.pause != null) return { seconds: s.pause, own: true };
  const reps = s.parts.filter((p) => p.kind == 'rep'), gaps = reps.slice(1).map((r, i) => (r.run.start - reps[i]!.run.start) / 1000 + r.from - reps[i]!.to).filter((x) => x > 4 && x < 1800).sort((a, b) => a - b); if (gaps.length < (reps.length - 1) / 2 || !gaps.length) return;
  const mid = gaps[gaps.length >> 1]!; return { seconds: mid < 20 ? Math.round(mid) : Math.round(mid / 5) * 5, own: false };
}
export interface Group { kind: PartKind; parts: Part[]; dist: number; time: number }
/** Warm-up, all fast parts together, and cool-down, as on the overview. Slow parts between are not a line of their own. */
export function overview(s: Session): Group[] { const out: Group[] = [], sum = (kind: PartKind, parts: Part[]): Group => ({ kind, parts, dist: parts.reduce((n, p) => n + p.dist, 0), time: parts.reduce((n, p) => n + p.time, 0) }); const reps = s.parts.filter((p) => p.kind == 'rep'); if (!reps.length) return s.parts.map((p) => sum(p.kind, [p])); const w = s.parts.filter((p) => p.kind == 'warm'), c = s.parts.filter((p) => p.kind == 'cool'), o = s.parts.filter((p) => p.kind == 'run'); if (w.length) out.push(sum('warm', w)); out.push(sum('rep', reps)); if (o.length) out.push(sum('run', o)); if (c.length) out.push(sum('cool', c)); return out; }

// ---------- A closer look, the same for a whole run and any part of it ----------
export interface Look { dist: number; time: number; hr?: number; maxHr?: number; climb?: number; cadence?: number; zones?: number[]; splits: { d: number; time: number; hr?: number }[]; line: [number, number][][]; hrLine: { x: number; v: number }[] }
export const ZONES = ['Very easy', 'Easy', 'Steady', 'Hard', 'Max'];
export const zoneOf = (hr: number, max: number) => { const p = hr / max; return p < .6 ? 0 : p < .7 ? 1 : p < .8 ? 2 : p < .9 ? 3 : 4; };
export function look(parts: { run: Run; from: number; to: number; time: number; dist: number; hr?: number }[], tracks: Map<string, Track>, maxHr: number): Look {
  const L: Look = { dist: parts.reduce((n, p) => n + p.dist, 0), time: parts.reduce((n, p) => n + p.time, 0), splits: [], line: [], hrLine: [] }, hrs: [number, number][] = []; let climb = 0, cad = 0, cadN = 0, any = false, base = 0;
  let sd = 0, st = 0, sh = 0, shT = 0; const unit = L.dist < 1500 ? 100 : 1000, flush = (d: number) => { L.splits.push({ d, time: st, hr: shT ? Math.round(sh / shT) : undefined }); sd = st = sh = shT = 0; };
  for (const p of parts) {
    const k = tracks.get(p.run.id); if (!k) continue; any = true; const line: [number, number][] = []; let alt: number | null = null;
    for (let i = 0; i < k.t.length; i++) {
      const t = k.t[i]!; if (t < p.from - .5 || t > p.to + .5) continue; const la = k.lat[i], lo = k.lon[i], a = k.alt[i], h = k.hr[i], c = k.cad[i]; if (la != null && lo != null) line.push([lo, la]);
      if (a != null) { if (alt == null) alt = a; else if (a - alt > 2) { climb += a - alt; alt = a; } else if (alt - a > 2) alt = a; }
      const prev = i > 0 && k.t[i - 1]! >= p.from - .5 ? i - 1 : -1; if (c) { cad += c; cadN++; }
      if (prev >= 0) { let dt = t - k.t[prev]!, dd = Math.max(0, k.d[i]! - k.d[prev]!); if (h) hrs.push([h, Math.min(dt, 10)]); if (dt > 10 && dd < 5) dt = 0; while (dd > 0 && sd + dd >= unit) { const f = (unit - sd) / dd; st += dt * f; if (h) { sh += h * dt * f; shT += dt * f; } dt *= 1 - f; dd *= 1 - f; sd = unit; flush(unit); } sd += dd; st += dt; if (h) { sh += h * dt; shT += dt; } }
      if (h) L.hrLine.push({ x: base + t - p.from, v: h });
    }
    base += p.to - p.from; if (line.length > 1) L.line.push(line);
  }
  if (sd >= unit * .1) flush(sd);
  if (hrs.length) { const T = hrs.reduce((n, x) => n + x[1], 0); L.hr = Math.round(hrs.reduce((n, x) => n + x[0] * x[1], 0) / T); L.maxHr = Math.max(...hrs.map((x) => x[0])); L.zones = [0, 0, 0, 0, 0]; for (const [h, t] of hrs) L.zones[zoneOf(h, maxHr)]! += t / 60; } else L.hr = mean(parts);
  if (any) { L.climb = Math.round(climb); if (cadN) L.cadence = Math.round(cad / cadN); } return L;
}
export const maxPulse = (d: Data, own?: number) => own || Math.max(180, ...d.runs.map((r) => Math.min(r.maxHr ?? 0, 215)));

// ---------- Shoes ----------
export const defaultShoe = (d: Data, kind?: RunKind): Shoe | undefined => { const l = d.shoes.filter((s) => !s.retired); return (kind && l.find((s) => s.for.includes(kind))) || l.find((s) => s.isDefault); };
/** Pairs for a run: what was chosen, and nothing else. New runs get the default pair when they are fetched. */
export const shoeKm = (d: Data, s: Shoe) => s.startKm + d.runs.reduce((n, r) => n + (r.shoes?.filter((x) => x.shoeId == s.id).reduce((m, x) => m + x.dist, 0) ?? 0), 0) / 1000;
/** When a pair was last run in */
export const lastUsed = (d: Data, s: Shoe): number | undefined => d.runs.reduce<number | undefined>((t, r) => r.shoes?.some((x) => x.shoeId == s.id && x.dist > 0) && r.start > (t ?? 0) ? r.start : t, undefined);
export const lastShoe = (d: Data): Shoe | undefined => { const r = [...d.runs].sort((a, b) => b.start - a.start).find((x) => x.shoes?.length); return d.shoes.find((s) => s.id == r?.shoes?.at(-1)?.shoeId) ?? d.shoes.find((s) => s.isDefault); };
/** Two pairs always add up to the whole run */
export const splitShoes = (dist: number, a: string, b: string, at: number) => { const x = Math.max(0, Math.min(dist, Math.round(at))); return [{ shoeId: a, dist: x }, { shoeId: b, dist: dist - x }]; };

/** Pace of easy running at about the same pulse, month by month: seconds per km */
export function samePulse(runs: Run[], months = 8, now = Date.now()): { label: number; pace: number }[] & { hr?: number } {
  const ok = runs.filter((r) => r.hr && r.dist > 2500 && r.start > now - months * 31 * 864e5), hrs = ok.map((r) => r.hr!).sort((a, b) => a - b), hr = hrs.length ? Math.round(hrs[Math.floor(hrs.length * .4)]! / 5) * 5 : 0, by = new Map<string, number[]>();
  for (const r of ok) if (Math.abs(r.hr! - hr) <= 5) { const d = new Date(r.start), k = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, '0')}`; (by.get(k) ?? by.set(k, []).get(k)!).push(r.time / r.dist * 1000); }
  return Object.assign([...by].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([k, v]) => ({ label: +k.slice(5), pace: v.reduce((a, b) => a + b, 0) / v.length })), { hr });
}
