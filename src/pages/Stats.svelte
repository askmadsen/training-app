<script lang="ts">
  import Bars from '../ui/Bars.svelte';
  import HBars from '../ui/HBars.svelte';
  import Page from '../ui/Page.svelte';
  import Seg from '../ui/Seg.svelte';
  import RecordList from './RecordList.svelte';
  import StatsTabs from './StatsTabs.svelte';
  import ThenTable from './ThenTable.svelte';
  import YearGrid from './YearGrid.svelte';
  import { muscleName } from '../lib/body';
  import { addDays, dayShort, ymd } from '../lib/dates';
  import { km } from '../lib/running';
  import { addUp, periods, setsPerMuscle } from '../lib/stats';
  import { between, spent, thisWeek } from '../lib/stretching';
  import GoalBars from '../ui/GoalBars.svelte';
  import { store } from '../lib/store.svelte';
  const d = $derived(store.data), s = $derived(store.settings), today = $derived(store.today); let range = $state<'weeks' | 'months' | 'years'>('weeks'), open = $state<number>();
  const ps = $derived(periods(range, today, ymd(Math.min(store.now, ...d.workouts.map((w) => w.start), ...d.runs.map((r) => r.start))))), per = $derived(range.slice(0, -1)), day = $derived(new Map(d.workouts.filter((w) => w.end).map((w) => [w.id, ymd(w.start)])));
  const sets = $derived(addUp(d.sets, ps, (x) => day.get(x.workoutId), () => 1)), kms = $derived(addUp(d.runs, ps, (r) => ymd(r.start), (r) => r.dist / 1000).map((v) => Math.round(v * 10) / 10)), str = $derived(addUp(d.holds, ps, (h) => ymd(h.at), (h) => h.time / 60).map(Math.round)), mus = $derived(setsPerMuscle(d, addDays(today, -27), today).map(([m, n]): [string, number] => [muscleName(m), n]));
  /** The bar that was tapped: what it is made of, so the number can be checked */
  const chosen = $derived(open == null ? undefined : ps[open]), inside = $derived(chosen ? d.runs.filter((r) => { const k = ymd(r.start); return k >= chosen.from && k <= chosen.to; }).sort((a, b) => b.start - a.start) : []);
</script>
{#snippet bars(title: string, v: number[], o: { color?: string; tap?: boolean } = {})}<div class="card"><div class="row sb"><b>{title} per {per}</b><span class="soft sm">this {per} is not over</span></div><Bars label="{title} per {per}" values={v} labels={ps.map((x) => x.label)} titles={ps.map((x) => x.title)} faded={v.length - 1} h={store.wide ? 220 : 145} color={o.color} onpick={o.tap ? (i) => { open = open == i ? undefined : i; } : undefined} />
  {#if o.tap}{#if chosen}<div class="row sb" style="margin-top:12px"><b>{chosen.title}</b><b>{km(inside.reduce((n, r) => n + r.dist, 0))} km in {inside.length} {inside.length == 1 ? 'run' : 'runs'}</b></div>{#if range != 'years'}{#each inside as r (r.id)}<a class="li" href="#/r/{r.id}"><span class="grow">{dayShort(ymd(r.start))}{#if r.name}<span class="soft sm">&nbsp; {r.name}</span>{/if}</span><b>{km(r.dist)} km</b></a>{/each}{/if}{:else}<p class="soft sm" style="margin-top:8px">Tap a bar to see the runs in it</p>{/if}{/if}</div>{/snippet}
{#snippet muscles()}<div class="card"><b>Sets per muscle, last 4 weeks</b><div style="margin-top:10px">{#if mus.length}<HBars rows={mus} />{:else}<p class="soft sm">Nothing yet</p>{/if}</div></div>{/snippet}
{#snippet stretching()}{#if s.stretch && d.holds.length}{@render bars('Minutes of stretching', str, { color: 'var(--str)' })}<div class="card"><div class="row sb" style="margin-bottom:8px"><b>Stretching this week</b><span class="soft sm">goal {s.stretchGoal} for each</span></div><GoalBars rows={thisWeek(d, today)} goal={s.stretchGoal} /></div>{/if}{/snippet}
{#snippet pick()}<Seg label="Time" options={[['weeks', '8 weeks'], ['months', '12 months'], ['years', 'Years']] as ['weeks' | 'months' | 'years', string][]} value={range} onchange={(v) => { range = v; open = undefined; }} />{/snippet}
{#if store.wide}<Page title="Stats" wide>{#snippet right()}<div style="width:330px">{@render pick()}</div>{/snippet}<div class="cols" style="grid-template-columns:minmax(0,1fr) 440px"><div><div class="cols" style="grid-template-columns:{s.use == 'both' ? '1fr 1fr' : '1fr'}">{#if s.use != 'run'}<div>{@render bars('Sets', sets)}</div>{/if}{#if s.use != 'lift'}<div>{@render bars('Kilometres', kms, { tap: true })}</div>{/if}</div><YearGrid year={new Date(store.now).getFullYear()} link /><div class="card"><div class="row sb" style="margin-bottom:10px"><h2>Then and now</h2><a class="link" href="#/then">Choose dates ›</a></div><ThenTable /></div></div><div><div class="card"><h2>Records</h2><RecordList plain /></div>{#if s.use != 'run'}{@render muscles()}{/if}{@render stretching()}</div></div></Page>
{:else}<Page title="Stats"><StatsTabs />{@render pick()}{#if s.use != 'run'}{@render bars('Sets', sets)}{/if}{#if s.use != 'lift'}{@render bars('Kilometres', kms, { tap: true })}{/if}{#if s.use != 'run'}{@render muscles()}{/if}{@render stretching()}</Page>{/if}
