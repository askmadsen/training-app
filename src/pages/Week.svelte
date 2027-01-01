<script lang="ts">
  /** The week. Every line is one thing: tap it, or drag it to another day. */
  import Page from '../ui/Page.svelte';
  import { applyPlan, startTraining } from '../lib/actions';
  import { addDays, fromYmd, long, monday, WD, WEEKDAYS, weekday } from '../lib/dates';
  import { go, router } from '../lib/router.svelte';
  import { newId, store } from '../lib/store.svelte';
  import { timer as stretches } from '../lib/stretch-timer.svelte';
  import { COLOR, move, PART_NAME, PARTS, weekOf, type Line, type PlannedDay } from '../lib/week';
  const d = $derived(store.data), today = $derived(store.today), asked = router.route.query.get('w'), start = $derived(monday(asked && /^\d{4}-\d\d-\d\d$/.test(asked) ? asked : today)), off = $derived(Math.round((fromYmd(start).getTime() - fromYmd(monday(today)).getTime()) / 6048e5)), days = $derived(weekOf(d, start, today, store.settings)), next = $derived(weekOf(d, addDays(start, 7), today, store.settings)), nothing = $derived(!d.plans.length), parts = $derived(PARTS.filter((k) => [...days, ...(store.wide ? next : [])].some((x) => x.lines.some((l) => l.part == k))));
  /** The week is in the address, so you come back to the same one after changing something */
  const show = (n: number) => { const w = addDays(start, n * 7); go(w == monday(today) ? 'week' : `week?w=${w}`, true); };
  let drag = $state<Line>(), from = '', over = $state<string>(), dx = $state(0), dy = $state(0), sx = 0, sy = 0, hold: ReturnType<typeof setTimeout> | undefined, moved = false, swipe = 0, swipeY = 0;
  function down(e: PointerEvent, x: PlannedDay, l: Line) {
    moved = false; if (!l.plan || l.href || e.button) return; const el = e.currentTarget as Element; sx = e.clientX; sy = e.clientY; from = x.date; clearTimeout(hold);
    const grab = () => { drag = l; dx = dy = 0; try { el.setPointerCapture(e.pointerId); } catch { /* the finger is already gone */ } }; if (e.pointerType == 'mouse') hold = setTimeout(grab, 180); else hold = setTimeout(() => { navigator.vibrate?.(20); grab(); }, 350);
  }
  function slide(e: PointerEvent) { if (!drag) { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 8) clearTimeout(hold); return; } dx = e.clientX - sx; dy = e.clientY - sy; if (Math.hypot(dx, dy) > 6) moved = true; over = document.elementsFromPoint(e.clientX, e.clientY).map((x) => x.closest('[data-day]')?.getAttribute('data-day')).find((x) => x && x != from) ?? undefined; }
  function stop() { clearTimeout(hold); drag = over = undefined; dx = dy = 0; }
  function up() { const l = drag, to = over; stop(); if (l && to) put(l, from, to); }
  function put(l: Line, a: string, b: string) { if (b < today) { store.say('That day has been. Choose today or later'); return; } void applyPlan(move(l.plan!, a, b, newId), `${l.name} moved to ${WEEKDAYS[weekday(b)]}`); }
  const open = (x: PlannedDay, l: Line) => { if (moved) { moved = false; return; } if (l.href) go(l.href.slice(2)); else go(`week/one/${l.plan!.id}/${x.date}`); };
  const keys = (e: KeyboardEvent, x: PlannedDay, l: Line) => { const n = ['ArrowDown', 'ArrowRight'].includes(e.key) ? 1 : ['ArrowUp', 'ArrowLeft'].includes(e.key) ? -1 : 0; if (n && l.plan && !l.href) { e.preventDefault(); put(l, x.date, addDays(x.date, n)); } };
  const begin = (l: Line) => { const t = d.trainings.find((y) => y.id == l.what), r = d.routines.find((y) => y.id == l.what); if (l.part == 'lift' && t) void startTraining(t); else if (r) void stretches.start(r); };
  const stopScroll = (el: HTMLElement) => { const f = (e: TouchEvent) => { if (drag) e.preventDefault(); }; el.addEventListener('touchmove', f, { passive: false }); return () => el.removeEventListener('touchmove', f); };
