<script lang="ts">
  import Body from '../ui/Body.svelte';
  import Opt from '../ui/Opt.svelte';
  import Pills from '../ui/Pills.svelte';
  import Switch from '../ui/Switch.svelte';
  import { uses } from '../lib/body';
  import { gymNow } from '../lib/actions';
  import { helps } from '../lib/exercises';
  import { perMachine } from '../lib/lifting';
  import { store } from '../lib/store.svelte';
  import type { Count, Equip, Exercise, Muscle } from '../lib/types';
  let { e, onchange, locked = false }: { e: Omit<Exercise, 'id'>; onchange: (c: Partial<Exercise>) => void; locked?: boolean } = $props();
  const KIND: [Count, string, string][] = [['free', 'Kilos or pounds', 'Barbell, dumbbell, kettlebell'], ['stack', 'Number on the machine', 'Kilos, pounds, blocks or letters'], ['plates', 'Plates on a machine', 'You put plates on yourself'], ['body', 'Body weight', 'Also when you hold a dumbbell or plate, or get help'], ['time', 'Only time', 'Plank, stretching']], gym = $derived(store.data.gyms.find((g) => g.id == e.gymId) ?? store.data.gyms.find((g) => g.id == gymNow()));
  /** Tap once: main muscle. Twice: it helps. Three times: not used. */
  const tap = (m: Muscle) => e.main.includes(m) ? onchange({ main: e.main.filter((x) => x != m), help: [...e.help, m] }) : e.help.includes(m) ? onchange({ help: e.help.filter((x) => x != m) }) : onchange({ main: [...e.main, m] });
  const count = (c: Count) => onchange({ count: c, ...(c == 'stack' || c == 'plates' ? { less: e.less ?? (helps(e.name, c) || undefined) } : { less: undefined, gymId: undefined }), equip: (c == 'free' ? ['barbell', 'dumbbell', 'other'].includes(e.equip) ? e.equip : 'barbell' : c == 'stack' ? e.equip == 'cable' ? 'cable' : 'machine' : c == 'plates' ? 'machine' : 'body') as Equip });
</script>
<div><span class="lab">Muscles: tap the body</span><div class="card c" style="padding:12px"><Body use={uses(e)} h={230} which="both" onmuscle={tap} /><p class="sm" style="margin-top:8px"><b>{e.main.join(', ') || 'None yet'}</b>{#if e.help.length}<span class="soft">&nbsp;· helps: {e.help.join(', ')}</span>{/if}</p><p class="soft sm">Once: main muscle. Twice: it helps</p></div></div>
<div><span class="lab">How is the weight counted?</span>{#if locked}<p class="soft sm">{KIND.find((k) => k[0] == e.count)?.[1]}. It cannot be changed when sets are logged.</p>{:else}<div class="stack" style="gap:7px">{#each KIND as [k, t, x]}<Opt on={e.count == k} title={t} text={x} onclick={() => count(k)} />{/each}</div>{/if}</div>
{#if e.count == 'free'}<Pills label="Equipment" options={[['barbell', 'Barbell'], ['dumbbell', 'Dumbbell'], ['other', 'Other']] as [Equip, string][]} value={e.equip} onchange={(equip) => onchange({ equip })} />{/if}
{#if e.count == 'free' || e.count == 'body'}<div><span class="lab">New sets are written in</span><Pills label="Unit" options={[['kg', 'Kilos'], ['lb', 'Pounds']] as ['kg' | 'lb', string][]} value={e.unit ?? 'kg'} onchange={(unit) => onchange({ unit })} /></div>{/if}
{#if perMachine(e)}<Switch on={!!e.less} label="The machine helps" text="Less weight is better, as on every assisted machine" onchange={(less) => onchange({ less })} />{/if}
{#if gym && perMachine(e) && store.data.gyms.length > 1}<Switch on={e.gymId == gym.id} label="Only at {gym.name}" text="A machine the other gyms do not have" onchange={(v) => onchange({ gymId: v ? gym!.id : undefined })} />{/if}
