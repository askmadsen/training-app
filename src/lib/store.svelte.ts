/** Everything the app knows, kept in memory and saved on the device at every change. */
import { db, demo } from './db';
import { ymd } from './dates';
import { join, type Backup } from './backup';
import { convert } from './week-old';
import { DEFAULTS, onlyOnce } from './defaults';
import { TABLES, emptyData, type Data, type Row, type Settings, type TableName } from './types';

export const newId = () => crypto.randomUUID();
export interface Toast { text: string; undo?: () => void; bad?: boolean }

class Store {
  data = $state.raw<Data>(emptyData());
  ready = $state(false);
  now = $state(Date.now());
  toast = $state.raw<Toast | undefined>();
  wide = $state(false);
  today = $derived(ymd(this.now));
  settings = $derived.by<Settings>(() => { const s: Settings = { ...DEFAULTS, ...Object.fromEntries(this.data.settings.map((r) => [r.id, r.value])) }; return { ...s, phone: onlyOnce(s.phone), pc: onlyOnce(s.pc) }; });
  /** The rest after a set. Kept on the device, so it goes on when the app was closed. */
  rest = $state.raw<{ until: number; total: number; next: string; text: string; last?: string } | undefined>();
  /** The rest has ended, and the next set is not saved yet */
  rested = $state(false);
  startRest(seconds: number, next: string, text: string, last?: string) { this.rested = false; this.rest = { until: Date.now() + seconds * 1000, total: seconds, next, text, last }; void local.set('rest', this.rest); }
  addRest(s: number) { if (!this.rest) return; this.rest = { ...this.rest, until: this.rest.until + s * 1000, total: Math.max(15, this.rest.total + s) }; void local.set('rest', this.rest); }
  stopRest() { this.rested = false; if (!this.rest) return; this.rest = undefined; void local.del('rest'); }
  /** Rows that were removed. Kept, so a run from Garmin or an old backup does not bring them back. */
  gone = new Map<string, Row>();
  #timer: ReturnType<typeof setTimeout> | undefined;
  #others = typeof BroadcastChannel == 'undefined' ? undefined : new BroadcastChannel(`fitness${demo ? '-demo' : ''}`);

