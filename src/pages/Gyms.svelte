<script lang="ts">
  import Page from '../ui/Page.svelte';
  import { gymNow } from '../lib/actions';
  import { exercise, letter, num, perMachine } from '../lib/lifting';
  import { newId, store } from '../lib/store.svelte';
  import type { Gym } from '../lib/types';
  const d = $derived(store.data), now = $derived(gymNow()); let open = $state<string>(), sel = $derived(d.gyms.find((g) => g.id == (open ?? now))), edit = (g: Gym, c: Partial<Gym>) => store.put('gyms', { ...g, ...c });
  async function add() { const g: Gym = { id: newId(), name: d.gyms.length ? `Gym ${d.gyms.length + 1}` : 'My gym' }; await store.put('gyms', g); open = g.id; if (d.gyms.length == 1) await store.set('gymId', g.id); }
</script>
{#snippet right()}<button class="btn p s" onclick={add}>+ New</button>{/snippet}
<Page title="Gyms" back="exercises" {right}>
  {#each d.gyms as g (g.id)}{const n = $derived(d.machines.filter((m) => m.gymId == g.id).length)}<button class={['card row', sel?.id == g.id && 'on']} onclick={() => { open = g.id; }}><span class="grow"><b>{g.name}</b><br><span class="soft sm">{n == 1 ? '1 machine' : `${n} machines`} set up</span></span>{#if g.id == now}<span class="tag">Now</span>{/if}</button>{:else}<p class="soft">You never have to fill this in. It is learned when you log a machine. More than one gym? Add them here, and choose which one you are in when you start.</p>{/each}
  {#if sel}{const g = $derived(sel)}{const ms = $derived(d.machines.filter((m) => m.gymId == g.id))}<label class="fld"><span class="soft">Name</span><input style="text-align:right" value={g.name} onchange={(e) => { const v = e.currentTarget.value.trim(); if (v) void edit(g, { name: v }); }}></label>
    {#if g.id != now}<button class="btn s" onclick={() => store.set('gymId', g.id)}>I am here now</button>{/if}
    <h2>What {g.name} has</h2><label class="fld"><span class="soft">Bars</span><input style="text-align:right" placeholder="20, 15 and 10 kg" value={g.bars ?? ''} onchange={(e) => edit(g, { bars: e.currentTarget.value.trim() || undefined })}></label><label class="fld"><span class="soft">Dumbbells</span><input style="text-align:right" placeholder="2 to 50 kg" value={g.dumbbells ?? ''} onchange={(e) => edit(g, { dumbbells: e.currentTarget.value.trim() || undefined })}></label>
    {#each ms as m}{const e = $derived(exercise(d, m.exerciseId))}{#if perMachine(e)}<a class="card row" href="#/machines/{e.id}?m={m.id}"><span class="grow"><b>{e.name}{m.label ? `, ${/^\d/.test(m.label) ? 'no. ' : ''}${m.label}` : ''}</b></span><span class="soft sm">{m.unit == 'letter' ? `letters ${letter(m.from)}–${letter(m.to)}` : m.unit == 'block' ? `blocks ${m.from}–${m.to}` : `${m.unit == 'lb' ? 'pounds' : 'kilos'}, steps of ${num(m.step)}`} ›</span></a>{/if}{/each}
    {#if !ms.length && !d.workouts.some((w) => w.gymId == g.id)}<button class="btn s" onclick={() => { open = undefined; void store.remove({ gyms: [g.id] }, `${g.name} removed`); }}>Remove {g.name}</button>{/if}{/if}
</Page>
