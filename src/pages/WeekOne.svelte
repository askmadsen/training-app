<script lang="ts">
  /** One thing on one day: do it, move it, skip it, or change the plan it comes from */
  import Page from '../ui/Page.svelte';
  import { applyPlan, startTraining } from '../lib/actions';
  import { addDays, fromYmd, long, monday, WD, WEEKDAYS, weekday } from '../lib/dates';
  import { go, router } from '../lib/router.svelte';
  import { newId, store } from '../lib/store.svelte';
  import { timer } from '../lib/stretch-timer.svelte';
  import { COLOR, isOn, move, nameOf, plansOn, skip, when } from '../lib/week';
  let { id, date }: { id: string; date: string } = $props();
  const d = $derived(store.data), today = $derived(store.today), p = $derived(d.plans.find((x) => x.id == id)), name = $derived(p && nameOf(d, p)), first = $derived(monday(today)), from = $derived(monday(date) < first ? first : monday(date)), weeks = $derived([-7, 0, 7].filter((n) => addDays(from, n) >= first).map((n) => Array.from({ length: 7 }, (_, i) => addDays(from, n + i))));
  const there = (x: string) => plansOn(d, x).filter((y) => nameOf(d, y)), full = (x: string) => there(x).some((y) => y.part == p!.part && y.what == p!.what);
  async function to(x: string) { await applyPlan(move(p!, date, x, newId), `${name} moved to ${WEEKDAYS[weekday(x)]} ${long(x)}`); router.back('week'); }
  async function away() { await applyPlan(skip(p!, date), `${name} is skipped on ${WEEKDAYS[weekday(date)]}`); router.back('week'); }
  function start() { const t = d.trainings.find((x) => x.id == p!.what), r = d.routines.find((x) => x.id == p!.what); if (p!.part == 'lift' && t) void startTraining(t); else if (r) void timer.start(r); }
</script>
{#if !p || !name || !isOn(p, date)}<Page title="Not here any more" back="week"><button class="btn p" onclick={() => go('week', true)}>To My week</button></Page>{:else}
<Page title={name} back="week">
  <div class="row"><i style="width:5px;height:42px;border-radius:4px;background:{COLOR[p.part]}"></i><span><b>{WEEKDAYS[weekday(date)]} {long(date)}</b><br><span class="soft sm">{p.date ? 'Only this day' : when(p).replace(/^./, (c) => c.toUpperCase())}</span></span></div>
  {#if date >= today && p.part != 'run'}<button class="btn p" onclick={start}>Start{date > today ? ' now' : ''}</button>{/if}
  {#if date <= today && p.part == 'lift'}<button class="btn s" onclick={() => go(`later?date=${date}&t=${p!.what}`)}>I did it, write it down</button>{/if}
  <h2>Move it to</h2>
  {#each weeks as w}<div><span class="lab soft">{w[0] == first ? 'This week' : w[0] == addDays(first, 7) ? 'Next week' : `From ${long(w[0]!)}`}</span><div class="week">{#each w as x}<button class="pill" disabled={x < today || x == date || full(x)} aria-label="Move to {WEEKDAYS[weekday(x)]} {long(x)}" onclick={() => to(x)}><span>{WD[weekday(x)]}</span><b>{fromYmd(x).getDate()}</b><span class="dots">{#each there(x) as y}<i style="background:{COLOR[y.part]}"></i>{/each}</span></button>{/each}</div></div>{/each}
  <p class="soft sm">Only this one moves. The dots show what is there already, and that stays.</p>
  <button class="btn" onclick={away}>{p.date ? 'Take it away' : 'Skip it this time'}</button>
  <button class="btn s" onclick={() => go(`week/plan/${p!.id}`, true)}>{p.date ? 'Change it' : 'Change which days it repeats'}</button>
</Page>{/if}
<style>.week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}.week .pill{padding:6px 0;flex-direction:column;gap:1px;min-height:62px;border-radius:12px;justify-content:center;line-height:1.2}.week .pill:disabled{opacity:.35;cursor:default}.dots{display:flex;gap:3px;height:6px}.dots i{width:6px;height:6px;border-radius:50%}</style>