  async load() {
    const all = await Promise.all(TABLES.map((t) => db.rows(t).toArray())), d = emptyData(); this.gone = new Map(); // a row that came back in another window is not gone any more
    TABLES.forEach((t, i) => { const rows = all[i]!; (d as unknown as Record<string, Row[]>)[t] = rows.filter((r) => !r.deleted); for (const r of rows) if (r.deleted) this.gone.set(`${t}/${r.id}`, r); });
    this.data = d; await this.#findGyms(); await this.#newPlans(); const r = await local.get<NonNullable<typeof this.rest>>('rest'); if (r && r.until > Date.now()) this.rest = r; this.ready = true;
  }
  /** A gym that workouts or machines belong to must exist. An old version could remove the wrong one. */
  async #findGyms() { const have = new Set(this.data.gyms.map((g) => g.id)), lost = new Set([...this.data.workouts, ...this.data.machines].map((x) => x.gymId).filter((x): x is string => !!x && !have.has(x))); await this.put('gyms', [...lost].map((id, i) => ({ id, name: `Gym found again${i ? ` ${i + 1}` : ''}` }))); }
  /** My week was saved in another way before. Also when an old backup comes in. What was changed or removed since then wins. */
  async #newPlans() { const { weekdays, moves, plans } = this.data; if (!weekdays.length && !moves.length) return; const have = new Set(plans.map((p) => p.id)); await this.put('plans', convert({ weekdays, moves }, ymd(Date.now())).filter((p) => !have.has(p.id) && !this.gone.has(`plans/${p.id}`)), true); await this.remove({ weekdays: weekdays.map((w) => w.id), moves: moves.map((m) => m.id) }); }
  watch() {
    const tick = () => { this.now = Date.now(); }; setInterval(tick, 30000); document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
    const q = matchMedia('(min-width: 1000px)'), f = () => { this.wide = q.matches; }; f(); q.addEventListener('change', f); if (this.#others) this.#others.onmessage = () => void this.load();
  }
  /** Saves one or more rows */
  async put<T extends TableName>(table: T, rows: Data[T][number] | Data[T][number][], keepTime = false) {
    const list = ([rows].flat() as Row[]).map((r) => ({ ...$state.snapshot(r), updatedAt: keepTime ? r.updatedAt ?? Date.now() : Date.now() }) as Row); if (!list.length) return;
    const ids = new Map(list.map((r) => [r.id, r])), old = this.data[table] as Row[], out = old.map((r) => { const n = ids.get(r.id); if (n) ids.delete(r.id); return n ?? r; });
    this.data = { ...this.data, [table]: [...out, ...ids.values()] }; for (const r of list) this.gone.delete(`${table}/${r.id}`);
    await this.#write(() => db.rows(table).bulkPut(list));
  }
  /** Removes rows from one or more tables, and offers to undo it */
  async remove(what: Partial<Record<TableName, string[]>>, text?: string, after?: () => void) {
    const kept: [TableName, Row[]][] = [], at = Date.now(), next = { ...this.data } as unknown as Record<string, Row[]>, dead: [TableName, Row[]][] = [];
    for (const [t, ids] of Object.entries(what) as [TableName, string[]][]) { const s = new Set(ids), rows = (this.data[t] as Row[]).filter((r) => s.has(r.id)); kept.push([t, rows]); next[t] = (this.data[t] as Row[]).filter((r) => !s.has(r.id)); const d = rows.map((r) => ({ id: r.id, deleted: 1 as const, updatedAt: at })); dead.push([t, d]); for (const r of d) this.gone.set(`${t}/${r.id}`, r); }
    this.data = next as unknown as Data; if (text) this.say(text, () => { void (async () => { for (const [t, rows] of kept) await this.put(t, rows as never); after?.(); })(); });
    await this.#write(async () => { for (const [t, rows] of dead) await db.rows(t).bulkPut(rows); });
  }
  set<K extends keyof Settings>(key: K, value: Settings[K]) { return this.put('settings', { id: key, value: $state.snapshot(value) }); }
  async #write(go: () => Promise<unknown>) { try { await go(); this.#others?.postMessage(1); } catch (e) { console.error(e); this.toast = { text: 'This could not be saved. Is the device full?', bad: true }; } }
  say(text: string, undo?: () => void) { clearTimeout(this.#timer); this.toast = { text, undo }; this.#timer = setTimeout(() => { this.toast = undefined; }, undo ? 8000 : 4000); }

  /** Two devices can both be in the middle of something. Only the newest goes on, and the others end with their last set, so nothing is hidden. */
  async #oneOpen() {
    const end = <T extends { start: number; end?: number }>(l: T[], last: (x: T) => number[]) => l.filter((x) => !x.end).sort((a, b) => b.start - a.start).slice(1).map((x) => ({ ...x, end: Math.max(x.start + 1, ...last(x)) }));
    await this.put('workouts', end(this.data.workouts, (w) => this.data.sets.filter((s) => s.workoutId == w.id).map((s) => s.at))); await this.put('sessions', end(this.data.sessions, (x) => this.data.holds.filter((h) => h.sessionId == x.id).map((h) => h.at)));
  }

  // ---------- Backup ----------
  async backup(): Promise<Backup> { const data: Backup['data'] = {}; for (const t of TABLES) data[t] = await db.rows(t).toArray(); return { app: 'fitness-app', version: 1, saved: Date.now(), data, tracks: await db.tracks.toArray() }; }
  /** Joins a backup with what is here. Returns how many rows were new or newer. */
  async restore(b: Backup): Promise<number> {
    let n = 0; const fresh = !this.settings.started;
    await db.transaction('rw', [...TABLES.map((t) => db.rows(t)), db.tracks], async () => {
      for (const t of TABLES) { const theirs = b.data[t]; if (!theirs?.length) continue; const mine = await db.rows(t).toArray(), have = new Set(mine), out = t == 'settings' && fresh ? join([], theirs) : join(mine, theirs), add = out.filter((r) => !have.has(r)); n += add.length; await db.rows(t).bulkPut(add); }
      if (b.tracks.length) { const have = new Set(await db.tracks.toCollection().primaryKeys()); await db.tracks.bulkPut(b.tracks.filter((k) => !have.has(k.id))); }
    });
    await this.load(); await this.#oneOpen(); this.#others?.postMessage(1); return n;
  }
}
export const store = new Store();
/** What is only for this device */
export const local = { get: async <T,>(id: string) => (await db.local.get(id))?.value as T | undefined, set: (id: string, value: unknown) => db.local.put({ id, value: $state.snapshot(value) }), del: (id: string) => db.local.delete(id) };
