/** Small date helpers. A day is written YYYY-MM-DD in local time, so nothing moves around midnight. */
export const DAY = 86_400_000;
const two = (n: number) => String(n).padStart(2, '0');
export const ymd = (t: number | Date) => { const d = new Date(t); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
export const fromYmd = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y!, m! - 1, d!); };
export const addDays = (s: string, n: number) => { const d = fromYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
/** Whole calendar days from a to b, also across summer time. */
export const daysBetween = (a: string, b: string) => Math.round((fromYmd(b).getTime() - fromYmd(a).getTime()) / DAY);
export const daysAgo = (t: number, now: number) => daysBetween(ymd(t), ymd(now));
/** Monday = 0 */
export const weekday = (s: string) => (fromYmd(s).getDay() + 6) % 7;
export const monday = (s: string) => addDays(s, -weekday(s));
export const isoWeek = (s: string) => { const d = fromYmd(addDays(monday(s), 3)), first = new Date(d.getFullYear(), 0, 1); return Math.floor(Math.round((d.getTime() - first.getTime()) / DAY) / 7) + 1; };
export const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const short = (s: string) => { const d = fromYmd(s); return `${d.getDate()} ${MON[d.getMonth()]}`; };
export const long = (s: string) => { const d = fromYmd(s); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };
export const dayShort = (s: string) => `${WD[weekday(s)]} ${short(s)}`;
export const dayLong = (s: string) => `${WEEKDAYS[weekday(s)]} ${long(s)}`;
export const ago = (n: number) => n <= 0 ? 'today' : n == 1 ? 'yesterday' : `${n} days ago`;
export const clock = (t: number) => { const d = new Date(t); return `${two(d.getHours())}:${two(d.getMinutes())}`; };
/** 65 → 1:05, 3700 → 1:01:40 */
export const hms = (s: number) => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`; };
