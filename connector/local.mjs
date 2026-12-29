// Runs the connector on your own PC, to try it without Cloudflare: npm run connector
// It reads the two secrets from connector/.dev.vars, which Git ignores.
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { handle } from './worker.js';

const file = fileURLToPath(new URL('.dev.vars', import.meta.url)), port = 8787;
let text;
try { text = readFileSync(file, 'utf8'); } catch { console.error(`\nMake the file ${file} first, with these two lines:\n\nGARMIN_KEY="the key from Garmin"\nAPP_CODE="the app code from the app: Run → Connect Garmin → step 2"\n`); process.exit(1); }
const env = Object.fromEntries(text.split(/\r?\n/).map((l) => /^\s*([A-Z_]+)\s*=\s*"?(.*?)"?\s*$/.exec(l)).filter(Boolean).map((m) => [m[1], m[2]]));
for (const k of ['GARMIN_KEY', 'APP_CODE']) if (!env[k]) { console.error(`${k} is empty in ${file}`); process.exit(1); }

createServer(async (req, res) => {
  try {
    const r = await handle(new Request(`http://localhost:${port}${req.url}`, { method: req.method, headers: Object.entries(req.headers).filter(([, v]) => typeof v == 'string') }), env);
    // The path says what was asked for, and the status how it went. Never the key, the code or any data.
    if (req.method != 'OPTIONS') console.log(r.status, req.url, r.headers.get('x-why') ?? '');
    res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) { console.error(e.message); res.writeHead(500); res.end(); }
}).listen(port, '127.0.0.1', () => console.log(`\nThe connector runs on this PC. Paste this address in the app:\n\n  http://localhost:${port}\n\nStop it with Ctrl+C.`));
