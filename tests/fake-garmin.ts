/** A Garmin that is not Garmin: it answers like the official API, with made-up runs and real FIT files. */
import { zipSync } from 'fflate';
export interface FakeRun { id: number; name: string; start: number; type?: string; legs: [metres: number, pace: number, pulse: number][]; intensity?: number[]; eventType?: string }
const EPOCH = 631065600;
function crc(b: Uint8Array) { const T = [0, 0xcc01, 0xd801, 0x1400, 0xf001, 0x3c00, 0x2800, 0xe401, 0xa001, 0x6c00, 0x7800, 0xb401, 0x5000, 0x9c01, 0x8801, 0x4400]; let c = 0; for (const x of b) { let t = T[c & 15]!; c = c >> 4 & 0xfff ^ t ^ T[x & 15]!; t = T[c & 15]!; c = c >> 4 & 0xfff ^ t ^ T[x >> 4 & 15]!; } return c; }
type Field = [id: number, size: 1 | 2 | 4, type: number, value: number];
/** Writes a small but correct FIT file */
export function writeFit(messages: { global: number; fields: Field[] }[], big = false): Uint8Array {
  const out: number[] = [], put = (v: number, n: number) => { const x = v < 0 ? v + 2 ** (n * 8) : v, l: number[] = []; for (let i = 0; i < n; i++) l.push(Math.floor(x / 2 ** (8 * i)) % 256); out.push(...(big ? l.reverse() : l)); };
  let last = ''; for (const m of messages) { const shape = `${m.global}:${m.fields.map((f) => f.slice(0, 3)).join('|')}`; if (shape != last) { out.push(0x40, 0, big ? 1 : 0); put(m.global, 2); out.push(m.fields.length); for (const f of m.fields) out.push(f[0], f[1], f[2]); last = shape; } out.push(0); for (const f of m.fields) put(Math.round(f[3]), f[1]); }
  const head = new Uint8Array(14), v = new DataView(head.buffer); head.set([14, 0x20]); v.setUint16(2, 2132, true); v.setUint32(4, out.length, true); head.set([0x2e, 0x46, 0x49, 0x54], 8); v.setUint16(12, crc(head.subarray(0, 12)), true); const all = new Uint8Array([...head, ...out]), c = crc(all); return new Uint8Array([...all, c & 255, c >> 8]);
}
const semi = (deg: number) => deg * 2 ** 31 / 180;
export function fitOf(r: FakeRun, big = false): Uint8Array {
  const m: { global: number; fields: Field[] }[] = [], t0 = r.start / 1000 - EPOCH, laps: typeof m = []; let t = 0, d = 0, hrSum = 0, max = 0;
  r.legs.forEach(([dist, pace, hr], i) => { const a = t, d0 = d, time = Math.round(dist * pace / 1000); max = Math.max(max, hr); hrSum += hr * time; for (let s = 0; s < time; s++) { d = d0 + dist * s / time; m.push({ global: 20, fields: [[253, 4, 0x86, t0 + a + s], [0, 4, 0x85, semi(.001 + d / 111195)], [1, 4, 0x85, semi(-30)], [2, 2, 0x84, (20 + 5 * Math.sin(d / 300) + 500) * 5], [3, 1, 2, hr], [4, 1, 2, 84], [5, 4, 0x86, d * 100]] }); } t = a + time; d = d0 + dist; laps.push({ global: 19, fields: [[253, 4, 0x86, t0 + t], [2, 4, 0x86, t0 + a], [7, 4, 0x86, time * 1000], [8, 4, 0x86, time * 1000], [9, 4, 0x86, dist * 100], [15, 1, 2, hr], ...(r.intensity ? [[23, 1, 0, r.intensity[i]!] as Field] : []), [24, 1, 0, 0]] }); });
  return writeFit([{ global: 0, fields: [[0, 1, 0, 4]] }, ...m, ...laps, { global: 18, fields: [[253, 4, 0x86, t0 + t], [2, 4, 0x86, t0], [5, 1, 0, 1], [7, 4, 0x86, t * 1000], [8, 4, 0x86, t * 1000], [9, 4, 0x86, d * 100], [16, 1, 2, hrSum / t], [17, 1, 2, max], [22, 2, 0x84, 31]] }], big);
}
const gmt = (t: number) => new Date(t).toISOString().slice(0, 19).replace('T', ' ');
/** Behaves like the official address: key → pass → answers. calls lists every path. */
export function fakeGarmin(runs: FakeRun[], o: { key?: string; days?: boolean } = {}) {
  const key = o.key ?? 'real-garmin-key', state = { calls: [] as string[], tokens: 0, revoked: false, busy: false, down: false, live: '' };
  const f = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const u = new URL(String(input)), auth = new Headers(init?.headers).get('authorization'); state.calls.push(`${init?.method ?? 'GET'} ${u.pathname}${u.search}`); if (state.down) throw new TypeError('fetch failed'); if (state.busy) return new Response('', { status: 429 });
    if (u.pathname.endsWith('/personal-api-key/token')) { if (init?.method != 'POST' || auth != `ApiKey ${key}`) return new Response('', { status: 401 }); state.tokens++; state.revoked = false; state.live = `h.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 86400, n: state.tokens })).replace(/=/g, '')}.s`; return new Response(`${state.live}\n`); }
    if (state.revoked || auth != `Bearer ${state.live}`) return new Response('', { status: 401 });
    const json = (x: unknown) => new Response(JSON.stringify(x), { headers: { 'content-type': 'application/json' } }), q = u.searchParams;
    if (u.pathname == '/activitylist-service/activities/search/activities') { const a = +q.get('start')!, l = +q.get('limit')!; return json(runs.toSorted((x, y) => y.start - x.start).slice(a, a + l).map((r) => { const dist = r.legs.reduce((n, x) => n + x[0], 0), time = r.legs.reduce((n, x) => n + Math.round(x[0] * x[1] / 1000), 0); return { activityId: r.id, activityName: r.name, startTimeLocal: gmt(r.start + 36e5), startTimeGMT: gmt(r.start), activityType: { typeId: 1, typeKey: r.type ?? 'running' }, eventType: { typeKey: r.eventType ?? 'uncategorized' }, distance: dist, duration: time, elapsedDuration: time, movingDuration: time - 1, elevationGain: 31, averageHR: 150, maxHR: 170 }; })); }
    const file = /^\/download-service\/files\/activity\/(\d+)$/.exec(u.pathname); if (file) { const r = runs.find((x) => x.id == +file[1]!); return r ? new Response(zipSync({ [`${r.id}_ACTIVITY.fit`]: fitOf(r) }) as BodyInit, { headers: { 'content-type': 'application/zip' } }) : new Response('', { status: 404 }); }
    const list = (a: string, b: string) => { const out: string[] = []; for (let t = Date.parse(a); t <= Date.parse(b); t += 864e5) out.push(new Date(t).toISOString().slice(0, 10)); return out; };
    if (u.pathname == '/usersummary-service/v2/dailysummaries') return json({ data: list(q.get('startDate')!, q.get('endDate')!).map((d) => ({ calendarDate: d, totalSteps: 9000, restingHeartRate: 52 })) }); // Garmin's own client says: an object containing a data array
    const vo = /maxmet\/daily\/([\d-]+)\/([\d-]+)$/.exec(u.pathname); if (vo) return json(list(vo[1]!, vo[2]!).slice(-1).map((d) => ({ userId: 1, generic: { calendarDate: d, vo2MaxPreciseValue: 48.3, vo2MaxValue: 48 }, cycling: null })));
    const we = /weight\/range\/([\d-]+)\/([\d-]+)$/.exec(u.pathname); if (we) return json({ dailyWeightSummaries: list(we[1]!, we[2]!).slice(-1).map((d) => ({ summaryDate: d, latestWeight: { calendarDate: d, weight: 84250 } })) });
    return new Response('', { status: 404 });
  };
  return { f: f as typeof fetch, state };
}
