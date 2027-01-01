<script lang="ts">
  /** One block of the front page. The same blocks are used on the phone and the PC. */
  import Bars from '../ui/Bars.svelte';
  import Figure from '../ui/Figure.svelte';
  import Key from '../ui/Key.svelte';
  import Line from '../ui/Line.svelte';
  import Shoe from '../ui/Shoe.svelte';
  import Used from '../ui/Used.svelte';
  import What from '../ui/What.svelte';
  import { muscleName, MUSCLES, onFront } from '../lib/body';
  import { addDays, ago, daysAgo, daysBetween, hms, long, monday, short, ymd } from '../lib/dates';
  import { best, exercise, fmtSet, history, lastTrained, muscleColors } from '../lib/lifting';
  import { go } from '../lib/router.svelte';
  import { defaultShoe, distShort, pb, shoeKm } from '../lib/running';
  import { average, kmPerWeek, liftName, liftValue, setsPerMuscle, thenAndNow, weightAt } from '../lib/stats';
  import { between, minutes, spent, stretchColors, thisWeek } from '../lib/stretching';
  import GoalBars from '../ui/GoalBars.svelte';
  import StretchKey from '../ui/StretchKey.svelte';
  import { store } from '../lib/store.svelte';
  import { dayOf, weekOf } from '../lib/week';
  import type { Block, LiftShow, Muscle } from '../lib/types';
  let { b, half = false }: { b: Block; half?: boolean } = $props();
  const d = $derived(store.data), s = $derived(store.settings), today = $derived(store.today), wide = $derived(store.wide);
  let flip = $state(false), mode = $state<'last' | 'week' | 'stretch'>('last');
  const trained = $derived(lastTrained(d)), waiting = $derived(MUSCLES.map((m) => ({ m, x: trained[m] })).filter((x) => x.x).map((x) => ({ m: x.m, n: daysAgo(x.x!.at, store.now), what: x.x!.what, at: x.x!.at })).sort((p, q) => q.n - p.n));
  const colors = $derived.by((): Partial<Record<Muscle, string>> => { if (mode == 'last') return muscleColors(d, store.now); if (mode == 'stretch') return stretchColors(d, s, today); const l = setsPerMuscle(d, monday(today), today), top = l[0]?.[1] ?? 1; return Object.fromEntries(l.map(([m, n]) => [m, `color-mix(in srgb, var(--acc) ${Math.round(30 + 70 * n / top)}%, var(--muscle))`])); });
  const week = $derived(weekOf(d, today, today, s)), planned = $derived(week.reduce((n, x) => n + x.lines.filter((l) => l.part == 'lift' && l.plan).length, 0)), lifted = $derived(week.reduce((n, x) => n + x.lines.filter((l) => l.part == 'lift' && l.href).length, 0)), ran = $derived(d.runs.filter((r) => ymd(r.start) >= monday(today) && ymd(r.start) <= today).reduce((n, r) => n + r.dist, 0)), pink = $derived(s.stretch && d.holds.length > 0), held = $derived(spent(between(d, monday(today), today)));
  const tap = (m: Muscle) => go(`${mode == 'stretch' ? 'smuscle' : 'muscle'}/${m}`);
  const open = (l: LiftShow) => `#/progress/${l.exerciseId}${l.machineId ? `?m=${l.machineId}` : ''}`;
  const own = $derived(d.numbers.find((n) => n.id == b.ref)), entries = $derived(d.entries.filter((e) => e.numberId == b.ref).sort((x, y) => x.at - y.at)), since = $derived(entries[0]);
  const waist = $derived(b.kind == 'own' ? entries.at(-1)?.value : undefined), pulse = $derived(d.days.filter((x) => x.restHr).sort((x, y) => x.id < y.id ? -1 : 1)), rest = $derived(average(pulse.map((x) => ({ date: x.id, value: x.restHr! })), pulse.at(-1)?.id ?? today)), shoe = $derived(d.shoes.find((x) => x.id == b.ref) ?? defaultShoe(d)), km = $derived(kmPerWeek(d, 8, today)), ex = $derived(b.ref ? exercise(d, b.ref) : undefined), exPts = $derived(b.kind == 'exercise' && ex ? history(d, ex.id, { plain: true }).slice(0, 12).map((p) => ({ x: p.workout.start, v: Math.max(...p.sets.map((q) => q.weight || q.reps)) })) : []), exBest = $derived(ex && best(d, ex)), then = $derived(b.kind == 'then' ? thenAndNow(d, s, addDays(today, -91), today).slice(0, 6) : []), day = $derived(dayOf(d, today, today, s));
