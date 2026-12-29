/** The figure, small bodies and shoes, drawn as SVG text. Every muscle has data-m, so it can be tapped. */
import type { Muscle } from './types';
type Parts = Partial<Record<Muscle, string>>;
type Colors = Partial<Record<Muscle, string>>;
const DELT = 'M70 43C77 44 81 50 80.5 58 78 59 74 57 71.5 52 70 48 69 45 70 43z', ARM = 'M73 58.5C77 61 80 61 81 61.5 82.5 67 83 73 82.5 78 79 79.5 76.5 78.5 75.5 76 74 70 72.5 64 73 58.500z', FORE = 'M76.5 80.500C79 82 82 82 83.5 80.5 86.5 88 88.5 97 89 107L85 108C81 99 78 90 76.5 80.500z', CALF = 'M57.5 160C60 157 65 157 67 160 68.5 171 66 182 63 191L58.5 191C56 180 56 169 57.5 160z';
const FRONT: Parts = { traps: 'M55 35C59 38 64 39.5 68 41.5 63 42 57 42 52 43.500L52.5 36z', shoulders: DELT, chest: 'M51 46C57 43 65 43.5 69 48 70.5 55 66 62 59 63 55 63 52 61.5 51 59.500z', biceps: ARM, forearms: FORE, abs: 'M51 65h6.500q2 0 2 2v5q0 1.5-1.5 1.500h-7zM51 75h8.500v7q0 1.5-1.5 1.500h-7zM51 85h8.500v7q0 1.5-1.5 1.500h-7zM51 95h8.500C58.5 103 55 111 51 115z', obliques: 'M61.5 66C65 64.5 68 61 70.5 58 71 70 69 82 66.5 91L61.5 98z', quads: 'M61 108C66 103 69 108 70 118 71 132 68 146 65.5 153 61 155.5 58 152 57 147 55.5 136 55 120 61 108z', adductors: 'M51.5 118C54 116.5 57 113.5 58.5 111.5 55 122 54 132 55 142 53 134 52 126 51.5 118z', shins: CALF };
const BACK: Parts = { traps: 'M51 29L54.5 33C58 38 64 40 68.5 42 62 46 56 56 51 72z', shoulders: DELT, back: 'M52.5 73C56 62 61 54 66.5 50 69 52 71 55 71 60 71 70 69 80 66 88 60 86 55 81 52.5 73z', triceps: ARM, forearms: FORE, 'lower back': 'M51 77C54 83 59 88 65 90.500L64 98C59 96.5 54 98 51 101z', glutes: 'M51 104C56 99.5 64 98.5 68 103 72 110 71 120 66 122 60 124 54 123 51 119.500z', hamstrings: 'M52.5 124.500C57 127 64 126.5 69.5 122.5 70 134 68 146 65.5 153 62 156 58 155 56.5 151 54 142 53 133 52.5 124.500z', calves: CALF };
const BODY = 'M50 24H55.500L56 34C60 38 68 39 73 41.5 79 44 82 50 82.5 58L85.5 78C88.5 88 90.5 98 91 108L93 118C93.5 125 89 127 87 121L83 108.500C79.5 98 76.5 88 74.5 80L72 65C72 74 70.5 84 68.5 92 69 100 71.5 108 72 118 72.5 132 70 146 68 156 70 166 69 178 65 192L66 203 71 208.500Q71 211 68 211H57L57 194C54 180 54 168 55.5 158 53.5 146 52 134 51 122L50 119z';

export const MUSCLES: Muscle[] = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms', 'traps', 'abs', 'obliques', 'lower back', 'glutes', 'quads', 'hamstrings', 'adductors', 'calves', 'shins'];
export const onFront = (m: Muscle) => m in FRONT;
export const muscleName = (m: Muscle) => m[0]!.toUpperCase() + m.slice(1);
const entries = (p: Parts) => Object.entries(p) as [Muscle, string][];

