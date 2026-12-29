/** The rules for stretching. Minutes are worked out from every time you held a stretch. */
import { MUSCLES } from './body';
import { addDays, monday, ymd } from './dates';
import type { Data, Hold, Muscle, Routine, RoutineItem, Settings, Side, Stretch, StretchMuscle, StretchSession } from './types';
export const EXTRA: StretchMuscle[] = ['hip flexors', 'outer thigh', 'feet'], ALL: StretchMuscle[] = [...MUSCLES, ...EXTRA];
/** The figure has no hip flexors, outer thighs or feet, so these only show in lists */
export const onFigure = (m: StretchMuscle): m is Muscle => !EXTRA.includes(m);
export const nameOf = (m: StretchMuscle) => m[0]!.toUpperCase() + m.slice(1);
/** pose | name | muscles | 2 when it has a left and a right side | how to do it */
const LIST = `firelog|Fire log|glutes|2|Sit with one shin on top of the other, both knees bent to 90 degrees. Lean forward with a straight back. You feel it in the glute of the top leg.
hamstring|Seated forward bend, one leg|hamstrings|2|One leg straight, the other foot against your thigh. Reach for the foot with a straight back.
hamstrings|Seated forward bend, both legs|hamstrings|1|Both legs straight and together. Fold from the hips, and reach for your feet.
toes|Toe stretch|feet|1|Kneel with your toes tucked under, and sit back on your heels. Lean forward to make it easier.
butterfly|Butterfly|adductors|1|Soles of the feet together. Let your knees sink towards the floor, and sit up straight.
pancake|Pancake|adductors,hamstrings|1|Legs straight and wide apart. Walk your hands forward, with your knees and toes pointing up.
hip|Kneeling hip flexor|hip flexors,quads|2|One knee on the floor. Tighten the glute and push your hips forward, with your back straight.
calf|Standing calf at the wall|calves|2|Back leg straight, with the heel on the floor. Lean towards the wall.
itband|Outer thigh, legs crossed|outer thigh,glutes|2|Sit facing forward, with one straight leg pointing across to the other side. Rest the other leg on top, bent as in fire log but looser. Bend forward, not along the leg, and hold the foot of the bottom leg with one hand. You feel it along the outside of that leg.
quad|Standing quad|quads|2|Hold one foot behind you with the knees together. Push your hips forward a little.
couch|Couch stretch|quads,hip flexors|2|Back knee against a wall or couch with the shin up along it. Raise your chest.
figure4|Lying figure four|glutes|2|Lie on your back with one ankle over the other knee. Pull the leg below towards you.
pigeon|Pigeon|glutes|2|Front leg bent in front of you, back leg straight behind. Lower your hips.
fold|Standing forward fold|hamstrings|1|Straight legs. Fold from the hips, and let your head hang.
strap|Lying hamstring|hamstrings|2|Lie on your back with one leg up. Hold behind the thigh, or use a towel round the foot.
lunge|Side lunge|adductors|2|Sit down to one side, with the other leg straight.
soleus|Bent-knee calf at the wall|calves|2|As the calf stretch, but with the back knee bent. You feel it lower down.
dog|Downward dog|calves,hamstrings|1|Hands and feet on the floor, hips high. Press your heels down.
shins|Kneeling shin|shins,quads|1|Sit on your heels, with the tops of your feet on the floor. Lean back carefully.
childs|Child’s pose|back,lower back|1|Sit back on your heels and reach forward along the floor.
puppy|Puppy pose|back,shoulders|1|Hips above your knees. Slide your hands forward, and sink your chest.
knees|Knees to chest|lower back,glutes|1|Lie on your back, and hug both knees.
cobra|Cobra|abs|1|Lie on your stomach, and lift your chest with your hands under your shoulders.
side|Standing side bend|obliques,back|2|One arm over your head. Bend to the other side.
chest|Chest in a doorway|chest,shoulders|2|Forearm against the frame, elbow at shoulder height. Turn away from it.
behind|Hands behind your back|chest,shoulders|1|Lock your hands behind you, and lift them with straight arms.
across|Arm across the chest|shoulders|2|Pull one arm across your chest with the other.
triceps|Overhead triceps|triceps|2|One hand down behind your neck. Pull the elbow gently with the other hand.
neck|Neck, to the side|traps|2|Tilt your head to one side. Let the other shoulder hang.
forearm|Forearm|forearms|2|Arm straight in front of you. Pull the fingers back towards you.`;
export const STRETCHES: Stretch[] = LIST.split('\n').map((l) => { const [id, name, main, sides, how] = l.split('|') as [string, string, string, string, string]; return { id, name, main: main.split(',') as StretchMuscle[], pose: id, sides: sides == '2', how }; });
/** A routine to start with */
export const READY_MADE: Omit<Routine, 'id' | 'order'> = { name: 'Legs and hips', items: ['firelog', 'hamstring', 'hamstrings', 'toes', 'butterfly', 'pancake', 'hip', 'calf', 'itband'].map((stretchId) => ({ stretchId, hold: 60, sets: 1 })) };
export const allStretches = (d: Data): Stretch[] => [...d.stretches, ...STRETCHES.filter((s) => !d.stretches.some((x) => x.id == s.id))];
export const stretchOf = (d: Data, id: string): Stretch => d.stretches.find((s) => s.id == id) ?? STRETCHES.find((s) => s.id == id) ?? { id, name: 'Removed stretch', main: [], pose: 'childs', sides: false };

