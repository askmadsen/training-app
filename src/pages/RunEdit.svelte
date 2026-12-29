<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Pills from '../ui/Pills.svelte';
  import Stepper from '../ui/Stepper.svelte';
  import Switch from '../ui/Switch.svelte';
  import { clock, dayLong, ymd } from '../lib/dates';
  import { go, router } from '../lib/router.svelte';
  import { km, sessions, type Part } from '../lib/running';
  import { store } from '../lib/store.svelte';
  import { RUN_KINDS } from '../lib/week';
  import type { PartKind, Run } from '../lib/types';
  let { id }: { id: string } = $props(); const d = $derived(store.data), all = $derived(sessions(d.runs, store.settings.gap)), at = $derived(all.findIndex((x) => x.runs.some((r) => r.id == id))), s = $derived(all[at]), prev = $derived(s && all[at + 1] && ymd(all[at + 1]!.start) == ymd(s.start) ? all[at + 1] : undefined), KINDS: [PartKind, string][] = [['warm', 'Warm-up'], ['rep', 'Interval'], ['rest', 'Slow part'], ['cool', 'Cool-down'], ['run', 'Run']];
  const one = $derived(s?.runs.length == 1 ? s.runs[0] : undefined), laps = $derived(one && one.laps.length > 1 && !s!.parts.length ? one.laps : []), save = (f: (r: Run) => Run) => store.put('runs', s!.runs.map(f));
  /** Correcting one part keeps all the others as they are shown now */
  function part(p: Part, kind: PartKind) { const now = new Map(s!.parts.map((x) => [x.key, x.key == p.key ? kind : x.kind])); void save((r) => ({ ...r, part: now.get(r.id) ?? r.part, laps: r.laps.map((l, i) => ({ ...l, kind: now.get(`${r.id}.${i}`) ?? l.kind })) })); }
  const asLaps = () => save((r) => ({ ...r, laps: r.laps.map((l, i) => ({ ...l, kind: i == 0 ? 'warm' as const : i == r.laps.length - 1 ? 'cool' as const : 'rep' as const })) })), kinds = $derived([...new Set([...RUN_KINDS.filter((k) => k != 'Race'), 'Tempo run', 'Trail', ...(s && !['Race'].includes(s.kind) ? [s.kind] : [])])]);
  async function remove() { const n = s!.runs.length; await store.remove({ runs: s!.runs.map((r) => r.id) }, n > 1 ? `${n} activities removed` : 'Run removed'); go('run', true); }
</script>
{#snippet right()}<button class="btn p s" onclick={() => router.back(`r/${id}`)}>Done</button>{/snippet}
{#if !s}<Page title="Not here any more" back="run"><p></p></Page>{:else}
<Page title="Change this run" back="r/{id}" {right}>
  <b>{dayLong(ymd(s.start))}</b>
  <Switch on={s.race} label="This was a race" text="Marked in every list, and in your records" onchange={(v) => save((r) => ({ ...r, race: v }))} />
  <div><span class="lab">What kind of run?</span><Pills label="Kind of run" options={kinds.map((k): [string, string] => [k, k])} value={s.kind} onchange={(kind) => save((r) => ({ ...r, kind }))} /></div>
  {#if s.parts.length}<h2>What belongs together</h2><div class="card" style="padding:2px 16px">{#each s.parts as p}<div class="li"><span class="grow"><b>{km(p.dist, 2)} km</b><br><span class="soft sm">{clock(p.run.start + p.from * 1000)}</span></span><label class="pill"><select aria-label="What was this part?" value={p.kind} onchange={(e) => part(p, e.currentTarget.value as PartKind)}>{#each KINDS as [k, t]}<option value={k}>{t}</option>{/each}</select></label></div>{/each}</div>
    {#if one}<button class="btn s" onclick={() => save((r) => ({ ...r, laps: r.laps.map((l) => ({ ...l, kind: 'run' as const })) }))}>It was just one run</button>{/if}{/if}
  {#if laps.length}<div class="card"><b>{laps.length} laps from the watch</b><p class="soft sm" style="margin-bottom:9px">They look like one steady run. Were they a warm-up, intervals and a cool-down?</p><button class="btn s" onclick={asLaps}>Show them as parts</button></div>{/if}
  {#if s.runs.length > 1}<button class="btn s" onclick={() => save((r) => ({ ...r, alone: true, joinPrev: false }))}>Split into {s.runs.length} single runs</button>{/if}
  {#if prev}<button class="btn s" onclick={async () => { await store.put('runs', [...prev!.runs.slice(1), ...s!.runs].map((r) => ({ ...r, alone: false, joinPrev: true }))); go(`r/${prev!.id}`, true); }}>Put together with {prev.kind.toLowerCase()} at {clock(prev.start)}</button>{/if}
  <h2 style="margin-top:8px">For new runs</h2><div class="card"><Stepper label="One session if there is less than" size={40} step={5} min={5} max={600} unit="minutes between them" value={store.settings.gap} onchange={(v) => store.set('gap', v)} /></div>
  <p class="soft sm">Two runs far apart on the same day, such as morning and evening, stay two runs.</p>
  <button class="btn s" onclick={remove}>Remove from the app</button><p class="soft sm">It stays in Garmin, and is not fetched again.</p>
</Page>{/if}