export interface Look { colors?: Colors; female?: boolean; hair?: 'short' | 'long' | 'none'; hairColor?: string; shoe?: string; which?: 'front' | 'back' | 'both'; height?: number }
/** Bodies are drawn 178 cm tall. Taller people get longer legs and arms. */
const stretch = (cm = 178) => Math.max(.88, Math.min(1.1, 1 + (cm - 178) / 178 * .8));
export function figure(o: Look = {}): string {
  const { colors = {}, female, hair = 'short', hairColor = '#5a4636', which = 'front', shoe = 'var(--acc)' } = o, tall = stretch(o.height), g = (y: number, m: number, s: number) => Math.exp(-(((y - m) / s) ** 2));
  const [sh, wa, hi, li] = [6, -1, 1, 1.2].map((v, i) => v + (female ? [-4, -3, 4, -.5][i]! : 0)) as [number, number, number, number]; // shoulders, waist, hips, limbs
  const wide = (x: number, y: number) => x + (sh * g(y, 52, y > 52 ? 34 : 14) + wa * g(y, 87, 21) + hi * g(y, 112, 16) + (y > 45 && y < 196 ? li : 0)) * Math.min(1, (x - 50) / 18), down = (y: number) => y <= 24 ? y : 24 + (y - 24) * tall;
  const morph = (d: string) => { // makes every point absolute, then moves it
    const t = d.match(/[a-zA-Z]|-?\d*\.?\d+/g)!; let i = 0, c = '', x = 0, y = 0, sx = 0, sy = 0, out = ''; const put = (px: number, py: number) => `${wide(px, py).toFixed(2)} ${down(py).toFixed(2)} `, num = () => +t[i++]!;
    while (i < t.length) {
      if (/[a-zA-Z]/.test(t[i]!)) c = t[i++]!;
      const rel = c == c.toLowerCase(), C = c.toUpperCase(), X = rel ? x : 0, Y = rel ? y : 0;
      if (C == 'Z') { out += 'Z'; x = sx; y = sy; } else if (C == 'H') { x = num() + X; out += `L${put(x, y)}`; } else if (C == 'V') { y = num() + Y; out += `L${put(x, y)}`; }
      else { out += C; for (let k = { M: 1, L: 1, Q: 2, C: 3 }[C]!; k--;) { const px = num() + X, py = num() + Y; out += put(px, py); if (!k) { x = px; y = py; } } if (C == 'M') { sx = x; sy = y; c = rel ? 'l' : 'L'; } }
    }
    return out;
  };
  const person = (parts: Parts, back: boolean) => {
    const half = `<path d="${morph(BODY)}" fill="var(--body)"/>${entries(parts).map(([m, d]) => `<path data-m="${m}" d="${morph(d)}" fill="${colors[m] ?? 'var(--muscle)'}" ${colors[m] ? '' : 'opacity=".5"'}/>`).join('')}<g transform="translate(0 ${((tall - 1) * 180).toFixed(2)})"><path d="M56 198.500L66 198.500 72 206Q73 209 72 210H56z" fill="${shoe}"/><path d="M55.5 209.500H72.5Q73 213 69 213H57Q55.5 213 55.5 209.500z" fill="var(--ink)" opacity=".85"/></g>`, both = `${half}<g transform="matrix(-1 0 0 1 100 0)">${half}</g>`;
    const face = '<g fill="var(--ink)" opacity=".75"><circle cx="46.7" cy="15" r=".95"/><circle cx="53.3" cy="15" r=".95"/></g><path d="M47.3 20Q50 21.8 52.7 20" fill="none" stroke="var(--ink)" stroke-width=".9" stroke-linecap="round" opacity=".75"/>', long = `<path d="M40.500 14C38 0 62 0 59.500 14 60 24 62 32 61 38Q50 42 39 38C38 32 40 24 40.500 14z" fill="${hairColor}"/>`, skull = '<ellipse cx="50" cy="15" rx="8.5" ry="11" fill="var(--body)"/>';
    const behind = `<path d="M41.3 17C39.5 5 45 2.5 50 2.500S60.5 5 58.7 17C58 22 55 24 50 24S42 22 41.3 17z" fill="${hairColor}"/>`, fringe = `<path d="M41 15C39 4 45 2 50.5 2S61 4 59 15C58.5 11 57 9 55 8 51 9.5 46 9.5 43.5 8.500 42 10 41.5 12 41 15z" fill="${hairColor}"/>`;
    if (back) return both + skull + (hair == 'none' ? '' : hair == 'long' ? long : behind); return (hair == 'long' ? long : '') + both + skull + (hair == 'none' ? '' : fringe) + face;
  };
  const H = 26 + 190 * tall, box = (w: number, inner: string) => `<svg viewBox="-4 0 ${w} ${H.toFixed(1)}" role="img" aria-label="Your figure">${inner}</svg>`;
  return which == 'both' ? box(216, `${person(FRONT, false)}<g transform="translate(108 0)">${person(BACK, true)}</g>`) : box(108, person(which == 'back' ? BACK : FRONT, which == 'back'));
}
/** A small body showing which muscles an exercise uses. use: 0 to 1, where 1 is the full colour */
export function body(use: Partial<Record<Muscle, number>> = {}, which: 'front' | 'back' | 'both' = 'both'): string {
  const side = (parts: Parts) => { const half = `<path d="${BODY}" fill="var(--body)"/>${entries(parts).map(([m, d]) => `<g data-m="${m}"><path d="${d}" fill="var(--muscle)" opacity=".55"/>${use[m] ? `<path d="${d}" fill="var(--acc)" opacity="${use[m]}"/>` : ''}</g>`).join('')}`; return `<ellipse cx="50" cy="15" rx="8.5" ry="11" fill="var(--body)"/>${half}<g transform="matrix(-1 0 0 1 100 0)">${half}</g>`; };
  return which == 'both' ? `<svg viewBox="4 0 192 214" aria-hidden="true">${side(FRONT)}<g transform="translate(100 0)">${side(BACK)}</g></svg>` : `<svg viewBox="4 0 92 214" aria-hidden="true">${side(which == 'back' ? BACK : FRONT)}</svg>`;
}
export const uses = (e: { main: Muscle[]; help: Muscle[] }) => ({ ...Object.fromEntries(e.help.map((m) => [m, .4])), ...Object.fromEntries(e.main.map((m) => [m, 1])) }) as Partial<Record<Muscle, number>>;
/** The muscles of several exercises together, for example a whole training */
export const usesOf = (l: { main: Muscle[]; help: Muscle[] }[]) => { const out: Partial<Record<Muscle, number>> = {}; for (const e of l) for (const [m, v] of Object.entries(uses(e)) as [Muscle, number][]) out[m] = Math.max(out[m] ?? 0, v); return out; };
let n = 0;
/** Running shoe from the side. worn: 0-1, shown as how much of the sole is filled */
export function shoe(color: string, worn: number): string { const id = `sole${n++}`, sole = 'M6 57H141Q147 57 146 63 144 70 134 70H16Q5 70 5 62z'; return `<svg viewBox="0 0 150 74" aria-hidden="true"><path d="M10 56C8 40 9 26 12 14Q14 8 20 11 28 18 40 15L50 10Q54 8 57 12C68 30 84 37 112 41 132 44 142 48 143 56z" fill="${color}"/><path d="M12 14Q14 8 20 11 28 18 40 15L50 10" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" opacity=".5"/><path d="M58 22l-10 8M66 29l-10 9M76 34l-9 10" stroke="var(--card)" stroke-width="3.500" stroke-linecap="round"/><path d="M12 47Q50 52 74 47T124 45" fill="none" stroke="var(--card)" stroke-width="4" opacity=".55"/><clipPath id="${id}"><path d="${sole}"/></clipPath><path d="${sole}" fill="var(--line)"/><rect clip-path="url(#${id})" y="50" height="24" width="${5 + 141 * Math.max(0, Math.min(1, worn))}" fill="var(--ink)" opacity=".8"/></svg>`; }
