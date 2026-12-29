import { addDays, fromYmd } from '../src/lib/dates';
import { DEFAULTS } from '../src/lib/defaults';
import { emptyData, type Data, type RepPlan, type Settings, type Unit } from '../src/lib/types';
export const TODAY = '2026-12-22', at = (date: string, h = 17) => fromYmd(date).getTime() + h * 36e5, NOW = at(TODAY, 19), ago = (n: number) => addDays(TODAY, -n);
export const settings = (o: Partial<Settings> = {}): Settings => ({ ...DEFAULTS, lifts: [], followWeight: true, ...o });
let n = 0;
/** Adds a workout. sets: reps and weight for each set of one exercise */
export function did(d: Data, date: string, exerciseId: string, sets: [number, number][], o: { goal?: number[]; unit?: Unit; machineId?: string; trainingId?: string; open?: boolean } = {}) { const id = `w${++n}`; d.workouts.push({ id, name: 'Test', trainingId: o.trainingId, start: at(date), end: o.open ? undefined : at(date, 18), items: [{ exerciseId, goal: o.goal ?? sets.map((s) => s[0]), machineId: o.machineId }] }); d.sets = [...d.sets, ...sets.map(([reps, weight], i) => ({ id: `${id}s${i}`, workoutId: id, exerciseId, machineId: o.machineId, n: i, reps, weight, unit: o.unit ?? 'kg' as Unit, at: at(date) + i * 1000 }))]; return d.workouts.at(-1)!; }
export const data = (o: Partial<Data> = {}): Data => ({ ...emptyData(), ...o });
export const plan = (o: Partial<RepPlan> = {}): RepPlan => ({ on: true, exerciseIds: ['barbell-row'], steps: [[12, 10, 8], [10, 8, 6], [8, 6, 4]], every: 6, count: 'training', auto: false, wait: true, step: 0, since: 0, ...o });
