<script lang="ts">
  import Bars from '../ui/Bars.svelte';
  import Figure from '../ui/Figure.svelte';
  import Page from '../ui/Page.svelte';
  import Pose from '../ui/Pose.svelte';
  import Stat from '../ui/Stat.svelte';
  import { onFront } from '../lib/body';
  import { ago, daysAgo, ymd } from '../lib/dates';
  import { store } from '../lib/store.svelte';
  import { weeks } from '../lib/stats';
  import { allStretches, between, lastStretched, minutes, nameOf, onFigure, perMuscle } from '../lib/stretching';
  import type { StretchMuscle } from '../lib/types';
  let { id }: { id: string } = $props();
  const m = $derived(id as StretchMuscle), d = $derived(store.data), ws = $derived(weeks(8, store.today).map((w) => ({ ...w, v: perMuscle(d, between(d, w.from, w.to)).get(m) ?? 0 }))), last = $derived(lastStretched(d, m)), goal = $derived(store.settings.stretchGoal), since = $derived(d.holds.length ? ymd(Math.min(...d.holds.map((h) => h.at))) : store.today), full = $derived(ws.slice(0, -1).filter((w) => w.to >= since));
</script>
<Page title={nameOf(m)} back="stretch">
  <div class="row" style="gap:20px">{#if onFigure(m)}<Figure h={214} which={onFront(m) ? 'front' : 'back'} colors={{ [m]: 'var(--str)' }} />{/if}<div class="stack" style="gap:14px"><Stat v={minutes(ws.at(-1)!.v)} t="this week, goal {goal}" /><Stat v={last ? ago(daysAgo(last, store.now)) : '–'} t={last ? 'last stretched' : 'not stretched yet'} />{#if full.length}<Stat v="{full.filter((w) => w.v >= goal * 60).length} of {full.length}" t="earlier weeks with the goal" />{/if}</div></div>
  <div class="card"><div class="row sb"><b>Minutes per week</b><span class="soft sm">goal {goal}</span></div><Bars label="Minutes per week" values={ws.map((w) => Math.round(w.v / 6) / 10)} labels={ws.map((w) => w.label)} titles={ws.map((w) => `Week ${w.label}`)} faded={7} h={130} color="var(--str)" /></div>
  <h2>Stretches for it</h2>{#each allStretches(d).filter((s) => s.main.includes(m)) as s (s.id)}<a class="card row" href="#/stretch-edit/{s.id}"><Pose {s} w={72} tile /><b class="grow">{s.name}</b><span class="soft">›</span></a>{/each}
  <a class="card row" href="#/front/add"><span class="grow"><b>Am I more flexible?</b><br><span class="soft sm">Follow how far you reach, as a number of your own</span></span><span class="soft">›</span></a>
</Page>