export const sidesOf = (s: Stretch): Side[] => s.sides ? ['L', 'R'] : ['B'];
export const holdsOf = (d: Data, sessionId: string, stretchId?: string) => d.holds.filter((h) => h.sessionId == sessionId && (!stretchId || h.stretchId == stretchId));
export interface Place { i: number; n: number; side: Side }
/** The first set and side of a stretch that has not been held yet */
export function placeIn(d: Data, s: StretchSession, i: number): Place | undefined { const it = s.items[i]; if (!it) return; const held = holdsOf(d, s.id, it.stretchId); for (let n = 0; n < it.sets; n++) for (const side of sidesOf(stretchOf(d, it.stretchId))) if (!held.some((h) => h.n == n && h.side == side)) return { i, n, side }; return; }
/** What comes after this place: the other side, the next set, or the next stretch that is not done */
export function after(d: Data, s: StretchSession, p: Place): Place | undefined {
  const it = s.items[p.i]; if (!it) return; if (p.side == 'L') return { ...p, side: 'R' }; if (p.n + 1 < it.sets) return { i: p.i, n: p.n + 1, side: sidesOf(stretchOf(d, it.stretchId))[0]! };
  for (let k = 1; k < s.items.length; k++) { const x = placeIn(d, s, (p.i + k) % s.items.length); if (x && !s.skipped?.includes(s.items[x.i]!.stretchId)) return x; } return;
}
/** How long a routine takes, with the time to get ready */
export const length = (d: Data, items: RoutineItem[], ready: number) => items.reduce((t, i) => t + i.sets * sidesOf(stretchOf(d, i.stretchId)).length * (i.hold + ready), 0);
/** The whole time, and how much of it is stretching. The rest is getting ready and changing side. */
export const about = (d: Data, items: RoutineItem[], ready: number) => { const m = (r: number) => Math.max(1, Math.round(length(d, items, r) / 60)), all = m(ready), held = m(0); return all == held ? `About ${all} min` : `${held} min of stretching, about ${all} with changes`; };
export const howLong = (d: Data, i: RoutineItem) => `${i.sets > 1 ? `${i.sets} × ` : ''}${i.hold} s${stretchOf(d, i.stretchId).sides ? ' each side' : ''}`;

export const activeStretch = (d: Data) => d.sessions.filter((s) => !s.end).sort((a, b) => b.start - a.start)[0];
export const finishedStretches = (d: Data) => d.sessions.filter((s) => s.end).sort((a, b) => b.start - a.start);
/** Seconds for each muscle. Counted for one side: a minute on each leg is one minute, because each leg only got one. */
export function perMuscle(d: Data, holds: Hold[]): Map<StretchMuscle, number> { const m = new Map<StretchMuscle, number>(), def = new Map<string, Stretch>(); for (const h of holds) { const s = def.get(h.stretchId) ?? stretchOf(d, h.stretchId); def.set(h.stretchId, s); for (const x of s.main) m.set(x, (m.get(x) ?? 0) + h.time / (h.side == 'B' ? 1 : 2)); } return m; }
export const between = (d: Data, from: string, to: string) => d.holds.filter((h) => { const x = ymd(h.at); return x >= from && x <= to; });
/** The muscles you stretch, with seconds this week. The ones from the last four weeks stay on the list at 0. */
export function thisWeek(d: Data, today: string): [StretchMuscle, number][] { const now = perMuscle(d, between(d, monday(today), today)), before = perMuscle(d, between(d, addDays(monday(today), -28), today)); return [...before.keys()].map((m): [StretchMuscle, number] => [m, now.get(m) ?? 0]).sort((a, b) => b[1] - a[1] || ALL.indexOf(a[0]) - ALL.indexOf(b[0])); }
export const minutes = (s: number) => { const m = Math.round(s / 30) / 2; return `${m} min`; };
/** Time really spent, both sides */
export const spent = (holds: Hold[]) => holds.reduce((t, h) => t + h.time, 0);
/** 0: below the goal, 1: reached, 2: double, 3: triple or more. Rounded as the minutes are written, so the two always agree. */
/** Every muscle there is a stretch for, also the ones with nothing yet */
export const UPPER: StretchMuscle[] = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms', 'traps', 'abs', 'obliques', 'lower back'];
export function everyMuscle(d: Data, today: string): [StretchMuscle, number][] { const now = perMuscle(d, between(d, monday(today), today)), all = new Set(allStretches(d).flatMap((s) => s.main)); return ALL.filter((m) => all.has(m) || now.has(m)).map((m): [StretchMuscle, number] => [m, now.get(m) ?? 0]).sort((a, b) => b[1] - a[1]); }
export const level = (seconds: number, goal: number) => Math.min(3, Math.floor(Math.round(seconds / 30) / 2 / goal));
export const LEVELS = ['Below the goal', 'Goal', 'Double', 'Triple or more'];
/** The figure, coloured by the level of each muscle this week */
export const stretchColors = (d: Data, s: Settings, today: string): Partial<Record<Muscle, string>> => Object.fromEntries([...perMuscle(d, between(d, monday(today), today))].filter(([m, v]) => onFigure(m) && v > 0).map(([m, v]) => [m, `var(--s${level(v, s.stretchGoal)})`]));
export const lastStretched = (d: Data, m: StretchMuscle) => { const l = d.holds.filter((h) => stretchOf(d, h.stretchId).main.includes(m)).map((h) => h.at); return l.length ? Math.max(...l) : undefined; };
