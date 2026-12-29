/** Fetches runs through the user's connector. It can stop at any point and goes on from there next time. */
import { db, demo } from './db';
import { addDays, daysBetween, ymd } from './dates';
import { activities, changed, details, GarminError, giveShoes, health, keepOwn, newCode, ping, tidyUrl, PAGE, type Link } from './garmin';
import { bestsOf, isRun, STANDARD } from './running';
import { local, store } from './store.svelte';
import { calendar } from './week';
import type { Day, Entry, Run } from './types';

interface State { offset: number; done: boolean; skipped: number; last?: number; days?: string; calendar?: string; can?: boolean }
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
class Sync {
  link = $state.raw<Link | undefined>(); code = $state(''); state = $state.raw<State>({ offset: 0, done: false, skipped: 0 });
  busy = $state(false); left = $state(0); fresh = $state(0); error = $state.raw<{ text: string; kind: string } | undefined>(); get canCalendar() { return !!this.state.can; }
  /** Used by the tests, and by the made-up data */
  fetcher: typeof fetch = (...a) => fetch(...a);
  async load() { this.link = await local.get<Link>('link'); this.state = await local.get<State>('sync') ?? this.state; this.code = await local.get<string>('code') ?? ''; if (!this.code) { this.code = newCode(); await local.set('code', this.code); } }
  async connect(url: string, code = this.code) { if (demo) throw new Error('You are looking at made-up data. Go to your own data first'); const l = { url: tidyUrl(url), code: code.trim().toUpperCase() }, p = await ping(l, this.fetcher); await this.#save({ can: !!p.calendar }); this.link = l; this.code = l.code; await local.set('link', l); await local.set('code', l.code); this.error = undefined; void this.run(); }
  async disconnect() { this.link = undefined; await local.del('link'); this.code = newCode(); await local.set('code', this.code); this.error = undefined; }
  #save(s: Partial<State>) { this.state = { ...this.state, ...s }; return local.set('sync', this.state); }
  /** When the app opens: at most once in 10 minutes */
  auto() { if (this.link && navigator.onLine && (!this.state.last || Date.now() - this.state.last > 600000 || !this.state.done)) void this.run(); }
  async run() {
    if (!this.link || this.busy) return; if (demo) return store.say('This is made-up data'); this.busy = true; this.error = undefined; this.fresh = 0; const l = this.link;
    try { const use = store.settings.useGarmin; if (use.runs) { await this.#runs(l); await this.#files(l); } await this.#health(l); await this.#save({ last: Date.now() }); }
    catch (e) { const g = e instanceof GarminError ? e : undefined; if (!g) console.error(e); this.error = { text: g?.message ?? 'Something went wrong while fetching', kind: g?.kind ?? 'garmin' }; }
    finally { this.busy = false; }
  }
  async #page(l: Link, start: number) {
    const { raw, all } = await activities(l, start, this.fetcher), runs = all.filter((r) => isRun(r.type) && !store.gone.has(`runs/${r.id}`)), have = new Map(store.data.runs.map((r) => [r.id, r])); let known = 0; const save: Run[] = [];
    for (const r of runs) { const old = have.get(r.id); if (!old) { save.push(giveShoes(store.data, r)); this.fresh++; } else if (changed({ ...r, dist: r.dist || old.dist, time: r.time || old.time }, old)) save.push(keepOwn(r, old)); else known++; }
    await store.put('runs', save); return { raw, other: raw - runs.length, allKnown: known > 0 && known == runs.length };
  }
  async #runs(l: Link) {
    let at = 0; for (;;) { const p = await this.#page(l, at); at += PAGE; if (p.raw < PAGE) { await this.#save({ done: true }); return; } if (p.allKnown || this.state.done && at >= PAGE * 4) break; if (!this.state.done) await this.#save({ offset: Math.max(this.state.offset, at), skipped: this.state.skipped + (at > this.state.offset ? p.other : 0) }); await wait(150); }
    while (!this.state.done) { const p = await this.#page(l, Math.max(0, this.state.offset - 5)); await this.#save({ offset: this.state.offset + PAGE - 5, done: p.raw < PAGE, skipped: this.state.skipped + p.other }); await wait(150); }
  }
  async #files(l: Link) {
    const todo = store.data.runs.filter((r) => !r.track && !r.noFile).sort((a, b) => b.start - a.start); this.left = todo.length;
    for (const r of todo) { const { run, track } = await details(l, r, store.settings.dists, this.fetcher), now = store.data.runs.find((x) => x.id == r.id); if (track) await db.tracks.put(track); if (now) { const same = now.shoes?.length == 1; await store.put('runs', { ...run, ...own(now), shoes: same ? now.shoes!.map((s) => ({ ...s, dist: run.dist })) : now.shoes }); } this.left--; await wait(120); }
  }
  async #health(l: Link) {
    const u = store.settings.useGarmin, today = store.today, runs = store.data.runs, first = runs.length ? ymd(Math.min(...runs.map((r) => r.start))) : addDays(today, -90); let from = this.state.days ? addDays(this.state.days, -7) : first < addDays(today, -730) ? addDays(today, -730) : first; const days = new Map<string, Day>(), kilos: Record<string, number> = {}; const off = new Set<string>();
    while (from <= today) { const to = addDays(from, 27) > today ? today : addDays(from, 27);
      for (const what of ['pulse', 'vo2', 'weight'] as const) { if (off.has(what) || !u[what] || (what == 'weight' && !store.settings.followWeight)) continue; try { const got = await health(l, what, from, to, this.fetcher); for (const [d, v] of Object.entries(got)) if (what == 'weight') kilos[d] = v; else days.set(d, { ...(days.get(d) ?? store.data.days.find((x) => x.id == d) ?? { id: d }), ...(what == 'pulse' ? { restHr: v } : { vo2: v }) }); } catch (e) { if (e instanceof GarminError && e.kind != 'garmin') throw e; off.add(what); } }
      if (daysBetween(to, today) <= 0) break; from = addDays(to, 1); await wait(120); }
    const same = (a: Day) => { const b = store.data.days.find((x) => x.id == a.id); return b && b.restHr == a.restHr && b.vo2 == a.vo2; }; await store.put('days', [...days.values()].filter((d) => !same(d)));
    const typed = new Set(store.data.weights.filter((w) => w.source != 'garmin').map((w) => w.date)); await store.put('weights', Object.entries(kilos).filter(([d, v]) => !typed.has(d) && !store.gone.has(`weights/garmin-${d}`) && store.data.weights.find((w) => w.id == `garmin-${d}`)?.value != v).map(([date, value]): Entry => ({ id: `garmin-${date}`, date, value, at: new Date(`${date}T07:00`).getTime(), source: 'garmin' })));
    if (!off.size) await this.#save({ days: today });
  }
  /** Sends the plan to the connector, so a calendar can look at it. Off until the user turns it on. */
  async pushCalendar(on = true) { const l = this.link; if (!l) return; const s = store.settings, r = await this.fetcher(`${l.url}/calendar`, { method: on ? 'PUT' : 'DELETE', headers: { authorization: `Bearer ${l.code}`, 'content-type': 'text/calendar' }, body: on ? calendar(store.data, store.today, 12, { lift: s.calLift, run: s.calRun, stretch: s.stretch ? s.calStretch : undefined }) : undefined }); if (!r.ok) throw new GarminError('garmin', 'The connector could not keep the calendar'); const { path } = await r.json() as { path?: string }; await this.#save({ calendar: on && path ? `${l.url}${path}` : undefined }); }
}
const own = (r: Run): Partial<Run> => Object.fromEntries((['kind', 'race', 'part', 'alone', 'joinPrev', 'pause', 'shoes', 'name'] as const).filter((k) => r[k] !== undefined).map((k) => [k, r[k]]));
export const sync = new Sync();
/** A distance the user added later: found in the runs that are already here */
export async function findTimes(dist: number) { if (STANDARD.includes(dist)) return; const out: Run[] = []; for (const r of store.data.runs) { if (!r.track || r.dist < dist || r.best?.[dist]) continue; const k = await db.tracks.get(r.id); if (k) out.push({ ...r, best: { ...r.best, ...bestsOf(k, [dist]) } }); } await store.put('runs', out); }
