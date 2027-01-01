<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Seg from '../ui/Seg.svelte';
  import Sortable from '../ui/Sortable.svelte';
  import Stepper from '../ui/Stepper.svelte';
  import Switch from '../ui/Switch.svelte';
  import { once, removePlanned, startTraining } from '../lib/actions';
  import { hms } from '../lib/dates';
  import { exercise, fmtGoal, history, machineName, supersetName } from '../lib/lifting';
  import { go, router } from '../lib/router.svelte';
  import { newId, store } from '../lib/store.svelte';
  import type { Training } from '../lib/types';
  let { id }: { id: string } = $props(); let open = $state<string>(), sameAll = $state(true);
  const d = $derived(store.data), t = $derived(d.trainings.find((x) => x.id == id)), save = (c: Partial<Training>) => store.put('trainings', { ...t!, ...c }), it = $derived(t?.items.find((i) => i.exerciseId == open)), oe = $derived(open ? exercise(d, open) : undefined), last = $derived(open ? history(d, open)[0] : undefined), time = $derived(oe?.count == 'time');
  const goal = (g: number[]) => save({ items: t!.items.map((i) => i.exerciseId == open ? { ...i, goal: g } : i) });
  /** The box opens right under the exercise. Close to the bottom, the page follows. */
  const intoView = (el: HTMLElement) => el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  function show(x: string, g: number[]) { open = open == x ? undefined : x; sameAll = g.every((r) => r == g[0]); }
  const copy = once(async () => { const n: Training = { ...t!, id: newId(), name: `${t!.name} 2`, order: Math.max(...d.trainings.map((x) => x.order)) + 1, plan: undefined }; await store.put('trainings', n); go(`training/${n.id}`, true); store.say(`${n.name} is a copy`); });
  async function del() { const gone = id, name = t!.name; router.back('lift'); await removePlanned('trainings', gone, `${name} removed. Your old workouts stay`); }
