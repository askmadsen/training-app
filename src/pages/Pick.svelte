<script lang="ts">
  import ExRow from '../ui/ExRow.svelte';
  import Page from '../ui/Page.svelte';
  import { picked } from './picking';
  import { gymNow } from '../lib/actions';
  import { allExercises, search } from '../lib/exercises';
  import { active, best, fmtSet, fmtSets, history, machineName, perMachine, setsFor } from '../lib/lifting';
  import { go, router } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import type { Exercise, Machine } from '../lib/types';
  let { to }: { to: string[] } = $props(); let added = $state<string[]>([]); let q = $state(router.route.query.get('q') ?? ''), f = $state('All'), n = $state(30);
  const d = $derived(store.data), browse = $derived(!to.length), used = $derived(new Set(d.sets.map((s) => s.exerciseId))), gym = $derived(gymNow()), all = $derived(allExercises(d.exercises).filter((e) => to[0] != 'gym' || perMachine(e)).filter((e) => !e.gymId || !perMachine(e) || browse || to[0] == 'gym' || to[0] == 'training' || !gym || e.gymId == gym || !d.gyms.some((g) => g.id == e.gymId))), taken = $derived(new Set(to[0] == 'workout' || to[0] == 'swap' ? active(d)?.items.map((i) => i.exerciseId) : to[0] == 'training' ? d.trainings.find((t) => t.id == to[1])?.items.map((i) => i.exerciseId) : to[0] == 'gym' ? d.machines.filter((m) => m.gymId == to[1]).map((m) => m.exerciseId) : []));
  const fits = (e: Exercise) => f == 'All' || (f == 'Mine' ? used.has(e.id) || e.own || d.machines.some((m) => m.exerciseId == e.id) : f == 'Machine' ? perMachine(e) && e.equip == 'machine' : f == 'Body weight' ? e.equip == 'body' : e.equip == f.toLowerCase()), found = $derived(search(q, all.filter((e) => fits(e) && !shown.has(e.id))).toSorted((a, b) => q ? 0 : a.name < b.name ? -1 : 1)), most = $derived(all.filter((e) => used.has(e.id)).sort((a, b) => setsFor(d, b.id).length - setsFor(d, a.id).length));
  /** The machines you have added yourself. A training can have them from every gym, a workout only from the gym it is in. */
  const here = $derived(to[0] == 'old' ? d.workouts.find((w) => w.id == to[1])?.gymId : active(d)?.gymId ?? gym), listed = $derived(['training', 'workout', 'swap', 'old'].includes(to[0] ?? '') ? d.machines.filter((m) => many || m.gymId == here).map((m) => ({ m, e: all.find((e) => e.id == m.exerciseId) })).filter((x): x is { m: Machine; e: Exercise } => !!x.e && perMachine(x.e)) : []);
  const own = $derived(listed.filter(({ m, e }) => fits(e) && q.toLowerCase().split(/\s+/).every((w) => `${e.name} ${e.main.join(' ')} ${machineName(m, d)}`.toLowerCase().replace(/-/g, ' ').includes(w.replace(/-/g, ' ')))).sort((a, b) => +(b.m.gymId == gym) - +(a.m.gymId == gym) || (a.e.name < b.e.name ? -1 : 1))), shown = $derived(new Set(own.map((x) => x.e.id)));
  const text = (e: Exercise) => { const h = history(d, e.id)[0]; if (h && !browse) return fmtSets(h.sets, e); const b = browse && best(d, e); return b ? `Best ${fmtSet(b.set, e)}` : [e.main.map((m) => m[0]!.toUpperCase() + m.slice(1)).join(', '), e.equip == 'body' ? e.count == 'body' ? 'body weight, or with extra kilos' : 'body weight' : e.equip].filter(Boolean).join(' · '); };
  /** For a training you can choose several. Tap one you just added again to take it out. */
  const many = $derived(to[0] == 'training'), t = $derived(many ? d.trainings.find((x) => x.id == to[1]) : undefined);
  async function choose(e: Exercise, m?: Machine) {
    if (!many || !t) return picked(e, to, router.route.query.has('always'), false, m?.id); const it = t.items.find((i) => i.exerciseId == e.id);
    if (it && m && it.machineId != m.id) { q = ''; if (!added.includes(e.id)) added = [...added, e.id]; return store.put('trainings', { ...t, items: t.items.map((i) => i == it ? { ...i, machineId: m.id } : i) }); }
    if (added.includes(e.id)) { added = added.filter((x) => x != e.id); return store.put('trainings', { ...t, items: t.items.filter((i) => i.exerciseId != e.id) }); } if (taken.has(e.id)) return; added = [...added, e.id]; q = ''; return picked(e, to, false, true, m?.id); }
  const create = () => go(`new/${to.join('/')}?q=${encodeURIComponent(q.trim())}${router.route.query.has('always') ? '&always' : ''}`);
