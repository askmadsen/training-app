<script lang="ts">
  /** Plans something, or changes it: what it is, and on which days. Nothing happens before it is saved. */
  import Page from '../ui/Page.svelte';
  import Pills from '../ui/Pills.svelte';
  import Seg from '../ui/Seg.svelte';
  import Switch from '../ui/Switch.svelte';
  import { applyPlan, once } from '../lib/actions';
  import { addDays, long, monday, short, WD, WEEKDAYS, weekday } from '../lib/dates';
  import { router } from '../lib/router.svelte';
  import { newId, store } from '../lib/store.svelte';
  import { clashes, isOn, nameOf, PART_NAME, PARTS, plan, RUN_KINDS, stop, when, type Draft, type Part } from '../lib/week';
  /** on: the day + was tapped on. id: the plan to change */
  let { on, id }: { on?: string; id?: string } = $props();
  const d = $derived(store.data), s = $derived(store.settings), today = store.today;
  // svelte-ignore state_referenced_locally
  const own = id ? store.data.plans.find((p) => p.id == id) : undefined, day = on && /^\d{4}-\d\d-\d\d$/.test(on) && on >= today ? on : own?.date ?? today, allowed = PARTS.filter((k) => !(k == 'lift' && store.settings.use == 'run') && !(k == 'run' && store.settings.use == 'lift') && !(k == 'stretch' && !store.settings.stretch));
  // svelte-ignore state_referenced_locally
  let part = $state<Part>(own?.part ?? allowed[0]!), what = $state(own?.what ?? ''), how = $state<0 | 1 | 2>(own ? own.date ? 0 : own.every ?? 1 : 1), days = $state<number[]>(own?.days ? [...own.days] : own?.date || on ? [weekday(day)] : []), date = $state(day), first = $state<string>(own?.anchor ?? ''), instead = $state(true), custom = $state(false), text = $state('');
  /** It counts from this week, or from the week + was tapped in */
  const from = $derived(!own && monday(day) > today ? monday(day) : today), toggle = (i: number) => { days = days.includes(i) ? days.filter((x) => x != i) : [...days, i]; };
  /** For every other week: the two weeks it can start in, by the first day that is not over */
  const starts = $derived([0, 7].map((n) => { const m = addDays(monday(from), n), l = Array.from({ length: 14 }, (_, i) => addDays(from, i)).filter((x) => days.includes(weekday(x)) && isOn({ id: '', part, what, days, every: 2, anchor: m, from }, x)); return { anchor: m, date: l[0] }; }).filter((x) => x.date).sort((a, b) => a.date! < b.date! ? -1 : 1)), anchor = $derived(starts.find((x) => first && Math.round((Date.parse(x.anchor) - Date.parse(monday(first))) / 6048e5) % 2 == 0)?.anchor ?? starts[0]?.anchor ?? monday(from));
  const things = $derived<[string, string][]>(part == 'run' ? [...new Set([...RUN_KINDS, ...d.plans.filter((p) => p.part == 'run').map((p) => p.what), ...(what ? [what] : [])])].map((x) => [x, x]) : (part == 'lift' ? d.trainings : d.routines).toSorted((a, b) => a.order - b.order).map((x) => [x.id, x.name]));
  const draft = $derived<Draft>(how == 0 ? { part, what, date } : { part, what, days, every: how, ...(how == 2 && { anchor }) }), ready = $derived(!!what && things.some(([x]) => x == what) && (how == 0 ? !!date && date >= today : days.length > 0)), others = $derived(ready ? clashes(d, draft, from, own?.id) : []), names = $derived([...new Set(others.map((p) => nameOf(d, p)!))].join(' and ')), words = $derived(how == 0 ? date ? when({ date }) : '' : days.length ? when({ days, every: how }) : '');
  const save = once(async () => { if (!ready) return; const name = nameOf(d, draft)!; await applyPlan(plan(d, $state.snapshot(draft) as Draft, { from, instead, own, id: newId }), `${name}, ${words}`); router.back('week'); });
  const remove = once(async () => { await applyPlan(stop(own!, today), `${nameOf(d, own!)} is out of your plan`); router.back('week'); });
</script>
{#snippet foot()}<button class="btn p" disabled={!ready} onclick={save}>{!what ? 'Choose what to do' : !ready ? 'Choose a day' : own ? 'Save' : `Plan it ${words}`}</button>{/snippet}
{#if id && !own}<Page title="Not here any more" back="week"><p></p></Page>{:else}
<Page title={own ? 'Change the plan' : 'Plan something'} back="week" {foot}>
  {#if allowed.length > 1}<Seg label="Kind" options={allowed.map((k): [Part, string] => [k, PART_NAME[k]])} bind:value={part} onchange={() => { what = ''; custom = false; }} />{/if}
  {#if things.length}<Pills label="What" options={things} value={what} onchange={(v) => { what = v; }} />{:else}<p class="soft">{part == 'lift' ? 'Make a training first.' : 'Make a routine first.'} <a class="link" href="#/{part == 'lift' ? 'lift' : 'stretch'}">{part == 'lift' ? 'To Lifting' : 'To Stretching'} ›</a></p>{/if}
  {#if part == 'run'}{#if custom}<form class="row" onsubmit={(e) => { e.preventDefault(); if (text.trim()) what = text.trim(); custom = false; text = ''; }}><label class="fld grow"><input placeholder="For example Hills" aria-label="Your own kind of run" bind:value={text}></label><button class="btn p s">Use</button></form>{:else}<button class="btn s" style="align-self:start" onclick={() => { custom = true; }}>+ Another kind of run</button>{/if}{/if}
  <h2>When?</h2>
  <Seg label="How often" options={[[1, 'Every week'], [2, 'Every other'], [0, 'Only once']] as [0 | 1 | 2, string][]} bind:value={how} />
  {#if how == 0}<label class="fld"><span>{date ? WEEKDAYS[weekday(date)] : 'Day'}</span><input type="date" aria-label="Day" style="text-align:right" min={today} bind:value={date}></label>
  {:else}
    <div class="week" role="group" aria-label="Days">{#each WD as n, i}<button class={['pill', days.includes(i) && 'on']} aria-pressed={days.includes(i)} aria-label={WEEKDAYS[i]} onclick={() => toggle(i)}>{n}</button>{/each}</div>
    <div class="row sb"><span class="soft sm">{days.length == 7 ? 'Tap a day to leave it out.' : 'Tap all the days you want.'}</span><button class="link sm" onclick={() => { days = days.length == 7 ? [] : [0, 1, 2, 3, 4, 5, 6]; }}>{days.length == 7 ? 'Clear' : 'Every day'}</button></div>
    {#if how == 2 && starts.length > 1}<div><span class="lab">First time</span><Seg label="First time" options={starts.map((x): [string, string] => [x.anchor, `${WD[weekday(x.date!)]} ${short(x.date!)}`])} value={anchor} onchange={(v) => { first = v; }} /></div>{/if}
    {#if from > today}<p class="soft sm">Starts in the week of {long(from)}.</p>{/if}
  {/if}
  {#if others.length}<div class="card"><Switch on={instead} label="Instead of {names}" text={instead ? 'It gives way on the days they share' : 'You do both on the same day'} onchange={(v) => { instead = v; }} /></div>{/if}
  {#if own}{#if !own.date}<p class="soft sm">This changes today and the coming weeks. Weeks that have been stay as they were.</p>{/if}<button class="btn s" onclick={remove}>Take it out of my plan</button>{/if}
</Page>{/if}
<style>.week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}.week .pill{padding:0;justify-content:center;min-height:52px}</style>
