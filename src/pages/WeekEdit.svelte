<script lang="ts">
  import { untrack } from 'svelte';
  import Page from '../ui/Page.svelte';
  import Pills from '../ui/Pills.svelte';
  import Seg from '../ui/Seg.svelte';
  import { addDays, long, monday, WD, WEEKDAYS, weekday } from '../lib/dates';
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import { everyDay, followAgain, onlyOn, planFor, RUN_KINDS, sameEveryDay, type Part } from '../lib/week';
  import type { WeekDay } from '../lib/types';
  type How = 0 | 1 | 2 | 7; // 7: every day
  const d = $derived(store.data), s = $derived(store.settings); let day = $state(weekday(store.today)), how = $state<How>(1), custom = $state(false), own = $state('');
  const row = $derived(d.weekdays.find((w) => w.id == String(day))), date = $derived.by(() => { const x = addDays(monday(store.today), day); return x < store.today ? addDays(x, 7) : x; }), cur = $derived(how == 7 ? { lift: sameEveryDay(d, 'lift'), run: sameEveryDay(d, 'run'), stretch: sameEveryDay(d, 'stretch') } : how == 0 ? planFor(d, date) : { lift: row?.lift, run: row?.run, stretch: row?.stretch });
  const changed = $derived.by(() => { const a = planFor(d, date), b = planFor({ ...d, moves: [] }, date); return a.lift != b.lift || a.run != b.run || a.stretch != b.stretch; });
  $effect(() => { const id = String(day); untrack(() => { how = d.weekdays.find((w) => w.id == id)?.every ?? 1; custom = false; }); });
  async function set(k: Part, v: string | undefined) {
    if (how == 0) { const now = planFor(d, date); await store.put('moves', onlyOn(d, date, { ...now, [k]: v })); return; }
    const all = how == 7, days = all ? [0, 1, 2, 3, 4, 5, 6] : [day], before = d.weekdays.filter((w) => days.includes(+w.id)), again = followAgain(d, k, days, store.today), moves = d.moves.filter((m) => again.some((x) => x.id == m.id));
    const rows = all ? everyDay(d, k, v, store.today) : [{ from: how == 2 ? date : store.today, ...row, id: String(day), every: how, [k]: v, always: how == 2 ? row?.always?.filter((x) => x != k) : row?.always } as WeekDay];
    await store.put('weekdays', rows); if (again.length) await store.put('moves', again);
    if (all) store.say(v ? 'Used on all seven days' : 'Removed from all seven days', async () => { await store.remove({ weekdays: days.map(String).filter((x) => !before.some((w) => w.id == x)) }); await store.put('weekdays', before); await store.put('moves', moves); });
  }
  const kinds = $derived([...new Set([...RUN_KINDS, ...d.weekdays.map((w) => w.run).filter((x) => !!x), ...(cur.run ? [cur.run] : [])])] as string[]);
</script>
{#snippet right()}<button class="btn p s" onclick={() => router.back('week')}>Done</button>{/snippet}
<Page title={how == 7 ? 'Every day' : how == 0 ? `Only ${WEEKDAYS[day]} ${long(date)}` : `Every ${how == 2 ? 'other ' : ''}${WEEKDAYS[day]}`} back="week" {right}>
  <div class="row" style="gap:5px">{#each WD as n, i}{const w = $derived(d.weekdays.find((x) => x.id == String(i)))}<button class={['pill grow', (i == day || how == 7) && 'on']} style="padding:0;justify-content:center;flex-direction:column;gap:3px;min-height:54px" aria-pressed={i == day || how == 7} onclick={() => { if (day == i && how == 7) how = row?.every ?? 1; day = i; }}>{n}<span style="display:flex;gap:3px;height:7px">{#if w?.lift}<i class="dotk" style="width:7px;height:7px;background:{i == day || how == 7 ? 'var(--on)' : 'var(--acc)'}"></i>{/if}{#if w?.run}<i class="dotk" style="width:7px;height:7px;background:{i == day || how == 7 ? 'var(--on)' : 'var(--run)'}"></i>{/if}{#if w?.stretch}<i class="dotk" style="width:7px;height:7px;background:{i == day || how == 7 ? 'var(--on)' : 'var(--str)'}"></i>{/if}</span></button>{/each}</div>
  <Seg label="How often" options={[[7, 'Every day'], [1, 'Every week'], [2, 'Every other'], [0, 'Once']] as [How, string][]} bind:value={how} onchange={(v) => { if ((v == 1 || v == 2) && row && row.every != v) void store.put('weekdays', { ...row, every: v, from: v == 2 ? date : row.from }); }} />
  <p class="soft sm">{how == 7 ? 'What you tap is used on all seven days.' : how == 0 ? 'Only this one day changes. The rest of the day follows your week.' : how == 2 ? `The next one is ${long(row?.from && row.every == 2 ? [0, 7].map((n) => addDays(date, n)).find((x) => { const p = planFor(d, x); return p.lift || p.run || p.stretch; }) ?? date : date)}.` : 'It fills all the coming weeks.'}</p>
  {#if changed && how != 7}<div class="card row sb"><span class="sm">{WEEKDAYS[day]} {long(date)} was changed, only that day.</span><button class="btn s" onclick={() => { void store.remove({ moves: [date] }, 'That day follows your week again'); }}>Use my week</button></div>{/if}
  {#if s.use != 'run'}<h2>Lifting</h2>{#if d.trainings.length}<Pills label="Training" options={[...d.trainings.toSorted((a, b) => a.order - b.order).map((t): [string | undefined, string] => [t.id, t.name]), [undefined, 'None']]} value={cur.lift} onchange={(v) => set('lift', v ?? undefined)} />{:else}<p class="soft">Make a training first. <a class="link" href="#/lift">To Lifting ›</a></p>{/if}{/if}
  {#if s.use != 'lift'}<h2>Running</h2><Pills label="Run" options={[...kinds.map((k): [string | undefined, string] => [k, k]), [undefined, 'None']]} value={cur.run} onchange={(v) => set('run', v ?? undefined)} />{#if custom}<form class="row" onsubmit={(e) => { e.preventDefault(); if (own.trim()) void set('run', own.trim()); custom = false; own = ''; }}><label class="fld grow"><input placeholder="For example Hills" aria-label="Your own kind of run" bind:value={own}></label><button class="btn p s">Use</button></form>{:else}<button class="btn s" style="align-self:start" onclick={() => { custom = true; }}>+ Own</button>{/if}{/if}
  {#if s.stretch}<h2>Stretching</h2>{#if d.routines.length}<Pills label="Routine" options={[...d.routines.toSorted((a, b) => a.order - b.order).map((r): [string | undefined, string] => [r.id, r.name]), [undefined, 'None']]} value={cur.stretch} onchange={(v) => set('stretch', v ?? undefined)} />{:else}<p class="soft">Make a routine first. <a class="link" href="#/stretch">To Stretching ›</a></p>{/if}{/if}
  {#if s.use != 'lift'}<p class="soft sm">Runs still come from Garmin, and a run on the day ticks it off by itself.</p>{/if}
</Page>
