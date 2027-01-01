<script lang="ts">
  import Body from '../ui/Body.svelte';
  import Page from '../ui/Page.svelte';
  import { editItem } from '../lib/actions';
  import { muscleName, uses } from '../lib/body';
  import { short, ymd } from '../lib/dates';
  import { active, best, exercise, fmtSet, fmtSets, lastTime, machineName, moreWeight, perMachine, setsOf, supersetName } from '../lib/lifting';
  import { go, router } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  let { i, wid }: { i: number; wid?: string } = $props();
  const d = $derived(store.data), w = $derived(wid ? d.workouts.find((x) => x.id == wid) : active(d)), it = $derived(w?.items[i]), e = $derived(exercise(d, it?.exerciseId ?? '')), last = $derived(w && it ? lastTime(d, w, it) : undefined), b = $derived(best(d, e, 'single', 1, { machineId: perMachine(e) ? it?.machineId ?? '-' : undefined })), sets = $derived(w && it ? setsOf(d, w.id, it.exerciseId) : []), more = $derived(w && it ? moreWeight(d, store.settings, e.id, { now: store.now, machineId: it.machineId, goal: it.goal, notIn: w.id }) : undefined);
  async function out() { const was = w!, name = e.name, item = was.items[i]!, back = () => { const now = store.data.workouts.find((x) => x.id == was.id); if (now && !now.end && !now.items.some((x) => x.exerciseId == item.exerciseId)) void store.put('workouts', { ...now, items: now.items.toSpliced(i, 0, item) }); }; await store.put('workouts', { ...was, items: was.items.filter((_, k) => k != i) }); store.say(`${name} is out of this workout`, back); go('workout', true); }
</script>
{#if !w || !it}<Page title="Not here any more" back="lift"><p></p></Page>{:else}
<Page title={e.name} back="workout">
  <div class="row" style="justify-content:center"><Body use={uses(e)} h={200} which="both" /></div>
  {#if last}<a class="card row" href="#/w/{last.workout.id}"><span class="grow"><b>Last time, {short(ymd(last.workout.start))}</b><br><span class="soft sm">{fmtSets(last.sets, e)}</span></span><span class="soft">›</span></a>{/if}
  <a class="card row" href="#/progress/{e.id}{it.machineId ? `?m=${it.machineId}` : ''}"><span class="grow"><b>Best set</b><br><span class="soft sm">{b ? short(ymd(b.set.at)) : 'Nothing yet'}{perMachine(e) && it.machineId ? `, ${machineName(d.machines.find((m) => m.id == it!.machineId), d)}` : ''}</span></span><b>{b ? fmtSet(b.set, e) : '–'}</b><span class="soft">›</span></a>
  <a class="card row" href="#/ex/{e.id}"><span class="grow"><b>{e.main.map(muscleName).join(', ') || 'No muscles chosen'}</b>{#if e.help.length}<br><span class="soft sm">Helps: {e.help.join(', ')}</span>{/if}</span><span class="soft">Edit ›</span></a>
  {#if more}<a class="card row" href="#/why/{e.id}?i={i}{wid ? `&w=${wid}` : ''}"><span class="grow"><b>More weight?</b><br><span class="soft sm">{more.ready ? 'Ready' : 'Not yet. See what is missing'}</span></span><span class="soft">›</span></a>{/if}
  {#if w.items.length > 1}<a class="card row" href="#/superset/w/{w.id}?x={e.id}"><span class="grow"><b>{supersetName(w.items, i) || 'Superset'}</b><br><span class="soft sm">{supersetName(w.items, i) ? 'See or change it' : 'Do it in turn with another exercise'}</span></span><span class="soft">›</span></a>{/if}
  <label><span class="lab">Note</span><textarea class="fld" rows={Math.min(14, Math.max(2, (e.note ?? '').split('\n').length + 2))} placeholder="For example the height of the rack" value={e.note ?? ''} onchange={(ev) => { const own = d.exercises.find((x) => x.id == e.id) ?? e; void store.put('exercises', { ...own, note: ev.currentTarget.value.trim() || undefined }); }}></textarea></label>
  {#if !wid}<div class="row"><button class="btn s grow" onclick={() => go(`swap/${i}`)}>Swap exercise</button>{#if it.skipped}<button class="btn s grow" onclick={() => { void editItem(w!, i, { skipped: false }); router.back('workout'); }}>Do it after all</button>{:else if !sets.length}<button class="btn s grow" onclick={async () => { await editItem(w!, i, { skipped: true }); go('workout', true); }}>Skip today</button>{/if}</div>{#if !sets.length}<button class="btn s" onclick={out}>Take it out of this workout</button>{/if}{/if}
</Page>{/if}
