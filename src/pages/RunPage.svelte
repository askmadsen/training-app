<script lang="ts">
  /** Every kind of run: an overview, then its parts, then the same details. Tap a part to see only that. */
  import Page from '../ui/Page.svelte';
  import Shoe from '../ui/Shoe.svelte';
  import Bars from '../ui/Bars.svelte';
  import RunLook from './RunLook.svelte';
  import { dayShort, hms, long, ymd } from '../lib/dates';
  import { go } from '../lib/router.svelte';
  import { distName, KIND, km, overview, pace, pauseOf, pb, scheme, sessions, shoeKm, type Group, type Part } from '../lib/running';
  import { store } from '../lib/store.svelte';
  import type { Run } from '../lib/types';
  let { id, what, k }: { id: string; what?: string; k?: number } = $props();
  const d = $derived(store.data), all = $derived(sessions(d.runs, store.settings.gap)), s = $derived(all.find((x) => x.runs.some((r) => r.id == id))), groups = $derived(s ? overview(s) : []), sch = $derived(s && scheme(s)), pause = $derived(s && pauseOf(s)), before = $derived(sch ? all.find((x) => x.start < s!.start && scheme(x) == sch) : undefined);
  const g = $derived(what == 'g' ? groups[k ?? 0] : undefined), p = $derived(what == 'p' ? s?.parts[k ?? 0] : undefined), reps = $derived(s?.parts.filter((x) => x.kind == 'rep') ?? []), avg = (l: Part[]) => l.reduce((n, x) => n + x.time, 0) / l.length;
  let typing = $state(false), text = $state('');
  const index = (x: Part) => s!.parts.indexOf(x), name = (x: Group) => x.kind == 'rep' ? sch ?? 'Intervals' : KIND[x.kind], single = (r: Run) => ({ run: r, from: 0, to: r.elapsed + 1, time: r.time, dist: r.dist, hr: r.hr });
  const secs = (v: number) => v < 100 ? `${v} seconds` : `${hms(v)} minutes`;
  function savePause() { const t = text.trim(); typing = false; if (!s) return; const [a, b] = t.split(/[:.]/).map(Number), v = !t ? undefined : b != null ? a! * 60 + b : a; if (v !== undefined && (!Number.isFinite(v) || v < 0 || v > 7200)) return; void store.put('runs', { ...s.runs[0]!, pause: v }); }
  const pairs = $derived.by(() => { const m = new Map<string, number>(); for (const r of s?.runs ?? []) for (const x of r.shoes ?? []) m.set(x.shoeId, (m.get(x.shoeId) ?? 0) + x.dist); return [...m].map(([i, n]) => ({ shoe: d.shoes.find((x) => x.id == i), n })).filter((x) => x.shoe && x.n > 0); }), title = $derived(s ? s.kind : ''), race = $derived(!!s?.race), alone = $derived(what == 'only' && s && s.runs.length > 1 ? s.runs.find((r) => r.id == id) : undefined), best = $derived(store.settings.dists.map((m) => ({ m, p: pb(d.runs, m) })).filter((x) => x.p && (alone ? x.p.run.id == alone.id : s?.runs.some((r) => r.id == x.p!.run.id))).map((x) => `${distName(x.m)} in ${hms(x.p!.time)}`)), raced = $derived(s?.runs.filter((r) => r.race).reduce((n, r) => n + r.time, 0) ?? 0);
