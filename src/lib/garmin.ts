/** Talks to the user's own connector, and reads what Garmin answers. Garmin does not describe its field names, so they are looked for, and never trusted. */
import { bestsOf, defaultShoe, isRun, session, STANDARD } from './running';
import { readFit } from './fit';
import type { Data, Run, Track } from './types';
export interface Link { url: string; code: string }
export class GarminError extends Error { constructor(public kind: 'offline' | 'code' | 'key' | 'busy' | 'garmin' | 'address', message: string, public status = 0) { super(message); } }

export function tidyUrl(s: string): string { let u = s.trim().replace(/\/+$/, ''); if (!u) throw new GarminError('address', 'Paste the address first'); if (!/^https?:\/\//.test(u)) u = `https://${u}`; let x: URL; try { x = new URL(u); } catch { throw new GarminError('address', 'That is not an address'); } if (x.protocol == 'http:' && !['localhost', '127.0.0.1'].includes(x.hostname)) throw new GarminError('address', 'The address must start with https://'); return x.origin; }
/** A code that cannot be guessed: 20 characters without the ones that look alike */
export function newCode() { const A = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', b = crypto.getRandomValues(new Uint8Array(20)); return [...b].map((x, i) => (i && i % 4 == 0 ? '-' : '') + A[x & 31]).join(''); }
export const makeLink = (l: Link, page: string) => `${page}#/link?c=${encodeURIComponent(btoa(JSON.stringify([l.url, l.code])))}`;
export function readLink(s: string): Link | undefined { try { const c = /[?&]c=([^&\s]+)/.exec(s)?.[1] ?? s.trim(), [url, code] = JSON.parse(atob(decodeURIComponent(c))) as string[]; return url && code ? { url: tidyUrl(url), code } : undefined; } catch { return; } }

async function ask(l: Link, path: string, f: typeof fetch = fetch): Promise<Response> {
  let r: Response; try { r = await f(`${l.url}${path}`, { headers: { authorization: `Bearer ${l.code}` }, cache: 'no-store' }); } catch { throw new GarminError('offline', typeof navigator != 'undefined' && navigator.onLine === false ? 'No internet right now' : 'Your connector does not answer. Is the address right?'); }
  if (r.ok) return r; const why = r.headers.get('x-why') ?? '';
  if (r.status == 401 && why != 'garmin') throw new GarminError('code', 'The connector does not know this app. The app code there and here must be the same');
  if (why == 'key' || why == 'garmin' && (r.status == 401 || r.status == 403)) throw new GarminError('key', 'Garmin does not accept the key. It may have run out. Make a new one, and put it in your connector');
  if (r.status == 429) throw new GarminError('busy', 'Garmin asks for a break. Try again in a while');
  if (r.status == 404 && !why) throw new GarminError('address', 'There is no connector at this address');
  throw new GarminError('garmin', `Garmin answered with error ${r.status}`, r.status);
}
const json = async (l: Link, path: string, f?: typeof fetch): Promise<unknown> => { const r = await ask(l, path, f), t = await r.text(); if (!t.trim()) return null; try { return JSON.parse(t); } catch { throw new GarminError('garmin', 'Garmin answered with something the app cannot read'); } };
export const ping = async (l: Link, f?: typeof fetch) => { const j = await json(l, '/ping', f) as { connector?: number } | null; if (!j?.connector) throw new GarminError('address', 'There is no connector at this address'); return j as { connector: number; calendar?: boolean }; };

// ---------- Reading what comes ----------
type J = Record<string, unknown>;
const obj = (x: unknown): x is J => !!x && typeof x == 'object' && !Array.isArray(x), n = (o: J, ...k: string[]) => { for (const x of k) { const v = o[x]; if (typeof v == 'number' && Number.isFinite(v)) return v; if (typeof v == 'string' && v.trim() && Number.isFinite(+v)) return +v; } return undefined; }, s = (o: J, ...k: string[]) => { for (const x of k) if (typeof o[x] == 'string' && o[x]) return o[x] as string; return undefined; };
const utc = (t?: string) => { if (!t) return NaN; const x = t.replace(' ', 'T'); return Date.parse(/Z$|[+-]\d\d:?\d\d$/.test(x) ? x : `${x.replace(/\.0+$/, '')}Z`); };
export const listOf = (j: unknown): J[] => Array.isArray(j) ? j.filter(obj) : obj(j) ? Object.values(j).filter(Array.isArray).map((x) => (x as unknown[]).filter(obj)).sort((a, b) => b.length - a.length)[0] ?? [] : [];
export function readActivity(a: J): Run | undefined {
  const sum = obj(a.summaryDTO) ? a.summaryDTO : {}, o: J = { ...sum, ...a }, id = n(o, 'activityId', 'id', 'summaryId') ?? s(o, 'activityId', 'id', 'summaryId'), t = o.activityType ?? o.activityTypeDTO, type = obj(t) ? s(t, 'typeKey', 'key') : s(o, 'activityType', 'typeKey', 'type');
  let start = utc(s(o, 'startTimeGMT', 'startTimeGmt', 'startTimeUTC')); if (Number.isNaN(start)) { const ts = n(o, 'beginTimestamp', 'startTimestampGMT', 'startTimeInSeconds'); start = ts ? ts < 1e11 ? ts * 1000 : ts : NaN; } if (Number.isNaN(start)) { const x = s(o, 'startTimeLocal'); start = x ? new Date(x.replace(' ', 'T')).getTime() : NaN; }
  if (id == null || Number.isNaN(start) || !type) return;
  const time = n(o, 'movingDuration', 'duration', 'durationInSeconds') ?? 0, full = n(o, 'duration', 'durationInSeconds') ?? time;
  return { id: String(id), name: s(o, 'activityName', 'name') ?? '', type, start, time: full || time, elapsed: n(o, 'elapsedDuration') ?? full ?? time, dist: n(o, 'distance', 'distanceInMeters') ?? 0, climb: n(o, 'elevationGain', 'totalElevationGainInMeters'), hr: n(o, 'averageHR', 'averageHeartRateInBeatsPerMinute'), maxHr: n(o, 'maxHR', 'maxHeartRateInBeatsPerMinute'), cadence: n(o, 'averageRunningCadenceInStepsPerMinute', 'averageRunCadence'), laps: [], ...(/race/i.test(s(obj(o.eventType) ? o.eventType : {}, 'typeKey') ?? '') ? { race: true } : {}) };
}
/** Finds { day: number } anywhere in an answer: objects with a date and one of the names */
export function readDays(j: unknown, keys: string[], out: Record<string, number> = {}, date?: string): Record<string, number> {
  if (Array.isArray(j)) { for (const x of j) readDays(x, keys, out, date); return out; } if (!obj(j)) return out;
  const d = (s(j, 'calendarDate', 'summaryDate', 'date', 'statisticsStartDate') ?? date)?.slice(0, 10), v = n(j, ...keys); if (d && /^\d{4}-\d\d-\d\d$/.test(d) && v && v > 0 && out[d] == null) out[d] = v;
  for (const [k, x] of Object.entries(j)) if (typeof x == 'object') readDays(x, keys, out, /^\d{4}-\d\d-\d\d$/.test(k) ? k : d); return out;
}
export const PULSE = ['restingHeartRate', 'restingHeartRateInBeatsPerMinute', 'currentDayRestingHeartRate', 'wellnessRestingHeartRate'], VO2 = ['vo2MaxPreciseValue', 'vo2MaxValue', 'vo2Max', 'vO2MaxValue'], WEIGHT = ['weight', 'weightInGrams'];
export const readWeights = (j: unknown) => Object.fromEntries(Object.entries(readDays(j, WEIGHT)).map(([d, v]) => [d, Math.round((v > 1000 ? v / 1000 : v) * 10) / 10]));

// ---------- Fetching ----------
export const PAGE = 50;
export const activities = async (l: Link, start: number, f?: typeof fetch) => { const j = await json(l, `/activities?start=${start}&limit=${PAGE}`, f), raw = listOf(j); return { raw: raw.length, all: raw.map(readActivity).filter((r): r is Run => !!r) }; };
/** The original file: laps, route and pulse. Fills in what the list did not have. */
export async function details(l: Link, run: Run, dists: number[], f?: typeof fetch): Promise<{ run: Run; track?: Track }> {
  const b = new Uint8Array(await (await ask(l, `/file/${encodeURIComponent(run.id)}`, f)).arrayBuffer()); let x; try { x = readFit(b); } catch { return { run: { ...run, noFile: true } }; }
  const track: Track = { id: run.id, ...x.track }, dist = run.dist || x.dist; return { track, run: { ...run, dist, time: run.time || x.time, elapsed: Math.max(x.elapsed, run.elapsed || 0), climb: run.climb ?? x.climb, hr: run.hr ?? x.hr, maxHr: run.maxHr ?? x.maxHr, cadence: run.cadence ?? x.cadence, laps: x.laps, track: track.t.length > 1, noFile: false, best: bestsOf(track, [...new Set([...STANDARD, ...dists])]) } };
}
export const health = async (l: Link, what: 'pulse' | 'vo2' | 'weight', from: string, to: string, f?: typeof fetch) => { const j = await json(l, `/${what}?from=${from}&to=${to}`, f); return what == 'weight' ? readWeights(j) : readDays(j, what == 'pulse' ? PULSE : VO2); };
/** The shoes follow when a run turns out longer or shorter. Two pairs keep their shares. */
export const shoesFor = (r: Run, dist: number) => { const l = r.shoes, sum = l?.reduce((n, x) => n + x.dist, 0) ?? 0; return !l?.length || Math.abs(sum - dist) < .5 ? l : l.length == 1 ? [{ ...l[0]!, dist }] : sum > 0 ? l.map((x) => ({ ...x, dist: x.dist * dist / sum })) : l; };
/** A corrected run keeps what the user set in the app, and what only the file knew */
export const keepOwn = (fresh: Run, old?: Run): Run => { if (!old) return fresh; const x: Run = { ...old, ...Object.fromEntries(Object.entries(fresh).filter(([k, v]) => v !== undefined && !(v === 0 && ['dist', 'time', 'elapsed'].includes(k)) && !['laps', 'race'].includes(k))) as Run, race: old.race ?? fresh.race, laps: old.laps, updatedAt: old.updatedAt }; return x.shoes ? { ...x, shoes: shoesFor(x, x.dist) } : x; };
export const changed = (a: Run, b: Run) => a.start != b.start || Math.abs(a.dist - b.dist) > 1 || Math.abs(a.time - b.time) > 1 || a.name != b.name || a.type != b.type;
export const giveShoes = (d: Data, r: Run): Run => { if (r.shoes) return r; const k = session([r]).kind, shoe = defaultShoe(d, /trail/i.test(r.type) && d.shoes.some((x) => !x.retired && x.for.includes('Trail')) ? 'Trail' : k); return shoe ? { ...r, shoes: [{ shoeId: shoe.id, dist: r.dist }] } : r; };

// ---------- Trying it out: what does Garmin give? ----------
export interface Check { name: string; ok: boolean; text: string; fields?: string[] }
const names = (x: unknown, pre = '', depth = 0): string[] => obj(x) && depth < 3 ? Object.entries(x).flatMap(([k, v]) => [`${pre}${k}: ${Array.isArray(v) ? `list of ${v.length}` : v === null ? 'empty' : typeof v}`, ...names(Array.isArray(v) ? v[0] : v, `${pre}${k}.`, depth + 1)]) : [];
/** Asks for one of everything. The report has field names and yes or no, never places, dates of birth or names. */
export async function tryAll(l: Link, today: string, before: string, f: typeof fetch = fetch, step: (c: Check) => void = () => {}): Promise<Check[]> {
  const out: Check[] = [], add = (c: Check) => { out.push(c); step(c); }, run = async (name: string, go: () => Promise<Omit<Check, 'name'>>) => { try { add({ name, ...await go() }); } catch (e) { add({ name, ok: false, text: e instanceof Error ? e.message : 'Did not work' }); } }; let one: Run | undefined;
  await run('Connector', async () => { await ping(l, f); return { ok: true, text: 'Answers' }; }); if (!out[0]!.ok) return out;
  await run('Your runs', async () => { const j = await json(l, '/activities?start=0&limit=50', f), raw = listOf(j), all = raw.map(readActivity).filter((x): x is Run => !!x), r = all.filter((x) => isRun(x.type)); one = r[0]; return { ok: r.length > 0, text: r.length ? `${r.length} runs among the newest ${raw.length} activities` : raw.length ? all.length ? `${raw.length} activities, but no runs` : 'Activities came, but the app could not read them' : 'No activities came', fields: names(raw[0]) }; });
  await run('Old runs', async () => { const { raw, all } = await activities(l, 400, f); return { ok: raw > 0, text: all.length ? `Goes back to at least ${new Date(all.at(-1)!.start).getFullYear()}` : 'Nothing older than your newest 400 activities' }; });
  if (one) await run('Route, laps and pulse', async () => { const { run: r, track: k } = await details(l, one!, [], f); return { ok: !!k, text: k ? [`${k.t.length} points`, `${k.lat.some((x) => x != null) ? '' : 'no '}route`, `${k.hr.some(Boolean) ? '' : 'no '}pulse`, `${r.laps.length} laps`, r.laps.some((x) => x.kind) ? 'warm-up and intervals are marked' : 'parts are not marked'].join(', ') : 'A file came, but the app could not read it' }; });
  for (const [name, what] of [['Resting pulse', 'pulse'], ['VO2 max', 'vo2'], ['Weight', 'weight']] as const) await run(name, async () => { const j = await json(l, `/${what}?from=${before}&to=${today}`, f), d = what == 'weight' ? readWeights(j) : readDays(j, what == 'pulse' ? PULSE : VO2), c = Object.keys(d).length; return { ok: c > 0, text: c ? `${c} days in the last 4 weeks` : 'Nothing in the last 4 weeks', fields: names(Array.isArray(j) ? j[0] : j) }; });
  return out;
}
export const report = (c: Check[]) => c.map((x) => `${x.ok ? 'YES' : 'NO '}  ${x.name}: ${x.text}${x.fields?.length ? `\n${x.fields.map((f) => `       ${f}`).join('\n')}` : ''}`).join('\n');
