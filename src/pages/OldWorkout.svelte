<script lang="ts">
  import Nums from '../ui/Nums.svelte';
  import Page from '../ui/Page.svelte';
  import { again } from '../lib/actions';
  import { dayLong, fromYmd, ymd } from '../lib/dates';
  import { exercise, fmtSets, isRecord, machineName, num, setsOf, supersetName, volume } from '../lib/lifting';
  import { go, router } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  let { id }: { id: string } = $props(); const d = $derived(store.data), w = $derived(d.workouts.find((x) => x.id == id)), sets = $derived(setsOf(d, id)), items = $derived(w?.items.map((it, i) => ({ it, i, s: sets.filter((x) => x.exerciseId == it.exerciseId) })) ?? []), v = $derived(volume(d, sets)); let edit = $state(false);
  async function move(date: string) { if (!w || !date || date > store.today) return; const by = fromYmd(date).getTime() - fromYmd(ymd(w.start)).getTime(); await store.put('workouts', { ...w, start: w.start + by, end: (w.end ?? w.start) + by }); await store.put('sets', sets.map((s) => ({ ...s, at: s.at + by }))); }
</script>
{#snippet right()}<button class="btn s" onclick={() => { edit = !edit; }}>{edit ? 'Done' : 'Edit'}</button>{/snippet}
{#if !w}<Page title="Not here any more" back="history"><p>This workout was removed.</p></Page>{:else}
<Page title={w.name} back="history" {right}>
  {#if edit}<label class="fld"><span>Date</span><input type="date" style="text-align:right" max={store.today} value={ymd(w.start)} onchange={(e) => move(e.currentTarget.value)}></label><p class="soft sm">Tap an exercise to change its sets.</p>{:else}<p class="soft sm">{dayLong(ymd(w.start))} {new Date(w.start).getFullYear()}{d.gyms.length > 1 && w.gymId ? `, ${d.gyms.find((g) => g.id == w!.gymId)?.name ?? ''}` : ''}, {Math.max(1, Math.round(((w.end ?? w.start) - w.start) / 60000))} minutes</p>{/if}
  <Nums items={[[sets.length, 'sets'], ...(v ? [[num(Math.round(v)), 'kg in total'] as [string, string]] : []), [items.filter((x) => x.s.length).length, 'exercises']]} />
  {#each items.filter((x) => edit || x.s.length) as { it, i, s }}{const e = $derived(exercise(d, it.exerciseId))}{const m = $derived(d.machines.find((x) => x.id == s[0]?.machineId))}<button class="card row" onclick={() => go(`log/${i}?w=${id}`)}><span class="grow"><b>{e.name}</b>{#if supersetName(w.items, i)} <span class="acc sm">{supersetName(w.items, i)}</span>{/if}<br><span class="soft sm">{s.length ? fmtSets(s, e) : 'No sets'}{m && (m.label || d.gyms.length > 1) ? ` · ${machineName(m, d)}` : ''}</span></span>{#if s.some((x) => isRecord(d, x))}<span class="tag">Record</span>{/if}</button>{/each}
  {#if edit}<button class="btn s" onclick={() => go(`pick/old/${id}`)}>+ Add an exercise</button>{#if w.items.length > 1}<button class="btn s" onclick={() => go(`superset/w/${id}`)}>Supersets</button>{/if}{/if}
  <label><span class="lab">Note</span><textarea class="fld" rows="2" placeholder="How did it go?" value={w.note ?? ''} onchange={(e) => store.put('workouts', { ...w!, note: e.currentTarget.value.trim() || undefined })}></textarea></label>
  <div class="row"><button class="btn s grow" onclick={() => again(w!)}>Do it again</button><button class="btn s grow" onclick={async () => { await store.remove({ workouts: [id], sets: sets.map((s) => s.id) }, `${w!.name} removed`); router.back('history'); }}>Delete</button></div>
</Page>{/if}
