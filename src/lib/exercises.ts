import type { Count, Equip, Exercise, Muscle } from './types';
/** The list everyone starts with, checked by hand. name | main muscles | helping muscles | equipment (first letter) | how it is counted (left out when it follows from the equipment) */
const LIST = `Bench press|chest|shoulders,triceps|b
Incline barbell press|chest|shoulders,triceps|b
Decline barbell press|chest|triceps|b
Close-grip bench press|triceps|chest,shoulders|b
Dumbbell bench press|chest|shoulders,triceps|d
Incline dumbbell press|chest|shoulders,triceps|d
Decline dumbbell press|chest|triceps|d
Dumbbell fly|chest|shoulders|d
Incline dumbbell fly|chest|shoulders|d
Chest press machine|chest|shoulders,triceps|m
Incline chest press machine|chest|shoulders,triceps|m
Plate-loaded chest press|chest|shoulders,triceps|m|plates
Pec deck|chest|shoulders|m
Cable fly|chest|shoulders|c
Low cable fly|chest|shoulders|c
Smith machine bench press|chest|shoulders,triceps|m|plates
Push-ups|chest|shoulders,triceps|w
Incline push-ups|chest|shoulders,triceps|w
Dips|triceps|chest,shoulders|w
Chest dips|chest|triceps,shoulders|w
Bench dips|triceps|shoulders|w
Assisted dip machine|triceps|chest,shoulders|m|less
Pullover|back|chest,triceps|d
Overhead press|shoulders|triceps|b
Push press|shoulders|triceps,quads|b
Seated barbell press|shoulders|triceps|b
Dumbbell shoulder press|shoulders|triceps|d
Arnold press|shoulders|triceps|d
Shoulder press machine|shoulders|triceps|m
Plate-loaded shoulder press|shoulders|triceps|m|plates
Lateral raise|shoulders||d
Cable lateral raise|shoulders||c
Lateral raise machine|shoulders||m
Front raise|shoulders||d
Rear delt fly|shoulders|traps|d
Rear delt machine|shoulders|traps|m
Face pull|shoulders|traps|c
Upright row|shoulders|traps|b
Landmine press|shoulders|chest,triceps|b
Pike push-ups|shoulders|triceps|w
Handstand push-ups|shoulders|triceps|w
Barbell shrug|traps|forearms|b
Dumbbell shrug|traps|forearms|d
Shrug machine|traps|forearms|m
Triceps pushdown|triceps||c
Rope pushdown|triceps||c
Overhead triceps extension|triceps||d
Cable overhead extension|triceps||c
Skull crusher|triceps||b
Triceps kickback|triceps||d
Triceps machine|triceps||m
Pull-ups|back|biceps,forearms|w
Chin-ups|back,biceps|forearms|w
Neutral-grip pull-ups|back|biceps,forearms|w
Assisted pull-up machine|back|biceps|m|less
Lat pulldown|back|biceps|c
Close-grip pulldown|back|biceps|c
Lat pulldown machine|back|biceps|m
Straight-arm pulldown|back|triceps|c
Barbell row|back|biceps,traps|b
Pendlay row|back|biceps,traps|b
T-bar row|back|biceps,traps|b
Dumbbell row|back|biceps|d
Seated cable row|back|biceps,traps|c
Seated row machine|back|biceps,traps|m
Chest-supported row|back|biceps,traps|m
Chest-supported dumbbell row|back|biceps,traps|d
High row machine|back|biceps|m
Plate-loaded row|back|biceps,traps|m|plates
Inverted row|back|biceps|w
Deadlift|hamstrings,glutes,lower back|back,quads,traps,forearms|b
Sumo deadlift|glutes,adductors,quads|hamstrings,lower back,traps|b
Trap bar deadlift|quads,glutes|hamstrings,lower back,traps|b
Rack pull|lower back,glutes|traps,back,forearms|b
Romanian deadlift|hamstrings,glutes|lower back|b
Dumbbell Romanian deadlift|hamstrings,glutes|lower back|d
Stiff-leg deadlift|hamstrings|glutes,lower back|b
Single-leg deadlift|hamstrings,glutes|lower back|d
Good morning|hamstrings,lower back|glutes|b
Back extension|lower back|glutes,hamstrings|w
Back extension machine|lower back|glutes|m
Reverse hyperextension|glutes,lower back|hamstrings|w
Biceps curl|biceps|forearms|d
Barbell curl|biceps|forearms|b
EZ-bar curl|biceps|forearms|b
Hammer curl|biceps,forearms||d
Incline dumbbell curl|biceps|forearms|d
Concentration curl|biceps||d
Preacher curl|biceps|forearms|b
Preacher curl machine|biceps|forearms|m
Cable curl|biceps|forearms|c
Reverse curl|forearms|biceps|b
Wrist curl|forearms||d
Reverse wrist curl|forearms||d
Farmer's walk|forearms,traps|abs|d
Dead hang|forearms|back|w|time
Hand gripper, left|forearms||o
Hand gripper, right|forearms||o
Squat|quads,glutes|hamstrings,lower back,adductors|b
Front squat|quads|glutes,abs|b
Box squat|quads,glutes|hamstrings|b
Overhead squat|quads|shoulders,glutes|b
Goblet squat|quads|glutes|d
Smith machine squat|quads|glutes|m|plates
Hack squat|quads|glutes|m|plates
Pendulum squat|quads|glutes|m|plates
Belt squat|quads|glutes|m|plates
Bodyweight squat|quads|glutes|w
Pistol squat|quads|glutes|w
Leg press|quads,glutes|hamstrings,adductors|m|plates
Leg press machine|quads,glutes|hamstrings|m
Leg extension|quads||m
Bulgarian split squat|quads,glutes|hamstrings,adductors|d
Split squat|quads|glutes|d
Lunge|quads,glutes|hamstrings|d
Walking lunge|quads,glutes|hamstrings|d
Barbell lunge|quads,glutes|hamstrings|b
Reverse lunge|quads,glutes|hamstrings|d
Step-up|quads,glutes|hamstrings|d
Wall sit|quads|glutes|w|time
Leg curl|hamstrings||m
Lying leg curl|hamstrings||m
Standing leg curl|hamstrings||m
Nordic curl|hamstrings|glutes|w
Glute-ham raise|hamstrings,glutes|lower back|w
Hip thrust|glutes|hamstrings|b
Hip thrust machine|glutes|hamstrings|m|plates
Glute bridge|glutes|hamstrings|w
Glute kickback machine|glutes|hamstrings|m
Cable kickback|glutes|hamstrings|c
Cable pull-through|glutes|hamstrings,lower back|c
Hip abduction machine|glutes||m
Hip adduction machine|adductors||m
Copenhagen plank|adductors|obliques|w|time
Calf raise|calves||m
Seated calf raise|calves||m|plates
Leg press calf raise|calves||m|plates
Dumbbell calf raise|calves||d
Bodyweight calf raise|calves||w
Tibialis raise|shins||w
Plank|abs|obliques|w|time
Side plank|obliques|abs|w|time
Hollow hold|abs||w|time
Crunch|abs||w
Sit-up|abs|obliques|w
Decline sit-up|abs|obliques|w
Cable crunch|abs|obliques|c
Ab machine|abs||m
Hanging leg raise|abs|obliques,forearms|w
Hanging knee raise|abs|obliques|w
Lying leg raise|abs||w
Ab wheel|abs|obliques,back|w
Dead bug|abs|obliques|w
Mountain climbers|abs|quads,shoulders|w|time
Russian twist|obliques|abs|w
Cable woodchop|obliques|abs|c
Pallof press|obliques|abs|c
Rotary torso machine|obliques|abs|m
Side bend|obliques||d
Power clean|glutes,hamstrings,traps|quads,shoulders|b
Clean and jerk|quads,glutes,shoulders|traps,triceps|b
Snatch|glutes,hamstrings,shoulders|traps,quads|b
Thruster|quads,shoulders|glutes,triceps|b
Kettlebell swing|glutes,hamstrings|lower back,shoulders|o|free
Turkish get-up|shoulders,abs|glutes|o|free
Burpees|quads,chest|shoulders,triceps|w`;
const EQUIP: Record<string, Equip> = { b: 'barbell', d: 'dumbbell', m: 'machine', c: 'cable', w: 'body', o: 'other' }, COUNT: Record<Equip, Count> = { barbell: 'free', dumbbell: 'free', machine: 'stack', cable: 'stack', body: 'body', other: 'free' };
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Each hand is its own exercise, because they are rarely equally strong. The next gripper is a big jump, so more weight is not suggested. */
const GRIPPER: Partial<Exercise> = { step: 5, more: { on: false } };
/** Captains of Crush, and the kilos each one is written as here */
export const CRUSH: [string, number][] = [['Guide', 25], ['Sport', 35], ['Trainer', 45], ['0.5', 55], ['1', 65], ['1.5', 75], ['2', 90], ['2.5', 110], ['3', 125], ['3.5', 145], ['4', 165]];
export const isGripper = (e: Pick<Exercise, 'id'>) => e.id.startsWith('hand-gripper-');
/** Other names people search for */
const ALSO: Record<string, string> = { 'hand-gripper-left': 'captains of crush coc grip strength', 'hand-gripper-right': 'captains of crush coc grip strength' };
export const BUILTIN: Exercise[] = LIST.split('\n').map((line) => {
  const [name = '', main = '', help = '', e = 'o', c = ''] = line.split('|'), equip = EQUIP[e]!;
  return { id: slug(name), name, main: main.split(',').filter(Boolean) as Muscle[], help: help.split(',').filter(Boolean) as Muscle[], equip, count: c && c != 'less' ? c as Count : COUNT[equip], ...(c == 'less' ? { less: true } : {}), ...(name.startsWith('Hand gripper') ? GRIPPER : {}) };
});
/** On an assisted machine the weight helps you, so less is better. The name tells, unless the user said something else. A band is written as help on body weight instead. */
export const helps = (name: string, count: Count) => (count == 'stack' || count == 'plates') && /assist|gravitron/i.test(name);
/** Built-in exercises, with what the user changed on top, and own ones after. Joined ones are left out. */
export const allExercises = (own: Exercise[]): Exercise[] => { const m = new Map(BUILTIN.map((e) => [e.id, e])); for (const e of own) { const x = { ...m.get(e.id), ...e }; m.set(e.id, x.less == null && helps(x.name, x.count) ? { ...x, less: true } : x); } return [...m.values()].filter((e) => !e.mergedInto); };