</script>
{#snippet row(x: Group, i: number)}<button class="card row" onclick={() => x.parts.length == 1 ? go(`r/${id}/p/${index(x.parts[0]!)}`) : go(`r/${id}/g/${i}`)}><span class="grow"><b>{name(x)}</b><br><span class="soft sm">{x.kind == 'rep' && x.parts.length > 1 ? `${hms(avg(x.parts))} on average, ` : ''}{pace(x.time, x.dist)} per km</span></span><b>{km(x.dist)} km</b><span class="soft">›</span></button>{/snippet}
{#snippet pauseRow()}{#if typing}<form class="card row" onsubmit={(e) => { e.preventDefault(); savePause(); }}><label class="fld grow"><!-- svelte-ignore a11y_autofocus --><input autofocus inputmode="text" aria-label="Pause between" placeholder="90, or 1:30" bind:value={text}></label><button class="btn p s">Save</button></form>{:else}<button class="row sb sm soft" style="padding:2px 16px;min-height:36px;width:100%" onclick={() => { typing = true; text = pause ? hms(pause.seconds) : ''; }}><span>{pause ? `${secs(pause.seconds)} between them` : 'Pause between them'}</span><span class="acc"><b>{pause ? 'Change' : '+ Add'}</b></span></button>{/if}{/snippet}
{#if !s}<Page title="Not here any more" back="run"><p>This run was removed.</p></Page>
{:else if p}
  {const same = $derived(p.kind == 'rep' ? reps : [p])}{const at = $derived(same.indexOf(p))}
  <Page title={p.kind == 'rep' ? `${at + 1} of ${reps.length}` : KIND[p.kind]} back="r/{id}">{#snippet right()}<span class="soft">{dayShort(ymd(s!.start))}</span>{/snippet}
    {#if same.length > 1}<div class="row"><button class="btn s grow" disabled={at < 1} onclick={() => go(`r/${id}/p/${index(same[at - 1]!)}`, true)}>‹ Before</button><button class="btn s grow" disabled={at > same.length - 2} onclick={() => go(`r/${id}/p/${index(same[at + 1]!)}`, true)}>Next ›</button></div>{/if}
    {#key p.key}<RunLook parts={[p]} whole={s.runs} />{/key}
  </Page>
{:else if alone}
  <!-- From a record: only the run that is the record, not the warm-up and cool-down around it -->
  <Page title={alone.race ? 'Race' : `${km(alone.dist)} km`} back="run">{#snippet right()}<span class="soft">{dayShort(ymd(alone.start))} {new Date(alone.start).getFullYear()}</span>{/snippet}
    {#if best.length}<p class="acc" style="margin:-4px 0 0"><b>Your record: {best.join(', ')}</b></p>{/if}
    {#key alone.id}<RunLook parts={[single(alone)]} whole={[alone]} climb={alone.climb} />{/key}
    <button class="card row" onclick={() => go(`r/${id}`)}><span class="grow"><b>Everything from this session</b><br><span class="soft sm">{s.runs.length} runs together, {km(s.dist)} km</span></span><span class="soft">›</span></button>
  </Page>
{:else if g}
  <Page title={name(g)} back="r/{id}">{#snippet right()}<span class="soft">{dayShort(ymd(s!.start))}</span>{/snippet}
    <RunLook parts={g.parts} whole={s.runs}>{#snippet middle()}
      {#if g.parts.length > 1}<div class="card"><b>Seconds in each</b><Bars all label="Seconds in each" values={g.parts.map((x) => Math.round(x.time))} labels={g.parts.map((_, i) => i + 1)} h={140} onpick={(i) => go(`r/${id}/p/${index(g.parts[i]!)}`)} /></div>{#if g.kind == 'rep'}{@render pauseRow()}{/if}
        <div class="card" style="padding:4px 16px">{#each g.parts as x, i}<button class="li" onclick={() => go(`r/${id}/p/${index(x)}`)}><span class="soft" style="width:22px">{i + 1}</span><span class="grow"><b style="font-size:19px">{hms(x.time)}</b> <span class="soft sm">{Math.round(x.dist)} m</span></span><span>{pace(x.time, x.dist)}</span>{#if x.hr}<span class="soft sm" style="width:70px;white-space:nowrap;text-align:right">pulse {Math.round(x.hr)}</span>{/if}<span class="soft">›</span></button>{/each}</div>{/if}
    {/snippet}</RunLook>
  </Page>
{:else}
  <Page title={title} back="run">{#snippet right()}{#if race && title != 'Race'}<span class="tag race">Race</span>{/if}<button class="btn s" onclick={() => go(`r/${id}/edit`)}>Change</button>{/snippet}
    <p class="soft sm" style="margin-top:-8px">{dayShort(ymd(s.start))} {new Date(s.start).getFullYear()}, {new Date(s.start).toTimeString().slice(0, 5)}{s.runs.length == 1 && s.runs[0]!.name ? ` · ${s.runs[0]!.name}` : ''}</p>
    {#if race}<div class="card hot row"><b class="grow">🏁 Race</b><b class="num" style="font-size:24px">{hms(raced)}</b></div>{/if}
    {#if best.length}<p class="acc" style="margin:-4px 0 0"><b>Your record: {best.join(', ')}</b></p>{/if}
    <RunLook parts={s.runs.map(single)} whole={s.runs} climb={s.climb}>{#snippet middle()}
      {#if groups.length}<h2>What you did</h2>{#each groups as x, i}{@render row(x, i)}{#if x.kind == 'rep' && x.parts.length > 1}{@render pauseRow()}{/if}{/each}{#if s!.runs.length > 1}<p class="soft sm">{s!.runs.length} activities from Garmin, shown as one.</p>{/if}{/if}
      {#if before}<a class="card row sb" href="#/r/{before.id}"><span><b>Last time, {long(ymd(before.start))}</b><br><span class="soft sm">{sch}, on average</span></span><b>{hms(avg(before.parts.filter((x) => x.kind == 'rep')))}</b></a>{/if}
      <button class="card row" onclick={() => go(`r/${id}/shoes`)}>{#if pairs.length}{#each pairs as x}<Shoe color={x.shoe!.color} worn={shoeKm(d, x.shoe!) / x.shoe!.limit} w={pairs.length > 1 ? 50 : 74} />{/each}<span class="grow"><b>{pairs.map((x) => x.shoe!.name).join(' + ')}</b><br><span class="soft sm">{pairs.map((x) => `${km(x.n)} km`).join(' + ')}</span></span>{:else}<b class="grow">No shoes chosen</b>{/if}<span class="soft">Change ›</span></button>
    {/snippet}</RunLook>
  </Page>
{/if}
