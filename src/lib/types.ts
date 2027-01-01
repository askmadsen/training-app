/** Everything the app saves. Every row has an id and a time of change, so two devices can be joined. */
export interface Row { id: string; updatedAt?: number; deleted?: 1 }

export type Muscle = 'chest' | 'shoulders' | 'triceps' | 'biceps' | 'forearms' | 'traps' | 'back' | 'lower back' | 'abs' | 'obliques' | 'quads' | 'adductors' | 'shins' | 'calves' | 'hamstrings' | 'glutes';
export type Equip = 'barbell' | 'dumbbell' | 'machine' | 'cable' | 'body' | 'other';
/** free: kilos or pounds. stack: the number on the machine. plates: kilos put on a machine. body: reps, plus extra weight or help. time: seconds. */
export type Count = 'free' | 'stack' | 'plates' | 'body' | 'time';
export type Unit = 'kg' | 'lb' | 'block' | 'letter';
export type Raise = 'all' | 'last';
export interface MoreRule { on: boolean; workouts: number; days: number; raise: Raise }

export interface Exercise extends Row { name: string; main: Muscle[]; help: Muscle[]; equip: Equip; count: Count; own?: boolean; gymId?: string; note?: string; rest?: number; unit?: 'kg' | 'lb'; step?: number; less?: boolean; more?: Partial<MoreRule>; mergedInto?: string }
export interface Gym extends Row { name: string }
export interface Machine extends Row { exerciseId: string; gymId: string; label: string; unit: Unit; from: number; to: number; step: number; kilos?: Record<string, number> }

/** also: other trainings that count together with this one */
export interface RepPlan { on: boolean; exerciseIds: string[]; steps: number[][]; every: number; count: 'training' | 'all'; also?: string[]; auto: boolean; wait: boolean; step: number; since: number }
/** machineId: the machine you chose for it. In another gym, the one there is used. group: exercises with the same one are a superset */
export interface TrainingItem { exerciseId: string; goal: number[]; machineId?: string; group?: string }
/** free: no fixed exercises or reps. What you do in a workout stays in the training. */
export interface Training extends Row { free?: boolean; name: string; color: string; items: TrainingItem[]; rest?: number; plan?: RepPlan; order: number }

export interface WorkoutItem { exerciseId: string; goal: number[]; machineId?: string; skipped?: boolean; planned?: number[]; raised?: boolean; justStepped?: boolean; group?: string }
/** later: written down afterwards, so it was finished from the start */
export interface Workout extends Row { later?: boolean; trainingId?: string; name: string; gymId?: string; start: number; end?: number; note?: string; items: WorkoutItem[] }
/** Pause reps, slow reps and the like. Never compared with normal sets, because the seconds differ from time to time */
export type Tag = 'pause' | 'slow' | 'other';
/** The rest of a set, after the weight was changed without a rest */
export interface Drop { reps: number; weight: number }
/** weight is as written, in the unit. For letters, 1 is A. For time, reps is seconds. reps and weight are the first part of a drop set. */
export interface SetRow extends Row { drops?: Drop[]; tag?: Tag; note?: string; workoutId: string; exerciseId: string; machineId?: string; n: number; reps: number; weight: number; unit: Unit; at: number }

export interface Entry extends Row { date: string; value: number; at: number; numberId?: string; source?: 'garmin' }
export interface OwnNumber extends Row { name: string; unit: string; goal?: number; inThen: boolean }

export type PartKind = 'warm' | 'rep' | 'rest' | 'cool' | 'run';
export interface Lap { start: number; time: number; dist: number; hr?: number; kind?: PartKind; auto?: boolean }
export type RunKind = 'Easy run' | 'Long run' | 'Intervals' | 'Race' | string;
export interface Run extends Row { name: string; type: string; start: number; time: number; elapsed: number; dist: number; climb?: number; hr?: number; maxHr?: number; cadence?: number; laps: Lap[]; best?: Record<string, number>; track?: boolean; kind?: RunKind; race?: boolean; shoes?: { shoeId: string; dist: number }[]; part?: PartKind; alone?: boolean; joinPrev?: boolean; pause?: number; noFile?: boolean }
/** Points of a run, one array per number. t: seconds from the start, d: metres, alt: metres. */
export interface Track extends Row { t: number[]; d: number[]; lat: (number | null)[]; lon: (number | null)[]; hr: (number | null)[]; alt: (number | null)[]; cad: (number | null)[] }
export interface Shoe extends Row { name: string; color: string; startKm: number; limit: number; isDefault: boolean; for: RunKind[]; retired?: boolean }
export interface Day extends Row { restHr?: number; vo2?: number }

