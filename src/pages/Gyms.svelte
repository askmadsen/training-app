<script lang="ts">
  import Page from '../ui/Page.svelte';
  import { gymNow, once } from '../lib/actions';
  import { exercise, letter, num, perMachine } from '../lib/lifting';
  import { newId, store } from '../lib/store.svelte';
  import type { Gym } from '../lib/types';
  const d = $derived(store.data), now = $derived(gymNow()); let open = $state<string>(), sel = $derived(d.gyms.find((g) => g.id == (open ?? now))), edit = (g: Gym, c: Partial<Gym>) => store.put('gyms', { ...g, ...c });
  const machines = (g: Gym) => d.machines.filter((m) => m.gymId == g.id && perMachine(exercise(d, m.exerciseId)));
  /** Why it has to stay, or nothing when it can be removed */
  const stays = (g: Gym) => { const ids = new Set(d.machines.filter((m) => m.gymId == g.id).map((m) => m.id)), n = d.workouts.filter((w) => w.gymId == g.id).length; return n ? `${n} ${n == 1 ? 'workout was' : 'workouts were'} done there` : d.sets.some((s) => s.machineId && ids.has(s.machineId)) ? 'sets are logged on its machines' : ''; };
  /** g is fixed here. The chosen gym is another one as soon as `open` changes. */
  async function drop(g: Gym) { const only = d.exercises.filter((e) => e.gymId == g.id), ms = d.machines.filter((m) => m.gymId == g.id).map((m) => m.id); open = undefined; await store.remove({ gyms: [g.id], machines: ms }, `${g.name} removed`, () => void store.put('exercises', only)); await store.put('exercises', only.map((e) => ({ ...e, gymId: undefined }))); }
  const add = once(async () => { const g: Gym = { id: newId(), name: free() }; await store.put('gyms', g); open = g.id; if (d.gyms.length == 1) await store.set('gymId', g.id); });
  const free = () => { if (!d.gyms.length) return 'My gym'; let n = d.gyms.length + 1; while (d.gyms.some((g) => g.name == `Gym ${n}`)) n++; return `Gym ${n}`; };
</script>
{#snippet right()}<button class="btn p s" onclick={add}>+ New</button>{/snippet}
<Page title="Gyms" back="exercises" {right}>
  {#each d.gyms as g (g.id)}{const n = $derived(machines(g).length)}<button class={['card row', sel?.id == g.id && 'on']} onclick={() => { open = g.id; }}><span class="grow"><b>{g.name}</b><br><span class="soft sm">{n == 1 ? '1 machine' : `${n} machines`} set up</span></span>{#if g.id == now}<span class="tag">Now</span>{/if}</button>{:else}<p class="soft">You never have to fill this in. It is learned when you log a machine. More than one gym? Add them here, and choose which one you are in when you start.</p>{/each}
  {#if sel}{const g = $derived(sel)}{const ms = $derived(machines(g))}{const why = $derived(stays(g))}<label class="fld"><span class="soft">Name</span><input style="text-align:right" value={g.name} onchange={(e) => { const v = e.currentTarget.value.trim(); if (v) void edit(g, { name: v }); else e.currentTarget.value = g.name; }}></label>
    {#if g.id != now}<button class="btn s" onclick={() => store.set('gymId', g.id)}>I am here now</button>{/if}
    <h2>What {g.name} has</h2><label class="fld"><span class="soft">Bars</span><input style="text-align:right" placeholder="20, 15 and 10 kg" value={g.bars ?? ''} onchange={(e) => edit(g, { bars: e.currentTarget.value.trim() || undefined })}></label><label class="fld"><span class="soft">Dumbbells</span><input style="text-align:right" placeholder="2 to 50 kg" value={g.dumbbells ?? ''} onchange={(e) => edit(g, { dumbbells: e.currentTarget.value.trim() || undefined })}></label>
    {#each ms as m}{const e = $derived(exercise(d, m.exerciseId))}<a class="card row" href="#/machines/{e.id}?m={m.id}"><span class="grow"><b>{e.name}{m.label ? `, ${/^\d/.test(m.label) ? 'no. ' : ''}${m.label}` : ''}</b></span><span class="soft sm">{m.unit == 'letter' ? `letters ${letter(m.from)}–${letter(m.to)}` : m.unit == 'block' ? `blocks ${m.from}–${m.to}` : `${m.unit == 'lb' ? 'pounds' : 'kilos'}, steps of ${num(m.step)}`} ›</span></a>{/each}
    {#if why}<p class="soft sm">{g.name} cannot be removed, because {why}. You can give it another name.</p>{:else}<button class="btn s" onclick={() => drop(g)}>Remove {g.name}{ms.length ? ` and its ${ms.length == 1 ? 'machine' : `${ms.length} machines`}` : ''}</button>{/if}{/if}
</Page>
