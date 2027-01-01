<script lang="ts">
  import Figure from '../ui/Figure.svelte';
  import Nums from '../ui/Nums.svelte';
  import Page from '../ui/Page.svelte';
  import { once } from '../lib/actions';
  import { dayLong, ymd } from '../lib/dates';
  import { fmtSet, gains, muscles, num, repsOf, setsOf, volume } from '../lib/lifting';
  import { go } from '../lib/router.svelte';
  import { newId, store } from '../lib/store.svelte';
  let { id }: { id: string } = $props(); const d = $derived(store.data), w = $derived(d.workouts.find((x) => x.id == id)), sets = $derived(setsOf(d, id)), g = $derived(w ? gains(d, w) : []), rec = $derived(g.filter((x) => x.record).length), v = $derived(volume(d, sets)), mins = $derived(w ? Math.max(1, Math.round(((w.end ?? Date.now()) - w.start) / 60000)) : 0);
  let name = $state('');
  const keep = once(async () => { const n = name.trim(); if (!n || !w) return; const t = { id: newId(), name: n, color: '', order: Math.max(-1, ...d.trainings.map((x) => x.order)) + 1, items: w.items.filter((i) => sets.some((s) => s.exerciseId == i.exerciseId)).map((i) => ({ exerciseId: i.exerciseId, goal: sets.filter((s) => s.exerciseId == i.exerciseId).map(repsOf), ...(i.group && { group: i.group }) })) }; await store.put('trainings', t); await store.put('workouts', { ...w, name: n, trainingId: t.id, items: w.items.map((i) => ({ ...i, goal: t.items.find((x) => x.exerciseId == i.exerciseId)?.goal ?? i.goal })) }); store.say(`${n} is saved as a training`); });
</script>
{#snippet foot()}<button class="btn p" onclick={() => go('', true)}>Done</button>{/snippet}
{#if !w}<Page title="Not here any more" back=""><p></p></Page>{:else}
<Page title="{w.name} is done" {foot}>
  <p class="soft" style="margin-top:-8px">{dayLong(ymd(w.start))}, {mins} {mins == 1 ? 'minute' : 'minutes'}</p>
  <Figure h={236} which="both" colors={Object.fromEntries(muscles(d, sets).map((m) => [m, 'var(--acc)']))} />
  <Nums items={[[sets.length, sets.length == 1 ? 'set' : 'sets'], ...(v ? [[num(Math.round(v)), 'kg in total'] as [string, string]] : []), ...(rec ? [[rec, rec == 1 ? 'new record' : 'new records'] as [number, string]] : [])]} />
  {#if !w.trainingId}<form class="card on" onsubmit={(e) => { e.preventDefault(); void keep(); }}><h2>Do this again?</h2><p class="soft" style="margin:4px 0 12px">Save it as a training, and next time it is one tap with today’s weights filled in.</p><label class="fld"><input aria-label="Name of the training" placeholder="Name, for example Full body" bind:value={name}></label><button class="btn p" style="width:100%;margin-top:12px" disabled={!name.trim()}>Save as a training</button></form>{/if}
  {#each g as x}<a class="card row" href="#/progress/{x.e.id}"><span class="grow"><b>{x.e.name}</b>{#if x.record}<br><span class="acc sm">Record: {fmtSet(x.record, x.e)}</span>{/if}</span><b style={x.up ? '' : 'font-weight:400'} class={[!x.up && 'soft']}>{x.text}{x.up && x.e.less && x.text.startsWith('−') ? ' help' : ''}</b></a>{/each}
</Page>{/if}
