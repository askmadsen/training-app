<script lang="ts">
  /** The same details for a whole run, a warm-up, all intervals together, or one of them. */
  import type { Snippet } from 'svelte';
  import Bars from '../ui/Bars.svelte';
  import HBars from '../ui/HBars.svelte';
  import Line from '../ui/Line.svelte';
  import Nums from '../ui/Nums.svelte';
  import RunMap from '../ui/RunMap.svelte';
  import { db } from '../lib/db';
  import { hms } from '../lib/dates';
  import { km, look, maxPulse, pace, ZONES } from '../lib/running';
  import { store } from '../lib/store.svelte';
  import type { Run, Track } from '../lib/types';
  interface P { run: Run; from: number; to: number; time: number; dist: number; hr?: number }
  let { parts, whole, climb, middle }: { parts: P[]; whole: Run[]; climb?: number; middle?: Snippet } = $props();
  let tracks = $state.raw(new Map<string, Track>()); const ids = $derived([...new Set(whole.map((r) => `${r.id}${r.track ? '' : '?'}`))].join()); // a file that arrives while the page is open is shown at once
  $effect(() => { const want = ids.split(',').map((x) => x.replace('?', '')); void db.tracks.bulkGet(want).then((l) => { tracks = new Map(l.filter((t) => !!t).map((t) => [t.id, t])); }); });
  const max = $derived(maxPulse(store.data, store.settings.maxHr)), L = $derived(look(parts, tracks, max)), full = $derived(whole.length == parts.length && parts.every((p) => p.from == 0) ? undefined : look(whole.map((run) => ({ run, from: 0, to: run.elapsed + 1, time: run.time, dist: run.dist })), tracks, max));
  const short = $derived(L.dist < 1500), dist = $derived(short ? String(Math.round(L.dist)) : km(L.dist)), info = $derived([L.hr ? `Pulse ${Math.round(L.hr)}${L.maxHr ? `, highest ${L.maxHr}` : ''}` : '', (climb ?? L.climb) != null ? `${Math.round(climb ?? L.climb!)} m climbed` : '', L.cadence ? `${L.cadence} steps/min` : ''].filter(Boolean));
  const paces = $derived(L.splits.map((s) => s.time / s.d * 1000)), slow = $derived(Math.max(...paces)), unit = $derived(L.splits[0]?.d == 100 ? 100 : 1000), hrs = $derived.by(() => { const a = L.hrLine, n = Math.ceil(a.length / 240); if (n < 2) return a; const out: typeof a = []; for (let i = 0; i < a.length; i += n) { const c = a.slice(i, i + n); out.push({ x: c[0]!.x, v: c.reduce((k, p) => k + p.v, 0) / c.length }); } return out; });
</script>
{#if L.line.length}<RunMap lines={L.line} dim={full?.line ?? []} />{/if}
<Nums items={[[dist, 'distance', short ? 'm' : 'km'], [hms(L.time), 'time'], [pace(L.time, L.dist), 'per km']]} />
{#if info.length}<div class="row sb sm soft wrap" style="gap:2px 14px">{#each info as t}<span>{t}</span>{/each}</div>{/if}
{@render middle?.()}
{#if L.zones}<div class="card"><b>Minutes in each pulse zone</b><div style="margin-top:9px"><HBars rows={ZONES.map((z, i) => { const v = L.zones![i]!; return [z, v, v >= 1 ? String(Math.round(v)) : v > .05 ? `${Math.round(v * 60)} s` : '0'] as [string, number, string]; })} /></div><p class="soft sm" style="margin-top:7px">Worked out from a highest pulse of {max}. <a class="link" href="#/sync">Change ›</a></p></div>{/if}
{#if L.splits.length > 1}<div class="card"><div class="row sb"><b>Pace per km{unit == 100 ? ', every 100 m' : ''}</b><span class="soft sm">fastest {pace(Math.min(...paces), 1000)}</span></div><Bars label="Pace" values={paces.map((p) => Math.max(slow * .12, slow * 1.12 - p))} labels={L.splits.map((s, i) => s.d < unit * .95 ? '' : unit == 100 ? (i + 1) * 100 : i + 1)} titles={L.splits.map((s, i) => `${i + 1}: ${pace(s.time, s.d)}`)} format={(v) => { const i = paces.findIndex((p) => Math.abs(Math.max(slow * .12, slow * 1.12 - p) - v) < 1e-9); return i < 0 ? '' : pace(paces[i]!, 1000); }} h={125} /></div>{/if}
{#if hrs.length > 5}<div class="card"><b>Pulse</b><Line label="Pulse" points={hrs} h={140} color="var(--bad)" format={(v) => String(Math.round(v))} xlabel={hms} /></div>{/if}
{#if whole.some((r) => !r.track && !r.noFile)}<p class="soft sm">Route and pulse are still to be fetched.</p>{/if}
