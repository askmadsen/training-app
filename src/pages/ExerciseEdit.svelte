<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Stepper from '../ui/Stepper.svelte';
  import ExForm from './ExForm.svelte';
  import { saveExercise } from '../lib/actions';
  import { hms } from '../lib/dates';
  import { exercise, perMachine, setsFor, step } from '../lib/lifting';
  import { go, router } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import type { Block, Exercise } from '../lib/types';
  let { id }: { id: string } = $props(); const d = $derived(store.data), e = $derived(exercise(d, id)), n = $derived(setsFor(d, id).length), edit = (c: Partial<Exercise>) => void saveExercise({ ...e, ...c, own: e.own }), ms = $derived(d.machines.filter((m) => m.exerciseId == id));
  const uses = $derived(d.trainings.filter((t) => t.items.some((i) => i.exerciseId == id))), doing = $derived(d.workouts.some((w) => !w.end && w.items.some((i) => i.exerciseId == id)));
  /** Also its machines, and its places on the front page */
  async function drop() { const { lifts, phone, pc } = store.settings, here = (b: Block) => b.kind == 'exercise' && b.ref == id, back = () => { void store.set('lifts', lifts); void store.set('phone', phone); void store.set('pc', pc); }, shown = lifts.some((l) => l.exerciseId == id) || phone.some(here) || pc.some(here); await store.remove({ exercises: [id], machines: ms.map((m) => m.id) }, `${e.name} removed`, shown ? back : undefined); if (shown) { await store.set('lifts', lifts.filter((l) => l.exerciseId != id)); await store.set('phone', phone.filter((b) => !here(b))); await store.set('pc', pc.filter((b) => !here(b))); } router.back('exercises'); }
</script>
<Page title={e.name} back="exercises">
  <label><span class="lab">Name</span><span class="fld"><input value={e.name} onchange={(x) => { const v = x.currentTarget.value.trim(); if (v) edit({ name: v }); else x.currentTarget.value = e.name; }}></span></label>
  <ExForm {e} locked={n > 0} onchange={edit} />
  {#if perMachine(e)}<a class="card row" href="#/machines/{id}"><span class="grow"><b>Machines</b><br><span class="soft sm">{ms.length ? `${ms.length} set up` : 'Set up when you log the first set'}</span></span><span class="soft">›</span></a>
  {:else if e.count != 'time'}<div class="card"><Stepper label="− and + change" size={34} step={.25} min={.25} max={50} unit={e.unit ?? 'kg'} value={step(e, e.unit ?? 'kg')} onchange={(v) => edit({ step: v })} /></div>{/if}
  {#if e.count != 'time'}<a class="card row" href="#/rule/{id}"><span class="grow"><b>More weight</b><br><span class="soft sm">{e.more ? 'Own rule' : 'As for all exercises'}</span></span><span class="soft">›</span></a>{/if}
  <a class="card row" href="#/rest-settings"><b class="grow">Rest</b><span class="soft">{e.rest == null ? 'As normal' : e.rest ? hms(e.rest) : 'Off'} ›</span></a>
  <label><span class="lab">Note</span><textarea class="fld" rows="2" placeholder="Shown when you log it" value={e.note ?? ''} onchange={(x) => edit({ note: x.currentTarget.value.trim() || undefined })}></textarea></label>
  <div class="row"><a class="btn s grow" href="#/progress/{id}">Progress</a><button class="btn s grow" onclick={() => go(`join/${id}`)}>Join with another</button></div>
  {#if e.own && !n && !uses.length && !doing}<button class="btn s" onclick={drop}>Remove</button>{:else if e.own}<p class="soft sm">It cannot be removed, because it is {n ? `in ${n} ${n == 1 ? 'set' : 'sets'}` : uses[0] ? `in ${uses[0].name}` : 'in the workout you are doing'}. Two names for the same thing? Join them.</p>{/if}
</Page>
