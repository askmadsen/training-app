<script lang="ts">
  import Bars from '../ui/Bars.svelte';
  import ExRow from '../ui/ExRow.svelte';
  import Figure from '../ui/Figure.svelte';
  import Page from '../ui/Page.svelte';
  import Stat from '../ui/Stat.svelte';
  import { muscleName, onFront } from '../lib/body';
  import { addDays, ago, daysAgo, short, ymd } from '../lib/dates';
  import { allExercises } from '../lib/exercises';
  import { best, exercise, fmtSet, lastTrained, level, RUN_MUSCLES, setsFor } from '../lib/lifting';
  import { setsPerMuscle, weeks } from '../lib/stats';
  import { store } from '../lib/store.svelte';
  import type { Muscle } from '../lib/types';
  let { id }: { id: string } = $props();
  const m = $derived(id as Muscle), d = $derived(store.data), last = $derived(lastTrained(d)[m]), n = $derived(last ? daysAgo(last.at, store.now) : 0), count = $derived((a: string, b: string) => setsPerMuscle(d, a, b).find((x) => x[0] == m)?.[1] ?? 0), ws = $derived(weeks(8, store.today)), ran = $derived(store.settings.use == 'both' && RUN_MUSCLES.includes(m) && d.runs.length ? Math.max(...d.runs.map((r) => r.start)) : 0);
  const mine = $derived([...new Set(d.sets.map((s) => s.exerciseId))].map((x) => exercise(d, x)).filter((e) => e.main.includes(m)).sort((a, b) => setsFor(d, b.id).length - setsFor(d, a.id).length)), other = $derived(allExercises(d.exercises).filter((e) => e.main[0] == m && !mine.some((x) => x.id == e.id)).slice(0, Math.max(3, 6 - mine.length)));
</script>
<Page title={muscleName(m)} back="">
  <div class="row" style="gap:18px"><Figure h={236} which={onFront(m) ? 'front' : 'back'} colors={{ [m]: last ? `var(--d${level(n)})` : 'var(--soft)' }} /><div class="stack" style="gap:14px">{#if last}<Stat v={n == 0 ? 'Today' : n == 1 ? '1 day' : `${n} days`} t={n == 0 ? 'last trained' : 'since last trained'} /><Stat v={short(ymd(last.at))} t="in {last.what}" />{:else}<Stat v="–" t="not trained yet" />{/if}<Stat v="{count(addDays(store.today, -29), store.today)} sets" t="last 30 days" /></div></div>
  {#if ran}<p class="soft sm">Last run {ago(daysAgo(ran, store.now))}. Runs are not counted here.</p>{/if}
  <div class="card"><b>Sets per week</b><Bars label="Sets per week" values={ws.map((w) => count(w.from, w.to))} labels={ws.map((w) => w.label)} titles={ws.map((w) => `Week ${w.label}`)} h={120} faded={7} /></div>
  {#if mine.length}<h2>Your exercises for it</h2>{#each mine as e}{const b = $derived(best(d, e))}<ExRow {e} href="#/progress/{e.id}" text={b ? `Best ${fmtSet(b.set, e)}` : ''} />{/each}{/if}
  <h2>{mine.length ? 'Others' : 'Exercises for it'}</h2>{#each other as e}<ExRow {e} href="#/ex/{e.id}" text="Not tried yet" />{/each}
</Page>
