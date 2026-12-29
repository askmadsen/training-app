<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Pills from '../ui/Pills.svelte';
  import Seg from '../ui/Seg.svelte';
  import { addDays, long, monday, WD, WEEKDAYS, weekday } from '../lib/dates';
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import { onlyOn, planFor, RUN_KINDS } from '../lib/week';
  import type { WeekDay } from '../lib/types';
  const d = $derived(store.data), s = $derived(store.settings); let day = $state(weekday(store.today)), how = $state<1 | 2 | 0>(1), custom = $state(false), own = $state('');
  const row = $derived(d.weekdays.find((w) => w.id == String(day))), date = $derived.by(() => { const x = addDays(monday(store.today), day); return x < store.today ? addDays(x, 7) : x; }), cur = $derived(how == 0 ? planFor(d, date) : { lift: row?.lift, run: row?.run, stretch: row?.stretch });
  $effect(() => { how = row?.every ?? 1; custom = false; });
  async function set(c: { lift?: string; run?: string; stretch?: string }) { const v = { ...cur, ...c }; if (how == 0) await store.put('moves', onlyOn(d, date, v)); else await store.put('weekdays', { id: String(day), every: how, from: row?.from ?? (how == 2 ? date : store.today), ...v } as WeekDay); }
  const kinds = $derived([...new Set([...RUN_KINDS, ...d.weekdays.map((w) => w.run).filter((x) => !!x), ...(cur.run ? [cur.run] : [])])] as string[]);
</script>
{#snippet right()}<button class="btn p s" onclick={() => router.back('week')}>Done</button>{/snippet}
<Page title={how == 0 ? `Only ${WEEKDAYS[day]} ${long(date)}` : `Every ${how == 2 ? 'other ' : ''}${WEEKDAYS[day]}`} back="week" {right}>
  <div class="row" style="gap:5px">{#each WD as n, i}{const w = $derived(d.weekdays.find((x) => x.id == String(i)))}<button class={['pill grow', i == day && 'on']} style="padding:0;justify-content:center;flex-direction:column;gap:3px;min-height:54px" aria-pressed={i == day} onclick={() => { day = i; }}>{n}<span style="display:flex;gap:3px;height:7px">{#if w?.lift}<i class="dotk" style="width:7px;height:7px;background:{i == day ? 'var(--on)' : 'var(--acc)'}"></i>{/if}{#if w?.run}<i class="dotk" style="width:7px;height:7px;background:{i == day ? 'var(--on)' : 'var(--run)'}"></i>{/if}{#if w?.stretch}<i class="dotk" style="width:7px;height:7px;background:{i == day ? 'var(--on)' : 'var(--str)'}"></i>{/if}</span></button>{/each}</div>
  {#if s.use != 'run'}<h2>Lifting</h2>{#if d.trainings.length}<Pills label="Training" options={[...d.trainings.toSorted((a, b) => a.order - b.order).map((t): [string | undefined, string] => [t.id, t.name]), [undefined, 'None']]} value={cur.lift} onchange={(lift) => set({ lift })} />{:else}<p class="soft">Make a training first. <a class="link" href="#/lift">To Lifting ›</a></p>{/if}{/if}
  {#if s.use != 'lift'}<h2>Running</h2><Pills label="Run" options={[...kinds.map((k): [string | undefined, string] => [k, k]), [undefined, 'None']]} value={cur.run} onchange={(run) => set({ run })} />{#if custom}<form class="row" onsubmit={(e) => { e.preventDefault(); if (own.trim()) void set({ run: own.trim() }); custom = false; own = ''; }}><label class="fld grow"><input placeholder="For example Hills" aria-label="Your own kind of run" bind:value={own}></label><button class="btn p s">Use</button></form>{:else}<button class="btn s" style="align-self:start" onclick={() => { custom = true; }}>+ Own</button>{/if}{/if}
  {#if s.stretch}<h2>Stretching</h2>{#if d.routines.length}<Pills label="Routine" options={[...d.routines.toSorted((a, b) => a.order - b.order).map((r): [string | undefined, string] => [r.id, r.name]), [undefined, 'None']]} value={cur.stretch} onchange={(stretch) => set({ stretch })} />{:else}<p class="soft">Make a routine first. <a class="link" href="#/stretch">To Stretching ›</a></p>{/if}{/if}
  <div><span class="lab">Use it</span><Seg label="How often" options={[[1, 'Every week'], [2, 'Every other'], [0, 'Once']] as [0 | 1 | 2, string][]} bind:value={how} onchange={(v) => { if (v && row) void store.put('weekdays', { ...row, every: v, from: v == 2 ? date : row.from }); }} /></div>
  <p class="soft sm">{how == 0 ? 'Only this one day changes. The rest of the day follows your week.' : how == 2 ? `The next one is ${long(row?.from && row.every == 2 ? [0, 7].map((n) => addDays(date, n)).find((x) => { const p = planFor(d, x); return p.lift || p.run || p.stretch; }) ?? date : date)}.` : 'It fills all the coming weeks.'}{s.use != 'lift' ? ' Runs still come from Garmin, and a run on the day ticks it off by itself.' : ''}</p>
</Page>
