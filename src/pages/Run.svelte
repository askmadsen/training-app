<script lang="ts">
  import Bars from '../ui/Bars.svelte';
  import HBars from '../ui/HBars.svelte';
  import Line from '../ui/Line.svelte';
  import Nums from '../ui/Nums.svelte';
  import Page from '../ui/Page.svelte';
  import RunMap from '../ui/RunMap.svelte';
  import Shoe from '../ui/Shoe.svelte';
  import Used from '../ui/Used.svelte';
  import Stat from '../ui/Stat.svelte';
  import { db } from '../lib/db';
  import { addDays, clock, dayShort, hms, monday, MON, ymd } from '../lib/dates';
  import { useFor } from '../lib/actions';
  import { go } from '../lib/router.svelte';
  import { distShort, km, look, maxPulse, pace, pb, samePulse, sessions, shoeKm, ZONES } from '../lib/running';
  import { average, kmPerWeek, vo2At } from '../lib/stats';
  import { store } from '../lib/store.svelte';
  import { sync } from '../lib/sync.svelte';
  import type { Track } from '../lib/types';
  const d = $derived(store.data), s = $derived(store.settings), today = $derived(store.today), all = $derived(sessions(d.runs, s.gap)), year = $derived(new Date(store.now).getFullYear()), sum = (l: typeof d.runs) => l.reduce((n, r) => n + r.dist, 0), wk = $derived(kmPerWeek(d, store.wide ? 16 : 8, today)), vo2 = $derived(vo2At(d, today)), same = $derived(samePulse(d.runs, 9, store.now)), pulse = $derived(average(d.days.filter((x) => x.restHr).map((x) => ({ date: x.id, value: x.restHr! })), today, 14)), shoes = $derived(d.shoes.filter((x) => !x.retired));
  const when = $derived(sync.busy ? sync.left ? `Fetching, ${sync.left} left` : 'Fetching' : sync.error ? 'Not fetched' : sync.state.last ? `Fetched ${ymd(sync.state.last) == today ? clock(sync.state.last) : dayShort(ymd(sync.state.last))} ↻` : sync.link ? 'Fetch ↻' : ''); let n = $state(6), last = $state.raw<Track>(), zones = $state.raw<number[]>();
  /** Only the PC page shows these, and they need the points of every run */
  $effect(() => { if (!store.wide) return; const first = all[0], l = d.runs.filter((r) => ymd(r.start) > addDays(today, -28)), max = maxPulse(d, s.maxHr); void (async () => { last = first && await db.tracks.get(first.runs.toSorted((a, b) => b.dist - a.dist)[0]!.id); const t = new Map((await db.tracks.bulkGet(l.map((r) => r.id))).filter((x) => !!x).map((x) => [x.id, x])); zones = look(l.map((run) => ({ run, from: 0, to: run.elapsed + 1, time: run.time, dist: run.dist })), t, max).zones; })(); });
  const route = $derived(last ? last.lat.map((x, i) => [last!.lon[i], x]).filter((p): p is [number, number] => p[0] != null && p[1] != null) : []);
