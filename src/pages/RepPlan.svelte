<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Seg from '../ui/Seg.svelte';
  import Sortable from '../ui/Sortable.svelte';
  import Stepper from '../ui/Stepper.svelte';
  import Switch from '../ui/Switch.svelte';
  import { exercise, planState } from '../lib/lifting';
  import { store } from '../lib/store.svelte';
  import type { RepPlan, Training } from '../lib/types';
  let { id }: { id: string } = $props(); const d = $derived(store.data), t = $derived(d.trainings.find((x) => x.id == id)), START = $derived<RepPlan>({ on: false, exerciseIds: (t?.items ?? []).filter((i) => exercise(d, i.exerciseId).count != 'time').map((i) => i.exerciseId), steps: [[12, 10, 8], [10, 8, 6], [8, 6, 4]], every: 6, count: 'training', also: d.trainings.filter((x) => x.id != id && x.plan?.also?.includes(id)).map((x) => x.id), auto: false, wait: true, step: 0, since: Date.now() }), p = $derived(t?.plan ?? START), st = $derived(t ? planState(d, t, store.now) : undefined);
  const save = (c: Partial<RepPlan>) => store.put('trainings', { ...t!, plan: { ...p, ...c } }); let bad = $state(-1);
  /** Counting together goes both ways, so the other plan counts this training too */
  const others = $derived(d.trainings.filter((x) => x.id != id).toSorted((a, b) => a.order - b.order)), chosen = $derived(others.filter((x) => p.also?.includes(x.id)));
  async function together(o: Training) {
    const on = !p.also?.includes(o.id), flip = (l: string[] = [], x: string) => on ? [...new Set([...l, x])] : l.filter((y) => y != x);
    await store.put('trainings', [{ ...t!, plan: { ...p, count: 'training', also: flip(p.also, o.id) } }, ...(o.plan ? [{ ...o, plan: { ...o.plan, also: flip(o.plan.also, id) } }] : [])]);
  }
  const keyed = $derived(p.steps.map((s, i) => ({ s, i })));
  function type(i: number, v: string) { const g = v.split(/[^0-9]+/).filter(Boolean).map(Number).filter((n) => n > 0 && n <= 200); if (!g.length || g.length > 12) { bad = i; return; } bad = -1; void save({ steps: p.steps.with(i, g) }); }
</script>
{#if !t}<Page title="Not here any more" back="lift"><p></p></Page>{:else}
<Page title="Rep plan" back="training/{id}">
  <Switch on={p.on} label="Change the reps after some workouts" text={t.name} onchange={(on) => save({ on, ...(on ? { since: Date.now(), step: 0 } : {}) })} />
  {#if p.on}
    <Sortable items={keyed} key={(x) => `${x.i}-${x.s.join()}`} name={(x) => `step ${x.i + 1}`} onorder={(l) => save({ steps: l.map((x) => x.s), step: Math.max(0, l.findIndex((x) => x.i == p.step)) })}>{#snippet row({ s, i })}<span class="soft">{i + 1}</span><span class="grow"><input aria-label="Reps in step {i + 1}" class="num" style="font-size:23px;width:100%;background:none;border:0" value={s.join(', ')} onchange={(e) => type(i, e.currentTarget.value)}><span class="soft sm">{bad == i ? 'Write reps like 12, 10, 8' : i == p.step ? st?.waiting ? `Now. After the break, ${st.waiting} more ${st.waiting == 1 ? 'workout' : 'workouts'}` : `Now, ${Math.min(st?.done ?? 0, p.every)} of ${p.every} workouts done` : i == (p.step + 1) % p.steps.length ? 'Next' : i == p.steps.length - 1 ? 'Then it starts again' : ''}</span></span>{#if i == p.step}<button class="tag" disabled>Now</button>{:else}<button class="soft sm" onclick={() => save({ step: i, since: Date.now() })}>Go here</button>{/if}{#if p.steps.length > 2}<button aria-label="Remove step {i + 1}" style="padding:8px 4px" onclick={() => save({ steps: p.steps.filter((_, k) => k != i), step: i < p.step ? p.step - 1 : Math.min(p.step, p.steps.length - 2) })}>✕</button>{/if}{/snippet}</Sortable>
    <button class="btn s" onclick={() => save({ steps: [...p.steps, p.steps.at(-1)!.map((r) => Math.max(1, r - 2))] })}>+ Step</button>
    <div><span class="lab">For these exercises</span><div class="stack">{#each t.items as i}{const on = $derived(p.exerciseIds.includes(i.exerciseId))}<button class={['opt', on && 'on']} role="checkbox" aria-checked={on} onclick={() => save({ exerciseIds: on ? p.exerciseIds.filter((x) => x != i.exerciseId) : [...p.exerciseIds, i.exerciseId] })}><i></i><b>{exercise(d, i.exerciseId).name}</b></button>{/each}</div></div>
    <div class="card"><Stepper label="Change after this many workouts" size={36} min={1} max={60} value={p.every} onchange={(every) => save({ every })} /></div>
    <div><span class="lab">Which workouts count?</span><Seg label="Which workouts count?" options={[['training', others.length ? 'The ones I choose' : `Only ${t.name}`], ['all', 'All workouts']] as ['training' | 'all', string][]} value={p.count} onchange={(count) => save({ count })} />
      {#if p.count == 'training' && others.length}<div class="stack" style="margin-top:10px"><div class="opt sq on"><i></i><b class="grow">{t.name}</b><span class="soft sm">Always</span></div>{#each others as o (o.id)}{const on = $derived(!!p.also?.includes(o.id))}<button class={['opt', on && 'on']} role="checkbox" aria-checked={on} onclick={() => together(o)}><i></i><b>{o.name}</b></button>{/each}</div>
        <p class="soft sm" style="margin-top:8px">{chosen.length ? `${[t.name, ...chosen.map((x) => x.name)].join(' + ')}: ${p.every} workouts together, then the reps change.` : `Only ${t.name} counts. Tap another training to count them together.`}{#each chosen.filter((x) => !x.plan?.on) as x}{` ${x.name} has no rep plan of its own, so its reps stay the same.`}{/each}</p>{/if}</div>
    <div><span class="lab">When it is time</span><Seg label="When it is time" options={[[false, 'Ask me'], [true, 'Change by itself']]} value={p.auto} onchange={(auto) => save({ auto })} /></div>
    <Switch on={p.wait} label="Wait after a break" text="14 days away: 2 more workouts first" onchange={(wait) => save({ wait })} />
  {:else}<p class="soft">For example 12, 10, 8 for a while, then 10, 8, 6, then 8, 6, 4, and from the start again. The weights follow.</p>{/if}
</Page>{/if}