</script>

{#snippet lifts(list: LiftShow[], right = false)}<div class="stack" style="gap:15px;align-content:center;{right ? 'text-align:right' : ''}">{#each list as l}{const v = $derived(liftValue(d, l))}<a class="stat" href={open(l)}><span>{liftName(d, l)}</span><b style="font-size:22px">{v?.value ?? '–'}</b>{#if v?.text}<span>{v.text}</span>{/if}</a>{/each}</div>{/snippet}
{#snippet times(right = false)}<div class="stack" style="gap:15px;align-content:center;{right ? 'text-align:right' : ''}">{#each s.dists as m}{const p = $derived(pb(d.runs, m))}<a class="stat" href={p ? `#/r/${p.run.id}/only` : '#/records?run'}><span>{distShort(m)}</span><b style="font-size:22px">{p ? hms(p.time) : '–'}</b></a>{/each}</div>{/snippet}
{#snippet tile(t: string, v: string, sub: string, href: string)}<a class="card tile" {href}><span class="soft sm">{t}</span><br><b class="num">{v}</b>{#if sub}<br><span class="soft sm">{sub}</span>{/if}</a>{/snippet}

{#if b.kind == 'figure'}
  {const L = $derived(s.use != 'run' && !wide && s.phone.some((x) => x.kind == 'lifts' && x.on))}{const R = $derived(s.use != 'lift' && !wide && s.phone.some((x) => x.kind == 'dists' && x.on))}
  {#if wide}<div class="card" style="padding-bottom:20px"><div class="row sb"><span class="row" style="gap:18px"><b>{s.height} cm</b>{#if s.followWeight && weightAt(d, today)}<a href="#/weight" style="padding:6px 0"><b>{weightAt(d, today)!.toFixed(1)} kg</b></a>{/if}</span><div class="seg" style="width:{pink ? 360 : 290}px"><button class={[mode == 'last' && 'on']} onclick={() => { mode = 'last'; }}>Last trained</button><button class={[mode == 'week' && 'on']} onclick={() => { mode = 'week'; }}>This week</button>{#if pink}<button class={[mode == 'stretch' && 'pk']} onclick={() => { mode = 'stretch'; }}>Stretched</button>{/if}</div></div><div style="margin:16px 0"><Figure h={590} which="both" {colors} onmuscle={tap} /></div>{#if mode == 'last'}<Key />{:else if mode == 'stretch'}<StretchKey goal={s.stretchGoal} />{:else}<p class="soft sm c">The stronger the orange, the more sets this week</p>{/if}</div>
  {:else}
    {#if pink}<div class="seg"><button class={[mode != 'stretch' && 'on']} aria-pressed={mode != 'stretch'} onclick={() => { mode = 'last'; }}>Trained</button><button class={[mode == 'stretch' && 'pk']} aria-pressed={mode == 'stretch'} onclick={() => { mode = 'stretch'; }}>Stretched</button></div>{/if}
    {const side = $derived(L || R)}
    <div style="display:grid;grid-template-columns:{side ? '84px minmax(0,1fr) 84px' : '1fr'};align-items:center">
      {#if side}{#if L}{@render lifts(s.lifts.slice(0, 5))}{:else}<i></i>{/if}{/if}
      <div style="margin:0 {side ? -22 : 0}px"><Figure h={(side ? 440 : 400) - (pink ? 40 : 0)} which={flip ? 'back' : 'front'} colors={mode == 'stretch' ? colors : undefined} onmuscle={tap} /></div>
      {#if side}{#if R}{@render times(true)}{:else}<i></i>{/if}{/if}
    </div>
    <button class="sm soft c" style="min-height:32px" onclick={() => { flip = !flip; }}>Tap a muscle · <u>turn around ↻</u></button>{#if mode == 'stretch'}<StretchKey goal={s.stretchGoal} />{:else}<Key />{/if}
    {#if flip && mode != 'stretch' && waiting.length}<div class="stack">{#each waiting.filter((x) => !onFront(x.m)).slice(0, 4) as x}<a class="card row" href="#/muscle/{x.m}"><span class="grow"><b>{muscleName(x.m)}</b><br><span class="soft sm">{long(ymd(x.at))}, {x.what}</span></span><span>{ago(x.n)}</span></a>{/each}</div>{/if}
  {/if}
{:else if b.kind == 'lifts'}{#if wide || !s.phone.some((x) => x.kind == 'figure' && x.on)}<div class="card"><h2>Lifting</h2>{#each s.lifts as l}{const v = $derived(liftValue(d, l))}<a class="li" href={open(l)}><span class="grow">{liftName(d, l)}</span><b style="font-size:20px;white-space:nowrap">{v?.value ?? '–'}</b><span class="soft sm" style="width:58px">{v?.text ?? ''}</span></a>{/each}</div>{/if}
{:else if b.kind == 'dists'}{#if wide || !s.phone.some((x) => x.kind == 'figure' && x.on)}<div class="card"><h2>Running</h2>{#each s.dists as m}{const p = $derived(pb(d.runs, m))}<a class="li" href={p ? `#/r/${p.run.id}/only` : '#/records?run'}><span class="grow">{distShort(m)}</span><b style="font-size:20px">{p ? hms(p.time) : '–'}</b></a>{/each}</div>{/if}
{:else if b.kind == 'longest'}<div class="card"><b>Longest ago</b>{#each waiting.slice(0, 4) as x}<a class="li" href="#/muscle/{x.m}"><i class="dotk" style="background:var(--d{x.n < 3 ? 1 : x.n < 7 ? 2 : x.n < 14 ? 3 : 4})"></i><span class="grow">{muscleName(x.m)}</span><span class="soft">{ago(x.n)}</span></a>{:else}<p class="soft sm">Shown when you have trained</p>{/each}</div>
{:else if b.kind == 'weight'}{#if s.followWeight}{#if wide}<a class="card" href="#/weight"><b>Weight, kg</b><Line label="Weight" points={d.weights.map((w) => ({ x: w.at, v: w.value }))} goal={s.weightGoal} h={200} format={(n) => n.toFixed(1)} /></a>{:else}{@render tile('Weight', weightAt(d, today) ? `${weightAt(d, today)!.toFixed(1)} kg` : '–', '7-day average', '#/weight')}{/if}{/if}
{:else if b.kind == 'week'}<a class={['row sb', half && 'card']} href="#/week" style={half ? '' : 'padding:0 2px'}>{#if s.use != 'run'}<span class="stat"><b>{lifted}{planned ? ` of ${planned}` : ''}</b><span>{lifted == 1 || planned ? 'workout' : 'workouts'}{planned && planned != 1 ? 's' : ''}{pink && held ? '' : ' this week'}</span></span>{/if}{#if s.use != 'lift'}<span class="stat"><b>{(ran / 1000).toFixed(1)}<small> km</small></b><span>{pink && held ? 'running' : 'this week'}</span></span>{/if}{#if pink && held}<span class="stat"><b>{Math.round(held / 60)}<small> min</small></b><span>stretching</span></span>{/if}<span class="soft">›</span></a>
{:else if b.kind == 'myweek'}<a class="card" href="#/week"><span class="row sb"><b>Today</b><span class="soft sm">My week ›</span></span><span class="stack" style="margin-top:8px;gap:5px"><What d={day} /></span></a>
{:else if b.kind == 'stretch'}{#if s.stretch}<div class="card"><div class="row sb" style="margin-bottom:8px"><b>Stretching this week</b><a class="link sm" href="#/stretch">Goal {s.stretchGoal} min ›</a></div>{#if pink}<GoalBars rows={thisWeek(d, today)} goal={s.stretchGoal} />{:else}<p class="soft sm">Shown when you have stretched</p>{/if}</div>{/if}
{:else if b.kind == 'km'}<div class="card"><div class="row sb"><b>Kilometres per week</b><span class="soft sm">{Math.round(d.runs.filter((r) => new Date(r.start).getFullYear() == new Date(store.now).getFullYear()).reduce((n, r) => n + r.dist, 0) / 1000)} this year</span></div><Bars label="Kilometres per week" values={km.map((k) => k.v)} labels={km.map((k) => k.label)} titles={km.map((k) => `Week ${k.label}`)} faded={7} h={wide ? 200 : 130} /></div>
{:else if b.kind == 'exercise' && ex}<a class="card" href="#/progress/{ex.id}"><span class="row sb"><b>{ex.name}</b>{#if exBest}<b>{fmtSet(exBest.set, ex)}</b>{/if}</span><Line label={ex.name} points={exPts} h={120} /></a>
{:else if b.kind == 'muscle' && b.ref}{const x = $derived(waiting.find((y) => y.m == b.ref))}{@render tile(muscleName(b.ref as Muscle), x ? x.n == 0 ? 'Today' : x.n == 1 ? '1 day' : `${x.n} days` : '–', x?.what ?? 'Not trained yet', `#/muscle/${b.ref}`)}
{:else if b.kind == 'pulse'}{@render tile('Resting pulse', rest ? String(Math.round(rest)) : '–', pulse.length > 30 ? `${pulse[0]!.restHr} in ${long(pulse[0]!.id).split(' ')[1]}` : '', '#/run')}
{:else if b.kind == 'shoes'}<a class="card tile" href="#/shoes">{#if shoe}<Shoe color={shoe.color} worn={shoeKm(d, shoe) / shoe.limit} w={104} /><span class="row sb" style="margin-top:6px"><b>{Math.round(shoeKm(d, shoe))} km</b><span class="soft sm">of {shoe.limit}</span></span><Used s={shoe} />{:else}<span class="soft sm">Shoes</span><br><b>+ Add a pair</b>{/if}</a>
{:else if b.kind == 'race'}{#if s.race}{const n = $derived(daysBetween(today, s.race.date))}{@render tile(s.race.name || 'Next race', short(s.race.date), n > 0 ? `${n} days left` : n == 0 ? 'Today' : 'It is over', '#/front/add')}{/if}
{:else if b.kind == 'then'}<a class="card" href="#/then"><h2 style="margin-bottom:8px">Then and now</h2>{#if then.length}<table><tbody><tr><th></th><th>{short(addDays(today, -91))}</th><th>Today</th><th>Change</th></tr>{#each then as r}<tr><td>{r.name}</td><td class="soft nb">{r.a}</td><td class="nb"><b>{r.b}</b></td><td class={['nb', r.good ? 'good' : 'soft']}><b>{r.change}</b></td></tr>{/each}</tbody></table>{:else}<p class="soft sm">Fills up as you train</p>{/if}</a>
{:else if b.kind == 'own' && own}{@render tile(own.name, waist != null ? `${waist} ${own.unit}` : '–', since && entries.length > 1 ? `${since.value} on ${short(since.date)}` : '', `#/number/${own.id}`)}
{/if}