</script>
{#snippet right()}<button class="btn p s" onclick={() => router.back('lift')}>Done</button>{/snippet}
{#if !t}<Page title="Not here any more" back="lift"><p></p></Page>{:else}
<Page title="Edit {t.name}" back="lift" {right}>
  <label class="fld"><span class="soft">Name</span><input style="text-align:right" value={t.name} onfocus={(e) => e.currentTarget.select()} onchange={(e) => { const v = e.currentTarget.value.trim(); if (v) void save({ name: v }); else e.currentTarget.value = t!.name; }}></label>
  <Switch on={!!t.free} label="No fixed reps or exercises" text="You write what you do. New exercises in a workout stay here." onchange={(free) => { open = undefined; void save({ free }); }} />
  {#if t.items.length}<p class="soft sm">Drag ≡ to change the order.{t.free ? '' : ' Tap the reps to change them.'}</p>{/if}
  <Sortable items={t.items} key={(i) => i.exerciseId} name={(i) => exercise(d, i.exerciseId).name} onorder={(items) => save({ items })}>{#snippet row(i)}{const e = $derived(exercise(d, i.exerciseId))}{const planned = $derived(t!.plan?.on && t!.plan.exerciseIds.includes(i.exerciseId))}<a class="grow" style="padding:9px 0" href="#/progress/{e.id}"><b>{e.name}</b>{#if supersetName(t!.items, t!.items.indexOf(i))}<br><span class="acc sm">{supersetName(t!.items, t!.items.indexOf(i))}</span>{/if}{#if d.machines.some((m) => m.id == i.machineId)}<br><span class="soft sm">{machineName(d.machines.find((m) => m.id == i.machineId), d)}</span>{/if}</a>{#if t!.free}{:else if planned}<a class="pill" href="#/plan/{id}">{fmtGoal(t!.plan!.steps[t!.plan!.step]!)} ↻</a>{:else}<button class={['pill', open == i.exerciseId && 'on']} aria-label="Goal for {e.name}" onclick={() => show(i.exerciseId, i.goal)}>{fmtGoal(i.goal, e.count == 'time')} <span aria-hidden="true">{open == i.exerciseId ? '⌃' : '⌄'}</span></button>{/if}<button aria-label="Remove {e.name}" style="padding:8px 4px" onclick={() => { const tid = id, item = i, at = t!.items.indexOf(i), name = e.name; void save({ items: t!.items.filter((x) => x.exerciseId != i.exerciseId) }); store.say(`${name} removed`, () => { const now = store.data.trainings.find((x) => x.id == tid); if (now && !now.items.some((x) => x.exerciseId == item.exerciseId)) void store.put('trainings', { ...now, items: now.items.toSpliced(at, 0, item) }); }); }}>✕</button>{/snippet}
  {#snippet below(i)}{#if it && oe && i.exerciseId == open}<div class="card on stack goal" {@attach intoView}><div class="row sb"><b>Goal for {oe.name}</b><button class="btn p s" onclick={() => { open = undefined; }}>Done</button></div><Seg label="Kind of goal" options={[[true, 'Same in every set'], [false, 'Set by set']]} bind:value={sameAll} onchange={(v) => { if (v) void goal(it!.goal.map(() => it!.goal[0] ?? 8)); }} />
    {#if sameAll}<Stepper label="Sets" size={36} value={it.goal.length} min={0} max={20} onchange={(n) => goal(Array.from({ length: n }, () => it!.goal[0] ?? (time ? 30 : 8)))} />{#if it.goal.length}<Stepper label={time ? 'Seconds' : 'Reps'} size={36} min={1} max={time ? 3600 : 200} step={time ? 5 : 1} value={it.goal[0]!} onchange={(r) => goal(it!.goal.map(() => r))} />{/if}
    {:else}{#each it.goal as r, k}<Stepper label="Set {k + 1}{last?.sets[k]?.weight ? `, last time ${last.sets[k]!.weight} ${last.sets[k]!.unit}` : ''}" unit={time ? 'seconds' : 'reps'} size={36} min={1} max={time ? 3600 : 200} step={time ? 5 : 1} value={r} onchange={(v) => goal(it!.goal.with(k, v))} />{/each}<div class="row"><button class="btn s grow" onclick={() => goal([...it!.goal, it!.goal.at(-1) ?? 8])}>+ Set</button><button class="btn s grow" disabled={!it.goal.length} onclick={() => goal(it!.goal.slice(0, -1))}>− Set</button></div>{/if}
    <p class="soft sm">The weight is not part of the goal. It comes from the same set last time.</p></div>{/if}{/snippet}</Sortable>
  <button class={['btn', !t.items.length && 'p']} onclick={() => go(`pick/training/${id}`)}>+ Add exercises</button>
  {#if t.items.length > 1}<a class="card row" href="#/superset/t/{id}"><span class="grow"><b>Supersets</b><br><span class="soft sm">Exercises you do in turn, with the rest after each round</span></span><span class="soft">›</span></a>{/if}
  {#if t.items.length && !t.free}<a class="card row" href="#/plan/{id}"><span class="grow"><b>Rep plan</b><br><span class="soft sm">Change the reps after some workouts</span></span><span class="soft">{t.plan?.on ? 'On' : 'Off'} ›</span></a>{/if}
  <a class="card row" href="#/rest-settings"><b class="grow">Rest</b><span class="soft">{t.rest == null ? 'As normal' : t.rest ? hms(t.rest) : 'Off'} ›</span></a>
  {#if t.items.length || t.free}<button class="btn p" onclick={() => startTraining(t!)}>Start {t.name}</button>{/if}
  <div class="row"><button class="btn s grow" onclick={copy}>Copy it</button><button class="btn s grow" onclick={del}>Delete it</button></div>
</Page>{/if}
<style>.goal{margin-top:8px;scroll-margin:16px 0 calc(96px + env(safe-area-inset-bottom))}</style>
