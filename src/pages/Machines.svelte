<script lang="ts">
  /** Every machine keeps its own numbers, also two of the same kind in one gym. */
  import Page from '../ui/Page.svelte';
  import Pills from '../ui/Pills.svelte';
  import Switch from '../ui/Switch.svelte';
  import { editItem, gymNow, newMachine } from '../lib/actions';
  import { active, best, exercise, fmtSet, letter, machineName, num } from '../lib/lifting';
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import type { Machine, Unit } from '../lib/types';
  let { id, i, wid }: { id: string; i?: number; wid?: string } = $props(); const d = $derived(store.data), e = $derived(exercise(d, id)), w = $derived(i == null ? undefined : wid ? d.workouts.find((x) => x.id == wid) : active(d)), gym = $derived(w?.gymId ?? gymNow()), list = $derived(d.machines.filter((m) => m.exerciseId == id).sort((a, b) => +(b.gymId == gym) - +(a.gymId == gym) || (a.label < b.label ? -1 : 1))), used = (m: Machine) => d.sets.some((s) => s.machineId == m.id); let open = $state<string>(router.route.query.get('m') ?? '');
  const cur = $derived(w && i != null ? w.items[i]?.machineId : undefined), text = (m: Machine) => m.unit == 'letter' ? `Letters ${letter(m.from)} to ${letter(m.to)}` : m.unit == 'block' ? `Blocks ${m.from} to ${m.to}` : `${m.unit == 'lb' ? 'Pounds' : 'Kilos'}, steps of ${num(m.step)}`;
  const edit = (m: Machine, c: Partial<Machine>) => store.put('machines', { ...m, ...c }), number = (m: Machine, k: 'from' | 'to' | 'step', v: string) => { const x = m.unit == 'letter' && k != 'step' ? v.trim().toUpperCase().charCodeAt(0) - 64 : +v.replace(',', '.'); if (!Number.isFinite(x) || x < 0 || k == 'step' && !x || k == 'to' && x <= m.from || k == 'from' && x >= m.to) return; void edit(m, { [k]: x }); };
  const unit = (m: Machine, u: Unit) => edit(m, { unit: u, ...(e.count == 'plates' ? {} : { kg: { from: 5, to: 100, step: 5 }, lb: { from: 10, to: 200, step: 10 }, block: { from: 1, to: 20, step: 1 }, letter: { from: 1, to: 26, step: 1 } }[u]) });
  async function use(m: Machine) { if (w && i != null) { await editItem(w, i, { machineId: m.id, planned: undefined, raised: false }); router.back(`log/${i}`); } else open = open == m.id ? '' : m.id; }
  async function add() { const last = list[0], m = await newMachine(e, last?.unit ?? 'kg', gym); if (last && last.unit != 'kg') await edit(m, { unit: last.unit }); open = m.id; }
  const marks = (m: Machine) => { const out: number[] = []; for (let x = m.from; x <= m.to && out.length < 40; x += m.step) out.push(x); return out; };
</script>
<Page title={e.name} back="ex/{id}">
  <p class="soft sm">Every machine keeps its own numbers, also in the same gym.</p>
  {#each list as m (m.id)}{const b = $derived(best(d, e, 'single', 1, { machineId: m.id }))}<div class={['card row', (m.id == cur || m.id == open) && 'on']}><button class="grow" onclick={() => use(m)}><b>{machineName(m, d)}</b><br><span class="soft sm">{text(m)}</span></button><b>{b ? fmtSet(b.set, e) : ''}</b>{#if w}<button class="btn s" onclick={() => { open = open == m.id ? '' : m.id; }}>Edit</button>{/if}</div>
    {#if open == m.id}<div class="card stack"><label class="fld"><span class="soft">Number or name</span><input style="text-align:right" placeholder="14, or by the window" value={m.label} onchange={(x) => edit(m, { label: x.currentTarget.value.trim() })}></label>
      {#if d.gyms.length > 1}<label class="fld"><span class="soft">Gym</span><select value={m.gymId} onchange={(x) => edit(m, { gymId: x.currentTarget.value })}>{#each d.gyms as g}<option value={g.id}>{g.name}</option>{/each}</select></label>{/if}
      <div><span class="lab">The {e.count == 'plates' ? 'plates show' : 'stack shows'}</span>{#if used(m)}<p class="soft sm">{text(m)}. Fixed, because sets are logged on it. Is it another machine? Add it below.</p>{:else}<Pills label="Unit" options={(e.count == 'plates' ? [['kg', 'Kilos'], ['lb', 'Pounds']] : [['kg', 'Kilos'], ['lb', 'Pounds'], ['block', 'Blocks'], ['letter', 'Letters']]) as [Unit, string][]} value={m.unit} onchange={(u) => unit(m, u)} />{/if}</div>
      <div class="row">{#if e.count == 'stack'}<label class="grow"><span class="lab">From</span><span class="fld"><input value={m.unit == 'letter' ? letter(m.from) : m.from} onchange={(x) => number(m, 'from', x.currentTarget.value)}></span></label><label class="grow"><span class="lab">To</span><span class="fld"><input value={m.unit == 'letter' ? letter(m.to) : m.to} onchange={(x) => number(m, 'to', x.currentTarget.value)}></span></label>{/if}{#if m.unit != 'letter'}<label class="grow"><span class="lab">Step</span><span class="fld"><input inputmode="decimal" value={m.step} onchange={(x) => number(m, 'step', x.currentTarget.value)}></span></label>{/if}</div>
      {#if m.unit == 'block' || m.unit == 'letter'}<Switch on={!!m.kilos} label="I know the kilos" text="Only for this machine" onchange={(on) => edit(m, { kilos: on ? {} : undefined })} />{#if m.kilos}<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">{#each marks(m) as x}<label class="fld" style="padding:0 9px"><span class="soft sm">{m.unit == 'letter' ? letter(x) : x}</span><input inputmode="decimal" aria-label="Kilos for {x}" style="text-align:right" placeholder="kg" value={m.kilos[x] ?? ''} onchange={(ev) => { const v = +ev.currentTarget.value.replace(',', '.'), k = { ...m.kilos }; if (v > 0) k[x] = v; else delete k[x]; void edit(m, { kilos: k }); }}></label>{/each}</div>{/if}{/if}
      {#if !used(m)}<button class="btn s" onclick={() => { open = ''; void store.remove({ machines: [m.id] }, 'Machine removed'); }}>Remove</button>{/if}</div>{/if}{/each}
  <button class="btn s" onclick={add}>+ {list.length ? 'Another machine' : 'Set up a machine'}</button>
  <p class="soft sm">Only one of them in your gym? Then it needs no number.</p>
</Page>
