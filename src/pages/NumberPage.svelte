<script lang="ts">
  /** Weight, or a number of your own. Both work the same way. */
  import Line from '../ui/Line.svelte';
  import Nums from '../ui/Nums.svelte';
  import Page from '../ui/Page.svelte';
  import Seg from '../ui/Seg.svelte';
  import Switch from '../ui/Switch.svelte';
  import { addDays, clock, dayShort, fromYmd, short } from '../lib/dates';
  import { num, round } from '../lib/lifting';
  import { router } from '../lib/router.svelte';
  import { once } from '../lib/actions';
  import { average } from '../lib/stats';
  import { newId, store } from '../lib/store.svelte';
  import type { Entry } from '../lib/types';
  let { id }: { id?: string } = $props();
  const own = $derived(store.data.numbers.find((n) => n.id == id)), table = $derived(id ? 'entries' as const : 'weights' as const), all = $derived((id ? store.data.entries.filter((e) => e.numberId == id) : store.data.weights).toSorted((a, b) => b.date < a.date ? -1 : b.date > a.date ? 1 : b.at - a.at)), unit = $derived(own?.unit ?? 'kg'), goal = $derived(own ? own.goal : store.settings.weightGoal), fmt = $derived((n: number) => id ? num(n) : n.toFixed(1));
  let range = $state(365), open = $state(false), edit = $state.raw<Entry>(), v = $state(''), date = $state(''), g = $state<string>(), many = $state(20);
  const from = $derived(range ? addDays(store.today, -range) : ''), seen = $derived(all.filter((e) => e.date >= from)), now = $derived(id ? all[0]?.value : average(all, store.today) ?? all[0]?.value), first = $derived(seen.at(-1)), diff = $derived(now != null && first ? round(now - first.value, id ? 2 : 1) : 0);
  function show(e?: Entry) { edit = e; v = e ? String(e.value) : ''; date = e?.date ?? store.today; open = true; }
  const save = once(async () => { const value = +v.replace(',', '.'); if (!v.trim() || !Number.isFinite(value) || !id && value <= 0 || !date || date > store.today) return; const { source: _, ...old } = edit ?? { id: newId(), at: 0, source: undefined }; await store.put(table, { ...old, id: edit?.source == 'garmin' && edit.date != date ? newId() : old.id, date, value, at: date == store.today && !edit ? Date.now() : fromYmd(date).getTime() + 7 * 36e5, ...(id ? { numberId: id } : {}) }); open = false; });
  const saveGoal = () => { if (g == null) return; const n = g.trim() ? +g.replace(',', '.') : undefined; g = undefined; if (n !== undefined && !Number.isFinite(n)) return; if (own) void store.put('numbers', { ...own, goal: n }); else void store.set('weightGoal', n); };
</script>
{#snippet right()}<button class="btn p s" onclick={() => show()}>+ Add</button>{/snippet}
{#if id && !own}<Page title="Not here any more" back=""><p>This number was removed.</p></Page>{:else}
<Page title={own?.name ?? 'Weight'} back="" {right}>
  {#if open}<form class="card on stack" onsubmit={(e) => { e.preventDefault(); void save(); }}><div class="row"><label class="fld grow"><!-- svelte-ignore a11y_autofocus --><input aria-label={own?.name ?? 'Weight'} inputmode="decimal" autofocus bind:value={v}><span class="soft">{unit}</span></label><label class="fld grow"><input aria-label="Date" type="date" max={store.today} bind:value={date}></label></div><div class="row"><button class="btn p s grow">Save</button>{#if edit}<button type="button" class="btn s" onclick={() => { open = false; void store.remove({ [table]: [edit!.id] }, 'Removed'); }}>Remove</button>{/if}<button type="button" class="btn s" onclick={() => { open = false; }}>Cancel</button></div></form>{/if}
  {#if now != null}<Nums items={[[fmt(now), id ? 'latest' : '7-day average', unit], ...(goal != null ? [[fmt(goal), 'goal', unit] as [string, string, string]] : []), ...(seen.length > 1 ? [[`${diff > 0 ? '+' : diff < 0 ? '−' : ''}${fmt(Math.abs(diff))}`, `since ${short(first!.date)}`, unit] as [string, string, string]] : [])]} />{:else}<p class="soft">Tap <b>+ Add</b> to write the first one.</p>{/if}
  <Seg label="Time" options={[[91, '3 months'], [365, '1 year'], [0, 'All']]} bind:value={range} />
  <div class="card"><Line label={own?.name ?? 'Weight'} points={seen.map((e) => ({ x: fromYmd(e.date).getTime(), v: e.value }))} {goal} format={fmt} h={210} /></div>
  <label class="fld"><span>Goal</span><input style="text-align:right" aria-label="Goal" inputmode="decimal" placeholder="–" value={g ?? (goal ?? '')} oninput={(e) => { g = e.currentTarget.value; }} onblur={saveGoal}><span class="soft">{unit}</span></label>
  {#each all.slice(0, many) as e (e.id)}<button class="card row" onclick={() => show(e)}><span class="grow"><b>{e.date == store.today ? 'Today' : dayShort(e.date)}</b><br><span class="soft sm">{e.source == 'garmin' ? 'From Garmin' : clock(e.at)}</span></span><b>{fmt(e.value)} {unit}</b></button>{/each}
  {#if all.length > many}<button class="btn s" onclick={() => { many += 50; }}>Show more</button>{/if}
  {#if own}<Switch on={own.inThen} label="Show in “then and now”" onchange={(inThen) => store.put('numbers', { ...own!, inThen })} /><button class="btn s" onclick={async () => { const it = id!, { phone, pc } = store.settings; // the page is left before an undo, and its address with it
     await store.remove({ numbers: [id!], entries: all.map((e) => e.id) }, `${own!.name} removed`, () => { for (const [k, was] of [['phone', phone], ['pc', pc]] as const) { const now = store.settings[k], i = was.findIndex((b) => b.ref == it); if (i >= 0 && !now.some((b) => b.ref == it)) void store.set(k, now.toSpliced(i, 0, was[i]!)); } }); await store.set('phone', phone.filter((b) => b.ref != id)); await store.set('pc', pc.filter((b) => b.ref != id)); router.back(); }}>Remove {own.name}</button>{/if}
</Page>{/if}
