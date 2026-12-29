/** Fetches runs through the user's connector. It can stop at any point and goes on from there next time. */
import { db, demo } from './db';
import { addDays, daysBetween, ymd } from './dates';
import { activities, changed, details, GarminError, giveShoes, health, keepOwn, newCode, ping, shoesFor, tidyUrl, PAGE, type Link } from './garmin';
import { bestsOf, isRun, STANDARD } from './running';
import { local, store } from './store.svelte';
import { calendar } from './week';
import type { Day, Entry, Run } from './types';

type What = 'pulse' | 'vo2' | 'weight';
interface State { offset: number; done: boolean; skipped: number; last?: number; got?: Partial<Record<What, string>>; calendar?: string; can?: boolean }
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
    const todo = store.data.runs.filter((r) => !r.track && !r.noFile).sort((a, b) => b.start - a.start); this.left = todo.length; let failed = 0;
    for (const r of todo) {
      let x: Awaited<ReturnType<typeof details>>;
      // One run without a file must not keep the others away. When several fail in a row it is Garmin, so stop and say so.
      try { x = await details(l, r, store.settings.dists, this.fetcher); failed = 0; } catch (e) { if (!(e instanceof GarminError) || e.kind != 'garmin') throw e; if (e.status == 404 || e.status == 410) x = { run: { ...r, noFile: true } }; else if (++failed > 2) throw e; else { this.left--; await wait(120); continue; } }
      const { run, track } = x, now = store.data.runs.find((y) => y.id == r.id);
      if (now) { if (track) await db.tracks.put(track); const mine = { ...run, ...own(now) }; await store.put('runs', { ...mine, shoes: byItself(now) ? giveShoes(store.data, { ...mine, shoes: undefined }).shoes : shoesFor(mine, run.dist) }); } this.left--; await wait(120);
    }
  }
  /** Each source remembers how far it came, so one that is turned on later also gets its old days, and one that fails does not hold back the others */
  async #health(l: Link) {
    const u = store.settings.useGarmin, today = store.today, runs = store.data.runs, first = runs.length ? ymd(Math.min(...runs.map((r) => r.start))) : addDays(today, -90), oldest = first < addDays(today, -730) ? addDays(today, -730) : first;
    for (const what of ['pulse', 'vo2', 'weight'] as const) {
      if (!u[what] || (what == 'weight' && !store.settings.followWeight)) continue; const seen = this.state.got?.[what], got: Record<string, number> = {}; let from = seen ? addDays(seen, -7) : oldest;
      try { while (from <= today) { const to = addDays(from, 27) > today ? today : addDays(from, 27); Object.assign(got, await health(l, what, from, to, this.fetcher)); if (daysBetween(to, today) <= 0) break; from = addDays(to, 1); await wait(120); } } catch (e) { if (e instanceof GarminError && e.kind != 'garmin') throw e; continue; }
      if (what == 'weight') { const typed = new Set(store.data.weights.filter((w) => w.source != 'garmin').map((w) => w.date)); await store.put('weights', Object.entries(got).filter(([d, v]) => !typed.has(d) && !store.gone.has(`weights/garmin-${d}`) && store.data.weights.find((w) => w.id == `garmin-${d}`)?.value != v).map(([date, value]): Entry => ({ id: `garmin-${date}`, date, value, at: new Date(`${date}T07:00`).getTime(), source: 'garmin' }))); }
      else { const key = what == 'pulse' ? 'restHr' : 'vo2', have = new Map(store.data.days.map((x) => [x.id, x])); await store.put('days', Object.entries(got).filter(([d, v]) => have.get(d)?.[key] != v).map(([d, v]): Day => ({ ...have.get(d) ?? { id: d }, [key]: v }))); }
      await this.#save({ got: { ...this.state.got, [what]: today } });
    }
  }
  /** Sends the plan to the connector, so a calendar can look at it. Off until the user turns it on. */
  async pushCalendar(on = true) { const l = this.link; if (!l) return; const s = store.settings, r = await this.fetcher(`${l.url}/calendar`, { method: on ? 'PUT' : 'DELETE', headers: { authorization: `Bearer ${l.code}`, 'content-type': 'text/calendar' }, body: on ? calendar(store.data, store.today, 12, { lift: s.use == 'run' ? undefined : s.calLift, run: s.use == 'lift' ? undefined : s.calRun, stretch: s.stretch ? s.calStretch : undefined }) : undefined }); if (!r.ok) throw new GarminError('garmin', 'The connector could not keep the calendar'); const { path } = await r.json() as { path?: string }; await this.#save({ calendar: on && path ? `${l.url}${path}` : undefined }); }
}
const own = (r: Run): Partial<Run> => Object.fromEntries((['kind', 'race', 'part', 'alone', 'joinPrev', 'pause', 'shoes', 'name'] as const).map((k) => [k, r[k]]));
/** The shoes are still what the app chose before it knew the laps, so it may choose again: now it can see that it was intervals */
const byItself = (r: Run) => JSON.stringify(giveShoes(store.data, { ...r, shoes: undefined, laps: [] }).shoes) == JSON.stringify(r.shoes);
export const sync = new Sync();
/** A distance the user added later: found in the runs that are already here */
export async function findTimes(dist: number) { if (STANDARD.includes(dist)) return; const out = new Map<string, Run['best']>(); for (const r of store.data.runs) { if (!r.track || r.dist < dist * .98 || r.best?.[dist]) continue; const k = await db.tracks.get(r.id); if (k) out.set(r.id, bestsOf(k, [dist])); } await store.put('runs', store.data.runs.filter((r) => out.has(r.id)).map((r) => ({ ...r, best: { ...r.best, ...out.get(r.id) } }))); }
