<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Seg from '../ui/Seg.svelte';
  import { editItem } from '../lib/actions';
  import { short, ymd } from '../lib/dates';
  import { active, amount, exercise, fmtSet, moreWeight, num, setsOf, snoozeUntil } from '../lib/lifting';
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  let { id, i, wid, mid }: { id: string; i?: number; wid?: string; mid?: string } = $props(); const d = $derived(store.data), e = $derived(exercise(d, id)), w = $derived(i == null || wid ? undefined : active(d)), it = $derived(w && i != null ? w.items[i] : undefined), r = $derived(moreWeight(d, store.settings, id, { now: store.now, machineId: it?.machineId ?? mid, goal: it?.goal, notIn: w?.id })), can = $derived(!!r?.ready && !!it && !setsOf(d, w!.id, id).length), last = $derived(r?.past[0]);
  const raise = (v: 'all' | 'last') => { const own = d.exercises.find((x) => x.id == id) ?? e; void store.put('exercises', { ...own, more: { ...e.more, raise: v } }); };
  async function no() { const s = snoozeUntil(d, e, it?.machineId ?? mid); await store.set('snooze', { ...store.settings.snooze, [s.key]: s.n }); router.back(`log/${i}`); }
</script>
{#snippet foot()}{#if can}<button class="btn" onclick={no}>Not yet</button><button class="btn p" onclick={async () => { await editItem(w!, i!, { planned: r!.next, raised: true }); router.back(`log/${i}`); }}>Use {e.less ? '−' : '+'}{r!.unit == 'letter' ? '1' : num(r!.step)}{r!.unit == 'kg' || r!.unit == 'lb' ? ` ${r!.unit}` : ''}</button>{/if}{/snippet}
<Page title={e.name} back="progress/{id}" {foot}>
  {#if !r || !last}<p class="soft">{e.count == 'time' ? 'Time is not raised by itself.' : !store.settings.more.on ? 'Suggestions are off.' : 'It needs weights to look at first.'}</p>{:else}
    {#if r.ready}<div class="card hot"><b>Ready for {e.less ? 'less help' : 'more weight'}</b><div class="row" style="margin-top:5px"><span class="num" style="font-size:40px;white-space:nowrap">{e.less ? '−' : '+'}{r.unit == 'kg' || r.unit == 'lb' ? `${num(r.step)} ${r.unit}` : `${r.step} ${r.unit == 'letter' ? 'letter' : 'block'}`}</span><span class="soft">{r.raise == 'all' ? 'on every set' : 'on the last set'}</span></div></div><Seg label="Raise" options={[['all', 'Every set'], ['last', 'Only the last set']] as ['all' | 'last', string][]} value={r.raise} onchange={raise} />
    {:else}<div class="card"><b>Stay at {[...new Set(last.sets.map((s) => amount(s.weight, s.unit)))].join(', ')} {last.sets[0]!.unit == 'letter' || last.sets[0]!.unit == 'block' ? '' : last.sets[0]!.unit}</b><p class="soft sm">This is what is missing before more weight is suggested</p></div>{/if}
    <div class="card" style="padding:3px 16px">{#each r.checks as c}<div class="li"><span class={['ck', c.ok && 'on']} aria-label={c.ok ? 'Yes' : 'Not yet'}>{c.ok ? '✓' : ''}</span><div class="grow"><b>{c.title}</b><p class="soft sm">{c.text}</p></div></div>{/each}</div>
    <div class="scroll"><table><tbody><tr><th>Date</th>{#each last.sets as _, k}<th>Set {k + 1}</th>{/each}</tr>{#if r.ready && r.next}<tr>{#each ['Next', ...r.next.map((v, k) => fmtSet({ reps: last!.goal[k] ?? last!.sets[k]!.reps, weight: v, unit: r!.unit }, e, false))] as c}<td><b class="acc">{c}</b></td>{/each}</tr>{/if}{#each r.past as p}<tr><td>{short(ymd(p.workout.start))}</td>{#each last.sets as _, k}<td>{p.sets[k] ? fmtSet(p.sets[k], e, false) : '–'}</td>{/each}</tr>{/each}</tbody></table></div>
    <p class="soft sm">Nothing changes by itself. <a class="link" href="#/rule/{id}">Change the rule ›</a></p>{/if}
</Page>