</script>
{#snippet right()}{#if browse}<button class="btn s" onclick={() => go('gyms')}>Gyms</button>{/if}{/snippet}
{#snippet done()}<button class="btn p" onclick={() => router.back(`training/${to[1]}`)}>Done{t?.items.length ? `, ${t.items.length} ${t.items.length == 1 ? 'exercise' : 'exercises'}` : ''}</button>{/snippet}
{#snippet machines()}{#if own.length}<h2>Your machines</h2>{#each own as { m, e } (m.id)}{const on = $derived(t ? t.items.some((i) => i.exerciseId == e.id && i.machineId == m.id) : taken.has(e.id))}<ExRow {e} name={e.name} text={machineName(m, d)} onclick={() => choose(e, m)}>{#snippet right()}{#if on && many}<span class="ck on" role="img" aria-label="Added">✓</span>{:else if on || t?.items.some((i) => i.exerciseId == e.id && !d.machines.some((x) => x.id == i.machineId))}<span class="tag">Already in</span>{/if}{/snippet}</ExRow>{/each}{/if}{/snippet}
{#snippet row(e: Exercise, most = false)}<ExRow {e} text={text(e)} onclick={() => choose(e)}>{#snippet right()}{#if added.includes(e.id)}<span class="ck on" role="img" aria-label="Added">✓</span>{:else if taken.has(e.id)}<span class="tag">Already in</span>{:else if used.has(e.id) && !browse && !most}<span class="tag">Yours</span>{/if}{/snippet}</ExRow>{/snippet}
<Page title={browse ? 'Exercises' : to[0] == 'workout' && !active(d)?.items.length ? 'What are you doing?' : many ? 'Add exercises' : to[0] == 'gym' ? 'Which machine?' : 'Add an exercise'} foot={many ? done : undefined} back={browse ? 'lift' : to[0] == 'training' ? `training/${to[1]}` : to[0] == 'gym' ? `gyms?g=${to[1]}` : to[0] ?? ''} {right}>
  <label class="fld"><input type="search" placeholder="Search, or write a new name" aria-label="Search" bind:value={q} oninput={() => { n = 30; }}></label>
  {#if many && !q && f == 'All'}{@render machines()}{/if}
  {#if !q && f == 'All' && most.length && !browse}<h2>You use these most</h2>{#each most.slice(0, 8) as e (e.id)}{@render row(e, true)}{/each}{/if}
  {#if !many && !q && f == 'All'}{@render machines()}{/if}{#if !q && f == 'All' && !browse && (most.length || own.length)}<h2>All exercises</h2>{/if}
  <div class="pills">{#each to[0] == 'gym' ? ['All', 'Mine', 'Machine', 'Cable'] : ['All', 'Mine', 'Barbell', 'Dumbbell', 'Machine', 'Cable', 'Body weight'] as x}<button class={['pill', f == x && 'on']} aria-pressed={f == x} onclick={() => { f = x; n = 30; }}>{x}</button>{/each}</div>
  {#if q || f != 'All'}{@render machines()}{#if own.length && found.length}<h2>All exercises</h2>{/if}{/if}
  {#each found.slice(0, n) as e (e.id)}{@render row(e)}{/each}
  {#if found.length > n}<button class="btn s" onclick={() => { n += 60; }}>Show more</button>{/if}
  <div class="card" style="border:2px dashed var(--acc)"><b>Not here?</b><p class="soft sm" style="margin:2px 0 10px">Your gym may have something special</p><button class="btn p s" style="width:100%" onclick={create}>+ {q.trim() ? `Create “${q.trim()}”` : 'New exercise'}</button></div>
</Page>
