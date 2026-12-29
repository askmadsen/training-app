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
  import { addDays, MON, ymd } from '../lib/dates';
  import { kmPerWeek, setsPerMuscle, setsPerWeek, weeks } from '../lib/stats';
  import { between, spent, thisWeek } from '../lib/stretching';
  import GoalBars from '../ui/GoalBars.svelte';
  import { store } from '../lib/store.svelte';
  const d = $derived(store.data), s = $derived(store.settings), today = $derived(store.today); let range = $state(8);
  /** All years: one bar per month, because hundreds of weeks cannot be read */
  const months = $derived.by(() => { const first = Math.min(...d.workouts.map((w) => w.start), ...d.runs.map((r) => r.start), store.now), a = new Date(first), b = new Date(store.now), out: { from: string; label: string; title: string; sets: number; km: number }[] = [], n = new Map<string, { sets: number; km: number }>(), at = (k: string) => n.get(k) ?? n.set(k, { sets: 0, km: 0 }).get(k)!, day = new Map(d.workouts.map((w) => [w.id, ymd(w.start).slice(0, 7)])); if (range) return out; for (const x of d.sets) { const k = day.get(x.workoutId); if (k) at(k).sets++; } for (const r of d.runs) at(ymd(r.start).slice(0, 7)).km += r.dist / 1000; for (const c = new Date(a.getFullYear(), a.getMonth(), 1); c <= b; c.setMonth(c.getMonth() + 1)) { const k = ymd(c).slice(0, 7); out.push({ from: k, label: c.getMonth() == 0 ? String(c.getFullYear()) : MON[c.getMonth()]!, title: `${MON[c.getMonth()]} ${c.getFullYear()}`, sets: n.get(k)?.sets ?? 0, km: Math.round(n.get(k)?.km ?? 0) }); } return out; });
  const sets = $derived(range ? setsPerWeek(d, range, today).map((w) => ({ v: w.v, label: String(w.label), title: `Week ${w.label}` })) : months.map((m) => ({ v: m.sets, label: m.label, title: m.title }))), kms = $derived(range ? kmPerWeek(d, range, today).map((w) => ({ v: w.v, label: String(w.label), title: `Week ${w.label}` })) : months.map((m) => ({ v: m.km, label: m.label, title: m.title }))), per = $derived(range ? 'week' : 'month'), mus = $derived(setsPerMuscle(d, addDays(today, -27), today).map(([m, n]): [string, number] => [muscleName(m), n]));
  const str = $derived(weeks(range || 52, today).map((w) => ({ label: String(w.label), v: Math.round(spent(between(d, w.from, w.to)) / 60) })));
</script>
{#snippet bars(title: string, l: typeof sets)}<div class="card"><b>{title} per {per}</b><Bars label="{title} per {per}" values={l.map((x) => x.v)} labels={l.map((x) => x.label)} titles={l.map((x) => x.title)} faded={l.length - 1} h={store.wide ? 220 : 145} /></div>{/snippet}
{#snippet muscles()}<div class="card"><b>Sets per muscle, last 4 weeks</b><div style="margin-top:10px">{#if mus.length}<HBars rows={mus} />{:else}<p class="soft sm">Nothing yet</p>{/if}</div></div>{/snippet}
{#snippet stretching()}{#if s.stretch && d.holds.length}<div class="card"><b>Minutes of stretching per week</b><Bars label="Minutes of stretching per week" values={str.map((x) => x.v)} labels={str.map((x) => x.label)} titles={str.map((x) => `Week ${x.label}`)} faded={str.length - 1} h={store.wide ? 180 : 145} color="var(--str)" /></div><div class="card"><div class="row sb" style="margin-bottom:8px"><b>Stretching this week</b><span class="soft sm">goal {s.stretchGoal} for each</span></div><GoalBars rows={thisWeek(d, today)} goal={s.stretchGoal} /></div>{/if}{/snippet}
{#snippet pick()}<Seg label="Time" options={[[8, '8 weeks'], [52, '1 year'], [0, 'All']]} bind:value={range} />{/snippet}
{#if store.wide}<Page title="Stats" wide>{#snippet right()}<div style="width:330px">{@render pick()}</div>{/snippet}<div class="cols" style="grid-template-columns:minmax(0,1fr) 440px"><div><div class="cols" style="grid-template-columns:{s.use == 'both' ? '1fr 1fr' : '1fr'}">{#if s.use != 'run'}<div>{@render bars('Sets', sets)}</div>{/if}{#if s.use != 'lift'}<div>{@render bars('Kilometres', kms)}</div>{/if}</div><YearGrid year={new Date(store.now).getFullYear()} link /><div class="card"><div class="row sb" style="margin-bottom:10px"><h2>Then and now</h2><a class="link" href="#/then">Choose dates ›</a></div><ThenTable /></div></div><div><div class="card"><h2>Records</h2><RecordList plain /></div>{#if s.use != 'run'}{@render muscles()}{/if}{@render stretching()}</div></div></Page>
{:else}<Page title="Stats"><StatsTabs />{@render pick()}{#if s.use != 'run'}{@render bars('Sets', sets)}{/if}{#if s.use != 'lift'}{@render bars('Kilometres', kms)}{/if}{#if s.use != 'run'}{@render muscles()}{/if}{@render stretching()}</Page>{/if}
