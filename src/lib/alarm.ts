/** Sounds, and a screen that stays on. An iPhone only allows sound after a tap, so one player is made ready at the first tap and kept. */
let ctx: AudioContext | undefined;
export function readySound() { try { ctx ??= new AudioContext(); if (ctx.state != 'running') void ctx.resume(); } catch { /* no sound here */ } }
/** Plays short tones after each other. Vibrates too, where the phone can. */
export function beep(tones: number[], buzz: number[] = []) { if (buzz.length) navigator.vibrate?.(buzz); readySound(); const a = ctx; if (!a) return; tones.forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(), at = a.currentTime + .02 + i * .28; o.frequency.value = f; g.gain.setValueAtTime(.25, at); g.gain.exponentialRampToValueAtTime(.001, at + .22); o.connect(g).connect(a.destination); o.start(at); o.stop(at + .24); }); }
/** Keeps the screen on until the returned function is called */
export function stayOn(): () => void { let lock: WakeLockSentinel | undefined, off = false; const hold = async () => { if (document.hidden || off) return; try { lock = await navigator.wakeLock?.request('screen'); if (off) void lock?.release(); } catch { /* not allowed on low battery */ } }; void hold(); document.addEventListener('visibilitychange', hold); return () => { off = true; document.removeEventListener('visibilitychange', hold); void lock?.release(); }; }
