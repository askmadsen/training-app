<script lang="ts">
  /** What you did: right after a session, and later from the history */
  import Figure from '../ui/Figure.svelte';
  import GoalBars from '../ui/GoalBars.svelte';
  import Page from '../ui/Page.svelte';
  import { clock, dayLong, daysAgo, hms, monday, ymd } from '../lib/dates';
  import { go, router } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import { between, holdsOf, level, minutes, nameOf, onFigure, perMuscle, spent, stretchOf, thisWeek } from '../lib/stretching';
  let { id }: { id: string } = $props();
  const d = $derived(store.data), s = $derived(d.sessions.find((x) => x.id == id)), hs = $derived(holdsOf(d, id)), mine = $derived([...perMuscle(d, hs)].sort((a, b) => b[1] - a[1])), now = $derived(!!s?.end && daysAgo(s.start, store.now) == 0), colors = $derived(Object.fromEntries(mine.filter(([m]) => onFigure(m)).map(([m]) => [m, 'var(--str)']))), goal = $derived(store.settings.stretchGoal);
  const reached = $derived.by(() => { if (!s || !now) return []; const week = perMuscle(d, between(d, monday(store.today), store.today)); return mine.filter(([m, v]) => level(week.get(m) ?? 0, goal) >= 1 && level((week.get(m) ?? 0) - v, goal) < 1).map(([m]) => nameOf(m)); });
  const rows = $derived([...new Set(hs.map((h) => h.stretchId))].map((x) => ({ x: stretchOf(d, x), h: hs.filter((y) => y.stretchId == x) })));
  async function del() { router.back('stretch'); await store.remove({ sessions: [id], holds: hs.map((h) => h.id) }, `${s!.name} removed`); }
</script>
{#if !s}<Page title="Not here any more" back="stretch"><p></p></Page>{:else}
<Page title={now ? 'Stretching is done' : s.name} back="stretch">
  <p class="soft" style="margin-top:-8px">{dayLong(ymd(s.start))}, {clock(s.start)}. {minutes(spent(hs))} held</p>
  <Figure h={216} which="both" {colors} />
  {#if reached.length}<div class="card row"><span class="grow"><b>Goal reached this week</b><br><span class="soft sm">{reached.join(', ')}</span></span><span class="ck on">✓</span></div>{/if}
  {#if now}<div class="card"><div class="row sb" style="margin-bottom:8px"><b>Minutes this week</b><span class="soft sm">goal {store.settings.stretchGoal} for each</span></div><GoalBars rows={thisWeek(d, store.today)} goal={store.settings.stretchGoal} /></div>{/if}
  <div class="card"><b>What you held</b>{#each rows as r}<div class="li"><span class="grow">{r.x.name}</span><span class="soft">{#if r.h.some((h) => h.side != 'B')}{#each ['L', 'R'] as const as k}{const l = $derived(r.h.filter((h) => h.side == k))}{#if l.length}<span style="margin-left:10px">{k == 'L' ? 'left' : 'right'} {hms(spent(l))}</span>{/if}{/each}{:else}{hms(spent(r.h))}{/if}</span></div>{/each}</div>
  {#if now}<button class="btn p" onclick={() => go('stretch', true)}>Done</button>{/if}
  <button class="btn s" onclick={del}>Delete it</button>
</Page>{/if}
