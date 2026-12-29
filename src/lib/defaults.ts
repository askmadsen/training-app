import type { Block, BlockKind, Settings } from './types';
const on = (k: BlockKind[], off: BlockKind[] = []): Block[] => [...k.map((kind) => ({ kind, on: true })), ...off.map((kind) => ({ kind, on: false }))];
/** A finished front page for each way of using the app, so nobody has to set one up */
export const startPage = (use: Settings['use'], pc = false): Block[] => pc
  ? use == 'run' ? on(['figure', 'dists', 'then', 'km', 'pulse', 'shoes'], ['week']) : use == 'lift' ? on(['figure', 'lifts', 'then', 'weight', 'week'], ['lifts']) : on(['figure', 'lifts', 'dists', 'then', 'weight', 'km'], ['week', 'myweek'])
  : use == 'run' ? on(['figure', 'dists', 'week', 'km', 'pulse', 'shoes'], ['longest', 'weight', 'myweek']) : use == 'lift' ? on(['figure', 'lifts', 'week'], ['longest', 'weight', 'myweek']) : on(['figure', 'lifts', 'dists', 'week'], ['longest', 'weight', 'myweek']);
export const DEFAULTS: Settings = {
  started: false, use: 'both', height: 178, female: false, hair: 'short', hairColor: '#5a4636', followWeight: false, rest: 120, sound: true, more: { on: true, workouts: 3, days: 10, raise: 'all' },
  lifts: [{ exerciseId: 'squat', show: 'single', reps: 8 }, { exerciseId: 'bench-press', show: 'single', reps: 8 }, { exerciseId: 'deadlift', show: 'single', reps: 8 }], dists: [5000, 10000, 21097.5],
  phone: startPage('both'), pc: startPage('both', true), gap: 60, backupReminder: true, snooze: {}, calLift: '17:30', calRun: '07:00', calStretch: '20:00', stretch: true, stretchGoal: 5, ready: 10, autoNext: true, useGarmin: { runs: true, pulse: true, vo2: true, weight: false },
};
