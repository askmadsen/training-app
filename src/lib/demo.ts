import { db } from './db';
import { make } from './demo-data';
import { store } from './store.svelte';
import { sync } from './sync.svelte';
import { TABLES, type Row } from './types';
/** Fills the made-up database once a day, so the dates fit. What you change in it stays until then. */
export async function fill() {
  const mark = (await db.local.get('made'))?.value, now = `${store.today}/2`; if (mark != now) { const { data, tracks } = make(store.today); await db.transaction('rw', db.tables, async () => { for (const t of db.tables) await t.clear(); for (const t of TABLES) await db.rows(t).bulkPut((data[t] as Row[]).map((r) => ({ ...r, updatedAt: 1 }))); await db.tracks.bulkPut(tracks); await db.local.put({ id: 'made', value: now }); }); store.gone.clear(); await store.load(); }
  sync.code = 'K7QM-2XRP-9FHD-V4TN-6BWC'; sync.link = { url: 'https://training-connector.example.workers.dev', code: sync.code };
  sync.state = { offset: 0, done: true, skipped: 23, last: store.now - 36e5 };
}
