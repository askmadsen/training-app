/** Reads the original file from the watch (FIT). Written for this app: it reads only what the app shows. */
import { unzipSync } from 'fflate';
import type { Lap, PartKind, Track } from './types';
type Msg = Record<number, number>;
const SIZE = [1, 1, 1, 2, 2, 4, 4, 1, 4, 8, 1, 2, 4, 1, 8, 8, 8], EPOCH = 631065600; // seconds from 1970 to Garmin's own year zero, 31 Dec 1989
const BAD: Record<number, number> = { 0: 0xff, 1: 0x7f, 2: 0xff, 3: 0x7fff, 4: 0xffff, 5: 0x7fffffff, 6: 0xffffffff, 10: 0, 11: 0, 12: 0 };
export const isFit = (b: Uint8Array) => b.length > 14 && b[8] == 0x2e && b[9] == 0x46 && b[10] == 0x49 && b[11] == 0x54;
/** The file as it comes from Garmin: a zip with a FIT file in it, or the FIT file itself */
export function unpack(b: Uint8Array): Uint8Array { if (isFit(b)) return b; if (b[0] == 0x50 && b[1] == 0x4b) for (const f of Object.values(unzipSync(b))) if (isFit(f)) return f; throw new Error('There is no file from the watch in this run'); }
/** All messages, by number */
export function decode(b: Uint8Array): Map<number, Msg[]> {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), out = new Map<number, Msg[]>(), defs: { big: boolean; global: number; fields: [number, number, number][]; dev: number }[] = []; let p = b[0]!, last = 0; const end = Math.min(b.length, p + v.getUint32(4, true));
  while (p < end) {
    const h = b[p++]!, local = h & 0x80 ? h >> 5 & 3 : h & 15;
    if (!(h & 0x80) && h & 0x40) { p++; const big = b[p++] == 1, global = v.getUint16(p, !big), n = b[p + 2]!; p += 3; const fields: [number, number, number][] = []; for (let i = 0; i < n; i++, p += 3) fields.push([b[p]!, b[p + 1]!, b[p + 2]! & 31]); let dev = 0; if (h & 0x20) { const k = b[p++]!; for (let i = 0; i < k; i++, p += 3) dev += b[p + 1]!; } defs[local] = { big, global, fields, dev }; continue; }
    const def = defs[local]; if (!def) throw new Error('The file from the watch is damaged'); const m: Msg = {};
    for (const [id, size, type] of def.fields) {
      const s = SIZE[type] ?? 1, le = !def.big;
      if (p + size > b.length) return out;
      if (size >= s && type != 7 && type != 13 && s <= 4 || type == 8 || type == 9) { const x = type == 1 ? v.getInt8(p) : s == 1 ? b[p]! : type == 3 ? v.getInt16(p, le) : s == 2 ? v.getUint16(p, le) : type == 5 ? v.getInt32(p, le) : type == 8 ? v.getFloat32(p, le) : type == 9 ? v.getFloat64(p, le) : v.getUint32(p, le); if (x !== BAD[type] && !Number.isNaN(x)) m[id] = x; }
      p += size;
    }
    p += def.dev; if (h & 0x80) { const o = h & 31; last = m[253] = (last & ~31) + o + (o < (last & 31) ? 32 : 0); } else if (m[253]) last = m[253]!;
    (out.get(def.global) ?? out.set(def.global, []).get(def.global)!).push(m);
  }
  return out;
}
export interface FitRun { start: number; sport?: number; time: number; elapsed: number; dist: number; climb?: number; hr?: number; maxHr?: number; cadence?: number; laps: Lap[]; track: Omit<Track, 'id'> }
const INTENSITY: Record<number, PartKind> = { 0: 'rep', 1: 'rest', 2: 'warm', 3: 'cool', 4: 'rest', 5: 'rep' };
export function readFit(file: Uint8Array): FitRun {
  const all = decode(unpack(file)), rec = (all.get(20) ?? []).filter((r) => r[253]), s = all.get(18)?.[0] ?? {}, t0 = s[2] ?? rec[0]?.[253] ?? 0; if (!t0) throw new Error('The file from the watch has no run in it');
  const track: FitRun['track'] = { t: [], d: [], lat: [], lon: [], hr: [], alt: [], cad: [] }, deg = (x?: number) => x == null ? null : Math.round(x * 180 / 2 ** 31 * 1e6) / 1e6; let far = 0;
  for (const r of rec) { if (r[5] != null) far = Math.max(far, r[5] / 100); const t = r[253]! - t0, a = r[78] ?? r[2]; if (t < 0 || t <= (track.t.at(-1) ?? -1)) continue; track.t.push(t); track.d.push(far); track.lat.push(r[1] == null ? null : deg(r[0])); track.lon.push(r[0] == null ? null : deg(r[1])); track.hr.push(r[3] || null); track.alt.push(a == null ? null : Math.round((a / 5 - 500) * 10) / 10); track.cad.push(r[4] ? r[4] * 2 : null); }
  const raw = all.get(19) ?? [], planned = new Set(raw.map((l) => l[23]).filter((x) => x != null)).size > 1;
  const laps = raw.map((l): Lap => ({ start: Math.max(0, (l[2] ?? t0) - t0), time: (l[8] ?? l[7] ?? 0) / 1000, dist: (l[9] ?? 0) / 100, hr: l[15] || undefined, ...(planned && l[23] != null && INTENSITY[l[23]] ? { kind: INTENSITY[l[23]] } : {}), ...(l[24] == null ? {} : { auto: l[24] == 2 }) })).filter((l) => l.time > 0);
  const elapsed = (s[7] ?? 0) / 1000 || track.t.at(-1) || 0;
  return { start: (t0 + EPOCH) * 1000, sport: s[5], time: (s[8] ?? 0) / 1000 || elapsed, elapsed, dist: (s[9] ?? 0) / 100 || far, climb: s[22], hr: s[16] || undefined, maxHr: s[17] || undefined, cadence: s[18] ? s[18] * 2 : undefined, laps, track };
}