</script>
{#snippet right()}{#if when}<button class="soft sm" style="min-height:40px" onclick={() => sync.error || sync.busy ? go('sync') : void sync.run()}>{when}</button>{/if}{/snippet}
{#snippet kms()}<div class="card"><div class="row sb"><b>Kilometres per week</b><span class="soft sm">week {wk.at(-1)!.label} is not over</span></div><Bars label="Kilometres per week" values={wk.map((w) => w.v)} labels={wk.map((w) => w.label)} titles={wk.map((w) => `Week ${w.label}`)} faded={wk.length - 1} h={store.wide ? 225 : 165} /></div>{/snippet}
{#snippet list()}{#each all.slice(0, n) as r (r.id)}<a class="card row" href="#/r/{r.id}"><span class="grow"><b>{r.kind == 'Race' && r.runs[0]!.name ? r.runs[0]!.name : r.kind}</b> {#if r.race}<span class="tag race">Race</span>{/if}<br><span class="soft sm">{dayShort(ymd(r.start))}{new Date(r.start).getFullYear() == year ? '' : ` ${new Date(r.start).getFullYear()}`}</span></span><span><b>{km(r.dist)} km</b> <span class="soft">{pace(r.time, r.dist)}</span></span></a>{/each}{#if all.length > n}<button class="btn s" onclick={() => { n += 30; }}>Show more</button>{/if}{/snippet}
{#if !d.runs.length}
  <Page title="Running"><div style="display:grid;place-items:center;padding:34px 0 10px"><Shoe color="#3f7fe0" w={230} /></div>
    {#if sync.link}<h2 class="c" style="font-size:26px">{sync.busy ? 'Fetching your runs' : sync.error ? 'That did not work' : 'No runs yet'}</h2><p class="soft c">{sync.error?.text ?? (sync.busy ? 'You can use the app meanwhile.' : 'Sync your watch with Garmin Connect, and fetch again.')}</p><button class="btn p" disabled={sync.busy} onclick={() => sync.run()}>Fetch now</button><a class="btn" href="#/sync">Garmin settings</a>
    {:else}<h2 class="c" style="font-size:26px">Connect your Garmin</h2><p class="soft c">Your runs, routes, pulse and records show up here by themselves. You never type in a run.</p><button class="btn p" onclick={() => go('garmin')}>Connect Garmin</button><button class="btn" onclick={() => { void useFor('lift'); go('', true); store.say('Running is hidden. Turn it on under ⚙'); }}>I only lift, hide running</button><p class="soft sm c">Your runs are stored on this device, and nobody else can see them.</p>{/if}
  </Page>
{:else if store.wide}
  <Page title="Running" {right} wide><div class="cols" style="grid-template-columns:minmax(0,1fr) 460px"><div>
    <div class="card row sb wrap"><Stat v={Math.round(sum(d.runs.filter((r) => new Date(r.start).getFullYear() == year)) / 1000)} t="this year" u="km" />{#each s.dists.slice(0, 4) as m}{const p = $derived(pb(d.runs, m))}<Stat v={p ? hms(p.time) : '–'} t={distShort(m)} />{/each}{#if vo2}<Stat v={vo2} t="VO2 max" />{/if}{#if pulse}<Stat v={Math.round(pulse)} t="resting pulse" />{/if}</div>
    {@render kms()}<div class="two" style="gap:16px"><div class="card"><b>Pace at the same pulse</b><p class="soft sm">Per km at about {same.hr} beats. Up is faster</p><Line label="Pace" down points={same.map((x, i) => ({ x: i, v: x.pace }))} format={(v) => pace(v, 1000)} xlabel={(i) => MON[same[i]?.label ?? 0]!} h={190} /></div><div class="card"><b>Minutes in each pulse zone</b><p class="soft sm" style="margin-bottom:14px">Last 4 weeks</p>{#if zones}<HBars rows={ZONES.map((z, i) => [z, Math.round(zones![i]!)])} />{:else}<p class="soft sm">No pulse yet</p>{/if}</div></div></div>
    <div>{#if route.length > 1}<a href="#/r/{all[0]!.id}"><RunMap lines={[route]} h={200} /></a>{/if}{@render list()}<div class="card"><div class="row sb"><h2>Shoes</h2><a class="link" href="#/shoes">All ›</a></div>{#each shoes as x}<a class="li" href="#/shoe/{x.id}"><Shoe color={x.color} worn={shoeKm(d, x) / x.limit} w={92} /><span class="grow"><b>{x.name}</b><br><span class="soft sm">{x.isDefault ? 'Default' : x.for.join(', ')}</span>{#if x.isDefault || x.for.length}<br>{/if}<Used s={x} /></span><b>{Math.round(shoeKm(d, x))} km</b></a>{:else}<p class="soft sm">No shoes yet</p>{/each}</div></div></div></Page>
{:else}
  <Page title="Running" {right}>
    <Nums items={[[Math.round(sum(d.runs.filter((r) => new Date(r.start).getFullYear() == year)) / 1000), 'this year', 'km'], [km(sum(d.runs.filter((r) => ymd(r.start) >= monday(today)))), 'this week', 'km'], ...(vo2 ? [[vo2, 'VO2 max'] as [number, string]] : [])]} />
    {#if sync.error}<a class="card row" href="#/sync"><i class="dotk" style="background:var(--d3)"></i><span class="grow"><b>Runs were not fetched</b><br><span class="soft sm">{sync.error.text}</span></span><span class="soft">›</span></a>{/if}
    {@render kms()}<a class="card row" href="#/shoes">{#if shoes[0]}{const x = $derived(shoes.find((y) => y.isDefault) ?? shoes[0])}<Shoe color={x.color} worn={shoeKm(d, x) / x.limit} w={74} /><span class="grow"><b>{x.name}</b><br><span class="soft sm">{Math.round(shoeKm(d, x))} of {x.limit} km</span><br><Used s={x} /></span>{:else}<b class="grow">Add your shoes</b>{/if}<span class="soft">Shoes ›</span></a>{@render list()}
  </Page>
{/if}
