<script lang="ts">
  import Body from '../ui/Body.svelte';
  import Page from '../ui/Page.svelte';
  import { gymNow, once } from '../lib/actions';
  import { uses } from '../lib/body';
  import { ago, daysAgo } from '../lib/dates';
  import { exercise, fmtSet, gymMachines, letter, machineNo, perMachine } from '../lib/lifting';
  import { go, router } from '../lib/router.svelte';
  import { newId, store } from '../lib/store.svelte';
  import type { Gym, Machine } from '../lib/types';
  const d = $derived(store.data), now = $derived(gymNow()); let name = $state(''), q = $state('');
  /** Which one is open is in the address, so it still is when you come back from a machine */
  const open = $derived(router.route.query.get('g')), show = (id?: string) => { q = ''; go(id ? `gyms?g=${id}` : 'gyms', true); };
  const machines = (g: Gym) => d.machines.filter((m) => m.gymId == g.id && perMachine(exercise(d, m.exerciseId)));
  /** Why it has to stay, or nothing when it can be removed */
  const stays = (g: Gym) => { const ids = new Set(d.machines.filter((m) => m.gymId == g.id).map((m) => m.id)), n = d.workouts.filter((w) => w.gymId == g.id).length; return n ? `${n} ${n == 1 ? 'workout was' : 'workouts were'} done there` : d.sets.some((s) => s.machineId && ids.has(s.machineId)) ? 'sets are logged on its machines' : ''; };
  /** g is fixed here. Never work with "the open one" here: it changes on the way. */
  async function drop(g: Gym) { const only = d.exercises.filter((e) => e.gymId == g.id), ms = d.machines.filter((m) => m.gymId == g.id).map((m) => m.id); show(); await store.remove({ gyms: [g.id], machines: ms }, `${g.name} removed`, () => void store.put('exercises', only)); await store.put('exercises', only.map((e) => ({ ...e, gymId: undefined }))); }
  const add = once(async () => { const n = name.trim(); if (!n) return; if (d.gyms.some((g) => g.name.toLowerCase() == n.toLowerCase())) { store.say(`${n} is already here`); return; } const g: Gym = { id: newId(), name: n }; await store.put('gyms', g); name = ''; if (d.gyms.length == 1) await store.set('gymId', g.id); show(g.id); });
  const what = (m: Machine) => m.unit == 'letter' ? `letters ${letter(m.from)}–${letter(m.to)}` : m.unit == 'block' ? `blocks ${m.from}–${m.to}` : m.unit == 'lb' ? 'pounds' : 'kilos';
</script>
<Page title="Gyms" back="exercises">
  <p class="soft sm">Only for <b>machines</b>, because they are different from gym to gym. Barbells, dumbbells and body weight are the same everywhere.</p>
  {#each d.gyms as g (g.id)}{const ms = $derived(machines(g))}{const on = $derived(open == g.id)}{const why = $derived(on ? stays(g) : '')}
    <div class={['card stack', on && 'on']}><button class="row" style="width:100%;text-align:left" aria-expanded={on} onclick={() => show(on ? undefined : g.id)}><span class="grow"><b>{g.name}</b><br><span class="soft sm">{ms.length == 1 ? '1 machine' : ms.length ? `${ms.length} machines` : 'No machines yet'}</span></span>{#if g.id == now && d.gyms.length > 1}<span class="tag">You are here</span>{/if}<span class="soft">{on ? '⌃' : '⌄'}</span></button>
      {#if on}{const parts = $derived(gymMachines(d, g.id, q))}
        {#if ms.length > 7}<label class="fld"><input type="search" placeholder="Find a machine" aria-label="Find a machine" bind:value={q}></label>{/if}
        {#each parts as [part, l] (part)}<div><div class="row sb part"><b class="acc">{part}</b><span class="soft sm">{l.length}</span></div>
          {#each l as { m, e, best, last } (m.id)}<a class="li" href="#/machines/{e.id}?m={m.id}"><Body use={uses(e)} h={58} /><span class="grow"><b>{e.name}</b>{#if m.label}&nbsp;<span class="tag">{machineNo(m)}</span>{/if}<br><span class="soft sm">{what(m)}{last ? ` · ${ago(daysAgo(last, store.now))}` : ''}</span></span><span class="end">{#if best}<span class="soft sm">Best</span><br><b>{fmtSet(best, e)}</b>{:else}<span class="soft sm">Not used yet</span>{/if}</span></a>{/each}</div>
        {:else}{#if ms.length}<p class="soft sm">No machine here has that name</p>{/if}{/each}
        <button class="btn s" onclick={() => go(`pick/gym/${g.id}`)}>+ Add a machine</button>
        {#if g.id != now}<button class="btn s" onclick={() => store.set('gymId', g.id)}>I am here now</button>{/if}
        <label class="fld"><span class="soft">Name</span><input style="text-align:right" value={g.name} onchange={(e) => { const v = e.currentTarget.value.trim(); if (v) void store.put('gyms', { ...g, name: v }); else e.currentTarget.value = g.name; }}></label>
        {#if why}<p class="soft sm">It cannot be removed, because {why}.</p>{:else}<button class="btn s" onclick={() => drop(g)}>Remove {g.name}{ms.length ? ` and its ${ms.length == 1 ? 'machine' : `${ms.length} machines`}` : ''}</button>{/if}{/if}</div>{/each}
  <form class="row g8" onsubmit={(e) => { e.preventDefault(); void add(); }}><label class="fld grow"><input aria-label="Name of a new gym" placeholder={d.gyms.length ? 'Name of another gym' : 'Name of your gym'} bind:value={name}></label><button class="btn p s" disabled={!name.trim()}>Add</button></form>
  <p class="soft sm">You can also leave this empty. A machine is added by itself the first time you log it.</p>
</Page>
<style>.part{border-bottom:1px solid var(--line);padding:6px 0}.end{text-align:right;white-space:nowrap}</style>
