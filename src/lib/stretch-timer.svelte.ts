/** Leads you through the stretches: get ready, hold, change side, and on to the next. Kept on the device, so it goes on when the app was closed. */
import { signal } from './alarm';
import { go } from './router.svelte';
import { local, newId, store } from './store.svelte';
import { activeStretch, after, holdsOf, placeIn, stretchOf, type Place } from './stretching';
import type { Routine, RoutineItem, StretchSession } from './types';
export interface Turn extends Place { sessionId: string; phase: 'ready' | 'hold'; total: number; until: number; left?: number; change?: boolean; /** the stretch that was just done */ from?: number }
class StretchTimer {
  turn = $state.raw<Turn | undefined>();
  session = $derived(activeStretch(store.data));
  async load() { const t = await local.get<Turn>('stretch'); if (t && store.data.sessions.some((s) => s.id == t.sessionId && !s.end)) this.turn = t.left == null && t.until < Date.now() ? { ...t, left: t.total } : t; }
  #at = 0;
  #set(t?: Turn) { if (t?.phase != this.turn?.phase || t?.i != this.turn?.i || t?.side != this.turn?.side || t?.n != this.turn?.n) this.#at = Date.now(); this.turn = t; if (t) void local.set('stretch', t); else void local.del('stretch'); }
  left(now: number) { const t = this.turn; return t ? Math.max(0, t.left ?? (t.until - now) / 1000) : 0; }
  async begin(name: string, items: RoutineItem[], routineId?: string) { const old = this.session; if (old) await this.finish(old); const s: StretchSession = { id: newId(), name, routineId, start: Date.now(), items }; await store.put('sessions', s); void navigator.storage?.persist?.(); return s; }
  async start(r: Routine) { await this.begin(r.name, r.items, r.id); go('stretching'); }
  /** Only one stretch, without a routine */
  async one(stretchId: string) { await this.begin(stretchOf(store.data, stretchId).name, [{ stretchId, hold: 60, sets: 1 }]); go('stretching', true); this.open(0); }
  open(i: number) { const s = this.session; if (!s) return; const p = placeIn(store.data, s, i); if (!p) return; if (s.skipped?.includes(s.items[i]!.stretchId)) void store.put('sessions', { ...s, skipped: s.skipped.filter((x) => x != s.items[i]!.stretchId) }); this.#ready(s, p); go('hold'); }
  /** One set more of a stretch, only in this session. The routine stays as it is. */
  async more1(i: number) {
    const s = this.session, it = s?.items[i]; if (!s || !it) return; const sets = (n: number) => { const now = store.data.sessions.find((x) => x.id == s.id); if (now && !now.end) return store.put('sessions', { ...now, skipped: now.skipped?.filter((x) => x != it.stretchId), items: now.items.map((x, k) => k == i ? { ...x, sets: Math.max(1, x.sets + n) } : x) }); };
    await sets(1); store.say(`One more set of ${stretchOf(store.data, it.stretchId).name}`, () => void sets(-1));
  }
  /** The same, and starts it at once: for a stretch that is already done */
  async again(i: number) { if (this.#busy) return; this.#busy = true; try { await this.more1(i); this.open(i); } finally { this.#busy = false; } }
  #ready(s: StretchSession, p: Place, change = false, from?: number) { const total = store.settings.ready; if (!total) return this.#hold(s, p); this.#set({ ...p, sessionId: s.id, phase: 'ready', total, until: Date.now() + total * 1000, change, from }); }
  #hold(s: StretchSession, p: Place) { const total = s.items[p.i]!.hold; if (store.settings.sound) signal('start', [200]); this.#set({ i: p.i, n: p.n, side: p.side, sessionId: s.id, phase: 'hold', total, until: Date.now() + total * 1000 }); }
  startNow() { const s = this.session, t = this.turn; if (s && t) this.#hold(s, t); }
  more(sec = 10) { const t = this.turn; if (!t) return; this.#set(t.left != null ? { ...t, left: t.left + sec, total: t.total + sec } : { ...t, until: t.until + sec * 1000, total: t.total + sec }); }
  pause() { const t = this.turn; if (!t) return; this.#set(t.left != null ? { ...t, until: Date.now() + t.left * 1000, left: undefined } : { ...t, left: this.left(Date.now()) }); }
  /** Stops without losing anything that was held */
  async stop() { const t = this.turn, s = this.session; if (t?.phase == 'hold' && s) await this.#save(s, t, t.total - this.left(Date.now())); this.#set(); }
  async #save(s: StretchSession, t: Turn, time: number) { if (time < 5) return; const it = s.items[t.i]!; await store.put('holds', { id: newId(), sessionId: s.id, stretchId: it.stretchId, side: t.side, n: t.n, time: Math.round(time), at: Date.now() }); }
  /** Skip: what was held so far still counts. A quick double tap must not skip two, or the hold that just started. */
  async skip() { const t = this.turn, s = this.session; if (!t || !s || this.#busy || Math.abs(Date.now() - this.#at) < 400) return; const time = t.phase == 'hold' ? t.total - this.left(Date.now()) : 0; this.#busy = true; try { this.#set({ ...t, left: 0 }); await this.#save(s, t, time); await this.#next(s, t); } finally { this.#busy = false; } }
  async #next(s: StretchSession, t: Turn) {
    let p = after(store.data, s, t);
    // Something of this stretch was skipped, so do not come back to it by itself
    if (p?.i != t.i && placeIn(store.data, s, t.i)) { s = { ...s, skipped: [...new Set([...s.skipped ?? [], s.items[t.i]!.stretchId])] }; await store.put('sessions', s); p = after(store.data, s, t); }
    if (p && (p.i == t.i || store.settings.autoNext)) return this.#ready(s, p, p.i == t.i && p.n == t.n, p.i == t.i ? undefined : t.i); this.#set(); go('stretching', true);
  }
  #busy = false;
  /** 3, 2, 1 before every change. Each second is only said once. */
  #said = '';
  #count(t: Turn, now: number) { const sec = Math.ceil((t.until - now) / 1000), key = `${t.until}/${sec}`; if (sec < 1 || sec > 3 || t.total < 5 || this.#said == key) return; this.#said = key; if (store.settings.sound) signal('tick'); }
  /** Called a few times a second while the timer is open */
  async tick(now = Date.now()) {
    const t = this.turn, s = this.session; if (!t || !s || t.left != null || this.#busy) return; if (now < t.until) return this.#count(t, now);
    if (t.phase == 'ready') return this.#hold(s, t);
    this.#busy = true; try { if (store.settings.sound && now - t.until < 5000) { const next = after(store.data, s, t); signal(next?.i == t.i && next.n == t.n ? 'side' : 'end', [200, 100, 200]); } await this.#save(s, t, t.total); await this.#next(s, t); } finally { this.#busy = false; }
  }
  /** One without any holds leaves nothing behind. Forgotten for hours? Then it ended with its last hold. */
  async finish(s: StretchSession) { if (this.turn?.sessionId == s.id) await this.stop(); const h = holdsOf(store.data, s.id); if (!h.length) { await store.remove({ sessions: [s.id] }); return false; } const last = Math.max(...h.map((x) => x.at)); await store.put('sessions', { ...s, ...store.data.sessions.find((x) => x.id == s.id), end: Date.now() - last > 2 * 36e5 ? last : Date.now() }); return true; }
}
export const timer = new StretchTimer();