// ---------- Guess muscles and way of counting from a name ----------
const GUESS: [RegExp, Muscle[], Muscle[]][] = [
  [/leg curl|hamstring|nordic/, ['hamstrings'], []], [/leg ext|quad/, ['quads'], []], [/calf|calves/, ['calves'], []], [/tibialis|shin/, ['shins'], []], [/adduct|inner thigh/, ['adductors'], []], [/abduct|outer thigh|kickback.*(glute|leg)|glute|hip thrust|bridge/, ['glutes'], ['hamstrings']],
  [/romanian|rdl|stiff|good morning/, ['hamstrings', 'glutes'], ['lower back']], [/deadlift/, ['hamstrings', 'glutes', 'lower back'], ['back', 'quads', 'traps', 'forearms']], [/back ext|hyperext|lower back/, ['lower back'], ['glutes', 'hamstrings']],
  [/squat|leg press|lunge|step.?up|sled/, ['quads', 'glutes'], ['hamstrings', 'adductors']], [/face pull|rear delt|reverse fly/, ['shoulders'], ['traps']], [/shrug|trap/, ['traps'], ['forearms']], [/upright row/, ['shoulders'], ['traps']],
  [/pull.?over|straight.?arm/, ['back'], ['chest', 'triceps']], [/row/, ['back'], ['biceps']], [/pull.?(up|down)|chin.?up|\blats?\b/, ['back'], ['biceps']], [/wrist|forearm|grip/, ['forearms'], []], [/hammer/, ['biceps', 'forearms'], []], [/curl|biceps/, ['biceps'], ['forearms']],
  [/tricep|push.?down|skull|extension|kickback/, ['triceps'], []], [/dip/, ['triceps'], ['chest', 'shoulders']], [/shoulder|overhead|military|delt|lateral|side raise|front raise|arnold/, ['shoulders'], ['triceps']], [/fly|flye|pec|butterfly/, ['chest'], ['shoulders']], [/bench|chest|push.?up|press/, ['chest'], ['shoulders', 'triceps']],
  [/twist|oblique|side bend|woodchop|rotat|torso/, ['obliques'], ['abs']], [/crunch|sit.?up|\babs?\b|plank|core|leg raise|knee raise|hollow/, ['abs'], ['obliques']],
];
export function guess(name: string): Pick<Exercise, 'main' | 'help' | 'equip' | 'count' | 'less'> {
  const n = name.toLowerCase(), hit = GUESS.find(([r]) => r.test(n));
  const equip: Equip = /barbell|\bbar\b|ez/.test(n) ? 'barbell' : /dumbbell|\bdb\b/.test(n) ? 'dumbbell' : /cable|rope|pushdown|pulldown/.test(n) ? 'cable' : /machine|smith|plate|pec deck|leg press|leg curl|leg ext|hack|sled|lever/.test(n) ? 'machine' : /assist|gravitron/.test(n) && !/\bband/.test(n) ? 'machine' : /push.?up|pull.?up|chin.?up|dip|plank|sit.?up|crunch|hang|bodyweight/.test(n) ? 'body' : /kettlebell/.test(n) ? 'other' : 'machine';
  const count: Count = /plank|hold|wall sit|stretch|hang\b/.test(n) ? 'time' : /plate|smith|hack|sled/.test(n) ? 'plates' : COUNT[equip];
  return { main: hit?.[1] ?? [], help: hit?.[2] ?? [], equip, count, ...(helps(n, count) ? { less: true } : {}) };
}
const SAME: Record<string, string> = { sitting: 'seated', pullup: 'pullups', pushup: 'pushups', db: 'dumbbell', bb: 'barbell', rdl: 'romanian', lats: 'lat', flye: 'fly', legs: 'leg', hamstring: 'leg', military: 'overhead', ohp: 'overhead', bicep: 'biceps', tricep: 'triceps', benchpress: 'bench' };
const words = (s: string) => s.toLowerCase().replace(/(pull|push|chin|sit|step)[- ]ups?/g, '$1ups').replace(/[^a-zæøå0-9 ]/g, ' ').split(/\s+/).filter((w) => w && !['the', 'machine', 'with', 'a'].includes(w)).map((w) => SAME[w] ?? w);
/** 0 to 1: how much two names look alike */
export function alike(a: string, b: string) { const A = new Set(words(a)), B = new Set(words(b)); if (!A.size || !B.size) return 0; let n = 0; for (const w of A) if (B.has(w)) n++; return 2 * n / (A.size + B.size); }
/** An exercise that already exists under nearly the same name. With help and without is never the same. */
export const similar = (name: string, list: Exercise[]) => list.filter((e) => /assist|gravitron/i.test(e.name) == /assist|gravitron/i.test(name)).map((e) => ({ e, s: e.name.toLowerCase() == name.trim().toLowerCase() ? 2 : alike(name, e.name) })).filter((x) => x.s >= .75).sort((a, b) => b.s - a.s)[0]?.e;
export function search(q: string, list: Exercise[]) {
  const w = q.toLowerCase().trim().split(/\s+/).filter(Boolean); if (!w.length) return list;
  const hay = (e: Exercise) => `${e.name} ${e.main.join(' ')} ${e.equip} ${ALSO[e.id] ?? ''}`.toLowerCase().replace(/-/g, ' ');
  return list.filter((e) => w.every((x) => hay(e).includes(x.replace(/-/g, ' ')))).sort((a, b) => +!a.name.toLowerCase().includes(w[0]!) - +!b.name.toLowerCase().includes(w[0]!));
}
