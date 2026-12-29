/**
 * The connector: fetches your own runs from Garmin and hands them to the app.
 *
 * It keeps two secrets, which you paste in Cloudflare:
 *   GARMIN_KEY  the key you made at Garmin. It never leaves this program, except to Garmin.
 *   APP_CODE    the code the app shows. Only an app with this code gets an answer.
 *
 * It saves nothing, reads nothing it does not need, and can only ask Garmin for data, never change it.
 */
const GARMIN = 'https://personal.connectapi.garmin.com';
const DATE = /^\d{4}-\d{2}-\d{2}$/;

let token = { key: '', value: '', until: 0 };
let asking; // one request for a token at a time

const HEADERS = {
  'access-control-allow-origin': '*', // the app may be opened from any address: the code is what protects
  'access-control-allow-headers': 'authorization, content-type',
  'access-control-allow-methods': 'GET, PUT, DELETE, OPTIONS',
  'access-control-expose-headers': 'x-why',
  'access-control-max-age': '86400',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
};
const json = (body, status = 200, why = '') => new Response(JSON.stringify(body), { status, headers: { ...HEADERS, 'content-type': 'application/json', ...(why ? { 'x-why': why } : {}) } });
const tidy = (s) => (s ?? '').trim();

/** Compares two texts without telling how much of them was right */
async function same(a, b) {
  const enc = new TextEncoder(), [x, y] = await Promise.all([a, b].map(async (t) => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(t)))));
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

/** Garmin's key is changed into a pass that works for up to a day. */
async function newToken(key, ask) {
  const r = await ask(`${GARMIN}/personalapitoken-service/personal-api/personal-api-key/token`, { method: 'POST', headers: { accept: '*/*', authorization: `ApiKey ${key}` } });
  if (!r.ok) throw Object.assign(new Error('Garmin does not accept the key'), { status: r.status });
  const value = (await r.text()).trim().replace(/^"|"$/g, '');
  let until = Date.now() + 3600e3;
  try { const exp = JSON.parse(atob(value.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp; if (exp) until = exp * 1000; } catch { /* no end in it: ask again after an hour */ }
  token = { key, value, until: until - 60e3 };
  return value;
}
async function pass(key, ask, fresh = false) {
  if (!fresh && token.key === key && token.until > Date.now()) return token.value;
  asking ??= newToken(key, ask).finally(() => { asking = undefined; });
  return asking;
}

/** Only these questions can be asked. Everything else is refused here. */
function question(path, q) {
  const from = q.get('from') ?? '', to = q.get('to') ?? '', days = DATE.test(from) && DATE.test(to);
  if (path === '/activities') { const start = Number(q.get('start') ?? 0), limit = Number(q.get('limit') ?? 20); return Number.isInteger(start) && start >= 0 && Number.isInteger(limit) && limit > 0 && limit <= 100 ? `/activitylist-service/activities/search/activities?start=${start}&limit=${limit}` : undefined; }
  if (path.startsWith('/file/')) { const id = path.slice(6); return /^\d{1,20}$/.test(id) ? `/download-service/files/activity/${id}` : undefined; }
  if (path === '/pulse' && days) return `/usersummary-service/v2/dailysummaries?startDate=${from}&endDate=${to}`;
  if (path === '/vo2' && days) return `/metrics-service/metrics/maxmet/daily/${from}/${to}`;
  if (path === '/weight' && days) return `/weight-service/weight/range/${from}/${to}?includeAll=true`;
  return undefined;
}

export async function handle(request, env, ask = fetch) {
  const url = new URL(request.url), path = url.pathname;
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: HEADERS });

  // A calendar can only open an address, so this one has its own long secret in it. Off unless storage is added.
  if (request.method === 'GET' && env.CALENDAR && /^\/calendar\/[0-9a-f-]{36}\.ics$/.test(path)) {
    const ics = await env.CALENDAR.get(path);
    return ics ? new Response(ics, { headers: { ...HEADERS, 'content-type': 'text/calendar; charset=utf-8' } }) : json({ error: 'Not found' }, 404);
  }

  const key = tidy(env.GARMIN_KEY), code = tidy(env.APP_CODE).toUpperCase(), given = tidy((request.headers.get('authorization') ?? '').replace(/^Bearer /i, '')).toUpperCase();
  if (code.length < 16) return json({ error: 'APP_CODE is missing in this connector' }, 401, 'code');
  if (!(await same(given, code))) return json({ error: 'Wrong app code' }, 401, 'code');
  if (path === '/ping' && request.method === 'GET') return json({ connector: 1, calendar: !!env.CALENDAR });

  if (path === '/calendar' && env.CALENDAR && (request.method === 'PUT' || request.method === 'DELETE')) {
    let place = await env.CALENDAR.get('place');
    if (request.method === 'DELETE') { if (place) await env.CALENDAR.delete(place); await env.CALENDAR.delete('place'); return json({ ok: true }); }
    const ics = await request.text();
    if (ics.length > 500_000 || !ics.startsWith('BEGIN:VCALENDAR')) return json({ error: 'Not a calendar' }, 400);
    if (!place) { place = `/calendar/${crypto.randomUUID()}.ics`; await env.CALENDAR.put('place', place); }
    await env.CALENDAR.put(place, ics);
    return json({ path: place });
  }

  if (request.method !== 'GET') return json({ error: 'Only GET' }, 405, 'request');
  const to = question(path, url.searchParams);
  if (!to) return json({ error: 'Unknown question' }, 404, 'request');
  if (!key) return json({ error: 'GARMIN_KEY is missing in this connector' }, 502, 'key');
  try {
    const get = async (fresh) => ask(GARMIN + to, { headers: { accept: '*/*', authorization: `Bearer ${await pass(key, ask, fresh)}` } });
    let r = await get(false);
    if (r.status === 401) { await r.body?.cancel(); r = await get(true); } // the pass was withdrawn: get a new one, once
    if (!r.ok) { await r.body?.cancel(); return json({ error: `Garmin answered ${r.status}` }, r.status, 'garmin'); }
    return new Response(r.body, { status: 200, headers: { ...HEADERS, 'content-type': r.headers.get('content-type') ?? 'application/octet-stream' } });
  } catch (e) {
    if (e?.status === 429) return json({ error: 'Garmin asks for a break' }, 429, 'garmin');
    if (e?.status && e.status < 500) return json({ error: e.message }, 502, 'key');
    return json({ error: 'Garmin cannot be reached' }, 502, 'garmin');
  }
}

export default { fetch: (request, env) => handle(request, env) };