/** Muscles that only stretching uses: the figure does not have them */
export type StretchMuscle = Muscle | 'hip flexors' | 'outer thigh' | 'feet';
/** L and R: one side at a time. B: both at once. */
export type Side = 'L' | 'R' | 'B';
export interface Stretch extends Row { name: string; main: StretchMuscle[]; pose: string; sides: boolean; how?: string; photo?: string; own?: boolean }
export interface RoutineItem { stretchId: string; hold: number; sets: number }
export interface Routine extends Row { name: string; items: RoutineItem[]; order: number }
export interface StretchSession extends Row { routineId?: string; name: string; start: number; end?: number; items: RoutineItem[]; skipped?: string[] }
/** One time a stretch was held. time: the seconds really held. n: which set. */
export interface Hold extends Row { sessionId: string; stretchId: string; side: Side; n: number; time: number; at: number }

export type Part = 'lift' | 'run' | 'stretch';
/** One thing in my week. what: the id of the training or the routine, or the kind of run.
 * Once: date. Repeated: days (Monday is 0) from a day on, every week or every other (anchor: a Monday of a week it is on), until its last day.
 * not: single days it was taken away from. A change starts today: the old row ends yesterday, so weeks that have been stay as they were. */
export interface Plan extends Row { part: Part; what: string; from: string; date?: string; days?: number[]; every?: 1 | 2; anchor?: string; until?: string; not?: string[] }
/** Before plans. Only read to turn them into plans. always: the parts chosen for every day, which also count in the weeks an every-other-week day is off */
export interface WeekDay extends Row { lift?: string; run?: RunKind; stretch?: string; every: 1 | 2; from: string; always?: ('lift' | 'run' | 'stretch')[] }
/** One changed day. set: the parts that differ from the weekly plan, the rest follows it. Without set (older rows) the training and the run are fixed, and so is stretching if there is any */
export interface WeekMove extends Row { lift?: string; run?: RunKind; stretch?: string; set?: ('lift' | 'run' | 'stretch')[] }

export interface LiftShow { exerciseId: string; machineId?: string; show: 'single' | 'best' | 'est'; reps: number }
export type BlockKind = 'figure' | 'lifts' | 'dists' | 'longest' | 'weight' | 'week' | 'myweek' | 'km' | 'exercise' | 'muscle' | 'pulse' | 'shoes' | 'race' | 'then' | 'own' | 'stretch';
export interface Block { kind: BlockKind; ref?: string; on: boolean }
export interface Settings {
  started: boolean; use: 'both' | 'lift' | 'run'; height: number; female: boolean; hair: 'short' | 'long' | 'none'; hairColor: string;
  followWeight: boolean; weightGoal?: number; rest: number; sound: boolean; more: MoreRule; lifts: LiftShow[]; dists: number[]; gymId?: string;
  phone: Block[]; pc: Block[]; race?: { name: string; date: string }; gap: number; maxHr?: number; backupReminder: boolean; lastBackup?: number;
  snooze: Record<string, number>; calLift: string; calRun: string; calStretch: string; stretch: boolean; stretchGoal: number; noBar: StretchMuscle[]; ready: number; autoNext: boolean; useGarmin: { runs: boolean; pulse: boolean; vo2: boolean; weight: boolean };
}
export interface SettingRow extends Row { value: unknown }

export interface Data {
  exercises: Exercise[]; gyms: Gym[]; machines: Machine[]; trainings: Training[]; workouts: Workout[]; sets: SetRow[]; weights: Entry[]; numbers: OwnNumber[]; entries: Entry[];
  runs: Run[]; shoes: Shoe[]; days: Day[]; weekdays: WeekDay[]; moves: WeekMove[]; plans: Plan[]; stretches: Stretch[]; routines: Routine[]; sessions: StretchSession[]; holds: Hold[]; settings: SettingRow[];
}
export type TableName = keyof Data;
export const TABLES: TableName[] = ['exercises', 'gyms', 'machines', 'trainings', 'workouts', 'sets', 'weights', 'numbers', 'entries', 'runs', 'shoes', 'days', 'weekdays', 'moves', 'plans', 'settings', 'stretches', 'routines', 'sessions', 'holds'];
export const emptyData = (): Data => Object.fromEntries(TABLES.map((t) => [t, []])) as unknown as Data;
