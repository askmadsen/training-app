<script lang="ts">
  import Bars from '../ui/Bars.svelte';
  import Figure from '../ui/Figure.svelte';
  import GoalBars from '../ui/GoalBars.svelte';
  import Page from '../ui/Page.svelte';
  import Pose from '../ui/Pose.svelte';
  import StretchKey from '../ui/StretchKey.svelte';
  import { ago, dayShort, daysAgo, ymd } from '../lib/dates';
  import { once } from '../lib/actions';
  import { go } from '../lib/router.svelte';
  import { newId, store } from '../lib/store.svelte';
  import { timer } from '../lib/stretch-timer.svelte';
  import { about, between, everyMuscle, finishedStretches, holdsOf, minutes, nameOf, READY_MADE, spent, stretchColors, stretchOf, thisWeek, UPPER } from '../lib/stretching';
  import { weeks } from '../lib/stats';
  import type { Routine, StretchMuscle } from '../lib/types';
  const d = $derived(store.data), s = $derived(store.settings), list = $derived(d.routines.toSorted((a, b) => a.order - b.order)), done = $derived(finishedStretches(d)), rows = $derived(thisWeek(d, store.today)), ws = $derived(weeks(8, store.today)), open = $derived(timer.session);
  let choosing = $state(false); const every = $derived(everyMuscle(d, store.today)), names = $derived(every.map(([m]) => m).sort((a, b) => nameOf(a) < nameOf(b) ? -1 : 1));
  const flip = (m: StretchMuscle) => store.set('noBar', s.noBar.includes(m) ? s.noBar.filter((x) => x != m) : [...s.noBar, m]);
  const last = (r: Routine) => { const x = done.find((y) => y.routineId == r.id); return x ? ago(daysAgo(x.start, store.now)) : 'not done yet'; };
  const order = () => Math.max(-1, ...list.map((x) => x.order)) + 1;
  const create = once(async () => { const r: Routine = { id: newId(), name: list.length ? `Routine ${list.length + 1}` : 'My routine', items: [], order: order() }; await store.put('routines', r); go(`routine/${r.id}`); });
  const readyMade = once(() => store.put('routines', { ...READY_MADE, id: newId(), order: order() }));
</script>
{#snippet right()}<button class="btn s" onclick={() => go('stretch-settings')}>Settings</button>{/snippet}
{#snippet routines()}
  {#each list as r (r.id)}<div class="card row"><a class="grow" href="#/routine/{r.id}"><b style="font-size:19px">{r.name}</b><br><span class="soft sm">{r.items.length ? `${about(d, r.items, s.ready)} · ${last(r)}` : 'No stretches yet'}</span><span class="row" style="gap:5px;margin-top:8px">{#each r.items.slice(0, 3) as i}<Pose s={stretchOf(d, i.stretchId)} w={64} tile />{/each}{#if r.items.length > 3}<span class="soft sm">+{r.items.length - 3}</span>{/if}</span></a><button class="btn p s" disabled={!r.items.length} aria-label="Start {r.name}" onclick={() => timer.start(r)}>Start</button></div>{/each}
  {#if !list.length}<div class="y"><b>Make a routine once, then just follow the timer</b><p class="soft sm" style="margin-bottom:10px">Or start with a ready-made one: {READY_MADE.items.length} stretches for legs and hips. {about(d, READY_MADE.items, s.ready)}.</p><div class="row wrap" style="gap:6px;margin-bottom:12px">{#each READY_MADE.items as i}<Pose s={stretchOf(d, i.stretchId)} w={92} tile />{/each}</div><button class="btn p s" onclick={readyMade}>Use the ready-made one</button></div>{/if}
  <div class="row"><button class="btn s grow" onclick={() => go('stretches/one')}>One stretch</button><button class="btn s grow" onclick={create}>+ Routine</button></div>
{/snippet}
{#snippet goals()}{#if rows.length || list.length}<div class="card"><div class="row sb" style="margin-bottom:8px"><b>Stretched this week</b><span class="soft sm">goal {s.stretchGoal} min for each</span></div><Figure h={store.wide ? 420 : 250} which="both" colors={stretchColors(d, s, store.today)} onmuscle={(m) => go(`smuscle/${m}`)} /><div style="margin:10px 0"><StretchKey goal={s.stretchGoal} /></div>{#if !rows.length}<p class="soft sm c">Gets its colours when you have stretched</p>{/if}</div>{/if}{/snippet}
{#snippet each()}{#if rows.length || list.length}<div class="card"><div class="row sb"><b>Minutes for each muscle this week</b><button class={['btn s', choosing && 'p']} aria-expanded={choosing} onclick={() => { choosing = !choosing; }}>{choosing ? 'Done' : 'Choose'}</button></div>
    {#if choosing}<p class="soft sm" style="margin:8px 0">Tap a muscle to show or hide its bar.</p><div class="pills" role="group" aria-label="Muscles in the graph">{#each names as m (m)}{const on = $derived(!s.noBar.includes(m))}<button class={['pill', on && 'on']} aria-pressed={on} onclick={() => flip(m)}>{nameOf(m)}</button>{/each}</div><div class="row" style="margin:10px 0"><button class="btn s grow" onclick={() => store.set('noBar', [])}>Show all</button><button class="btn s grow" onclick={() => store.set('noBar', UPPER)}>Only legs</button><button class="btn s grow" onclick={() => store.set('noBar', names)}>Hide all</button></div>{/if}
    <GoalBars rows={every} goal={s.stretchGoal} /></div>{/if}{/snippet}
{#snippet recent()}{#if done.length}<div class="row sb"><h2>Recent</h2><a class="link sm" href="#/history">See all</a></div>{#each done.slice(0, 4) as x (x.id)}<a class="card row" href="#/stretched/{x.id}"><b class="grow">{x.name}</b><span class="soft">{minutes(spent(holdsOf(d, x.id)))} · {dayShort(ymd(x.start))}</span></a>{/each}{/if}{/snippet}
<Page title="Stretching" {right} wide={store.wide}>
  {#if open}<button class="card on row" onclick={() => go('stretching')}><b class="grow">{open.name} is not finished</b><span class="acc"><b>Continue ›</b></span></button>{/if}
  {#if store.wide}<div class="cols" style="grid-template-columns:440px minmax(0,1fr)"><div>{@render routines()}{@render recent()}</div><div>{@render goals()}{@render each()}{#if done.length}<div class="card"><b>Minutes per week</b><Bars label="Minutes of stretching per week" values={ws.map((w) => Math.round(spent(between(d, w.from, w.to)) / 60))} labels={ws.map((w) => w.label)} titles={ws.map((w) => `Week ${w.label}`)} faded={7} h={220} color="var(--str)" /></div>{/if}<a class="card row" href="#/stretches"><b class="grow">All stretches</b><span class="soft">›</span></a></div></div>
  {:else}{@render goals()}{@render routines()}{@render each()}{@render recent()}<a class="card row" href="#/stretches"><b class="grow">All stretches</b><span class="soft">›</span></a>{/if}
</Page>
