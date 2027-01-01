/** Sounds, and a screen that stays on. An iPhone only allows sound after a tap, so one player is made ready at the first tap and kept. */
let ctx: AudioContext | undefined;
export function readySound() { try { ctx ??= new AudioContext(); if (ctx.state != 'running') void ctx.resume(); } catch { /* no sound here */ } }
/** Plays short tones after each other. Vibrates too, where the phone can. */
export function beep(tones: number[], buzz: number[] = []) { if (buzz.length) navigator.vibrate?.(buzz); readySound(); const a = ctx; if (!a) return; tones.forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(), at = a.currentTime + .02 + i * .28; o.frequency.value = f; g.gain.setValueAtTime(.25, at); g.gain.exponentialRampToValueAtTime(.001, at + .22); o.connect(g).connect(a.destination); o.start(at); o.stop(at + .24); }); }
/** One tone: hertz, when it starts and how long it lasts in seconds */
export type Note = [f: number, at: number, len: number];
/** Loud signals for when the phone lies on the floor. Each is different, so you know what to do without looking. */
export const SIGNAL = {
  /** Rising: start to hold */
  start: [[660, 0, .16], [880, .17, .16], [1320, .34, .42]],
  /** One long and low: the stretch is done */
  end: [[392, 0, 1.1]],
  /** High and low in turn: the other side */
  side: [[1047, 0, .13], [698, .15, .13], [1047, .3, .13], [698, .45, .2]],
  /** 3, 2, 1 */
  tick: [[1000, 0, .07]],
} satisfies Record<string, Note[]>;
let loud: AudioNode | undefined;
/** Full volume, evened out so it does not crackle. A triangle and a square together are heard better on a small speaker than the soft tone of beep. */
export function signal(name: keyof typeof SIGNAL, buzz: number[] = []) {
  if (buzz.length) navigator.vibrate?.(buzz); readySound(); const a = ctx; if (!a) return;
  if (!loud) { const c = a.createDynamicsCompressor(); c.connect(a.destination); loud = c; }
  for (const [f, from, len] of SIGNAL[name]) for (const [type, vol] of [['triangle', .7], ['square', .25]] as const) { const o = a.createOscillator(), g = a.createGain(), at = a.currentTime + .02 + from; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.001, at); g.gain.linearRampToValueAtTime(vol, at + .01); g.gain.setValueAtTime(vol, at + len * .7); g.gain.linearRampToValueAtTime(.001, at + len); o.connect(g).connect(loud); o.start(at); o.stop(at + len + .02); }
}
/** Keeps the screen on until the returned function is called */
export function stayOn(): () => void { let lock: WakeLockSentinel | undefined, off = false; const hold = async () => { if (document.hidden || off) return; try { lock = await navigator.wakeLock?.request('screen'); if (off) void lock?.release(); } catch { /* not allowed on low battery */ } }; void hold(); document.addEventListener('visibilitychange', hold); return () => { off = true; document.removeEventListener('visibilitychange', hold); void lock?.release(); }; }