</script>
{#snippet right()}<button class="btn s" onclick={() => go('week/calendar')}>Calendar</button><button class="btn s" onclick={() => go('week/edit')}>My plan</button>{/snippet}
{#snippet one(x: PlannedDay, big: boolean)}{const name = $derived(`${WEEKDAYS[weekday(x.date)]} ${long(x.date)}`)}
  <div role="group" aria-label={name} data-day={x.date} class={['card day', big && 'big', x.date == today && 'now', x.date < today && 'past', over == x.date && 'over']}>
    <div class="date"><b class={[x.date == today && 'acc']}>{x.date == today ? 'Today' : WD[weekday(x.date)]}</b><span class="soft sm">{fromYmd(x.date).getDate()}</span></div>
    <div class="grow lines">{#each x.lines as l (l.key)}<div class={['line', drag == l && 'held', l.missed && 'missed']} style={drag == l ? `transform:translate(${dx}px,${dy}px)` : ''}>
        <button class="grow thing" aria-label="{l.name}, {name}{l.href ? ', done' : l.missed ? ', not done' : ''}" onpointerdown={(e) => down(e, x, l)} onpointermove={slide} onpointerup={up} onpointercancel={stop} onkeydown={(e) => keys(e, x, l)} oncontextmenu={(e) => e.preventDefault()} onclick={() => open(x, l)}><i style="background:{COLOR[l.part]}"></i><span class="grow"><b>{l.name}</b>{#if l.info || l.missed}<br><span class="soft sm">{l.info ?? 'not done'}</span>{/if}</span></button>
        {#if l.href}<span class="ck on" aria-hidden="true">✓</span>{:else if x.date == today && l.part != 'run'}<button class="btn p s" aria-label="Start {l.name}" onclick={() => begin(l)}>Start</button>{/if}</div>
      {:else}{#if x.date < today}<span class="soft free">Free</span>{/if}{/each}{#if x.date >= today && !x.lines.length}<button class="soft free" onclick={() => go(`week/add/${x.date}`)} tabindex="-1" aria-hidden="true">Free</button>{/if}</div>
    {#if x.date >= today}<button class="plus" aria-label="Plan something on {name}" onclick={() => go(`week/add/${x.date}`)}>+</button>{/if}
  </div>
{/snippet}
<Page title="My week" back="" {right} wide={store.wide}>
  <div class="row sb"><button class="arrow" aria-label="Week before" onclick={() => show(-1)}>‹</button><div class="c"><b>{off == 0 ? 'This week' : off == 1 ? 'Next week' : off == -1 ? 'Last week' : `${Math.abs(off)} weeks ${off < 0 ? 'ago' : 'from now'}`}</b><br><span class="soft sm">{long(start)} to {long(addDays(start, 6))}</span></div><button class="arrow" aria-label="Week after" onclick={() => show(1)}>›</button></div>
  {#if off}<button class="link c" onclick={() => go('week', true)}>Back to this week</button>{/if}
  {#if nothing}<div class="y"><b>Nothing planned yet</b><p class="soft sm" style="margin-bottom:10px">Choose something you do, and the days you do it. Or tap + on a day.</p><button class="btn p s" onclick={() => go('week/add')}>Plan something</button></div>{/if}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class={[store.wide ? 'days' : 'stack']} {@attach stopScroll} ontouchstart={(e) => { swipe = e.touches[0]!.clientX; swipeY = e.touches[0]!.clientY; }} ontouchend={(e) => { const x = e.changedTouches[0]!.clientX - swipe, y = e.changedTouches[0]!.clientY - swipeY; if (!drag && !moved && Math.abs(x) > 90 && Math.abs(y) < 50) show(x < 0 ? 1 : -1); }}>{#each days as x (x.date)}{@render one(x, store.wide)}{/each}</div>
  {#if store.wide}<h2>{off == 0 ? 'Next week' : 'The week after'}</h2><div class="days">{#each next as x (x.date)}{@render one(x, true)}{/each}</div>{/if}
  {#if parts.length}<div class="key">{#each parts as p}<span><i class="dotk" style="background:{COLOR[p]}"></i>{PART_NAME[p]}</span>{/each}</div>{/if}
  {#if !nothing}<p class="soft sm c">Tap something to move, skip or change it. {store.wide ? 'You can also drag it' : 'Or hold it, and drag it'} to another day.</p>{/if}
</Page>
<style>
  .day{display:flex;align-items:center;gap:10px;padding:8px 8px 8px 15px;min-height:66px}.day.now{border:2px solid var(--acc)}.day.over{border:2px dashed var(--acc);background:var(--tint)}.day.past{background:none}
  .date{width:50px;flex:none;display:grid}.lines{display:grid;gap:4px;min-width:0}.free{padding:8px 0;text-align:left}
  .line{display:flex;align-items:center;gap:8px;border-radius:10px;min-width:0}.line.held{position:relative;z-index:3;pointer-events:none;background:var(--tint);box-shadow:0 10px 24px #000a}.line.missed{opacity:.6}
  .thing{display:flex;align-items:center;gap:10px;min-height:44px;min-width:0;padding:3px 6px 3px 0;line-height:1.25;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overflow-wrap:anywhere}.thing i{width:5px;align-self:stretch;margin:4px 0;border-radius:4px;flex:none}
  .plus{width:44px;height:44px;flex:none;text-align:center;font-size:26px;color:var(--soft);border-radius:10px}.arrow{width:52px;height:48px;font-size:30px;text-align:center;color:var(--soft)}.plus:hover,.arrow:hover{color:var(--ink)}
  .big{flex-direction:column;align-items:stretch;padding:12px;position:relative}.big .date{width:auto;display:flex;justify-content:space-between;padding-right:34px;align-items:baseline}.big .plus{position:absolute;right:2px;top:0}.big .lines{flex:none}.big .line{flex-wrap:wrap}
</style>
