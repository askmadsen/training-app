import Dexie, { type Table } from 'dexie';
import { TABLES, type Row, type TableName, type Track } from './types';
/** The real data and the made-up data are two different databases, so they can never mix. */
export const demo = typeof location != 'undefined' && new URLSearchParams(location.search).has('demo');
class DB extends Dexie {
  tracks!: Table<Track, string>;
  /** Only for this device: never in a backup. The link to the connector is here. */
  local!: Table<{ id: string; value: unknown }, string>;
  constructor() { super(demo ? 'fitness-demo' : 'fitness'); const all = Object.fromEntries(TABLES.map((t) => [t, 'id'])), { stretches: _a, routines: _b, sessions: _c, holds: _d, plans: _e, ...first } = all, { plans: _f, ...second } = all; this.version(1).stores({ ...first, tracks: 'id', local: 'id' }); this.version(2).stores(second); this.version(3).stores(all); }
  rows(t: TableName) { return this.table<Row, string>(t); }
}
export const db = new DB();
