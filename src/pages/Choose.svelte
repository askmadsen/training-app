<script lang="ts">
  import Opt from '../ui/Opt.svelte';
  import Page from '../ui/Page.svelte';
  import Sortable from '../ui/Sortable.svelte';
  import Stepper from '../ui/Stepper.svelte';
  import { exercise, machineName, perMachine } from '../lib/lifting';
  import { go, router } from '../lib/router.svelte';
  import { distName, HALF, MARATHON } from '../lib/running';
  import { liftName } from '../lib/stats';
  import { store } from '../lib/store.svelte';
  import { findTimes } from '../lib/sync.svelte';
  import type { LiftShow } from '../lib/types';
  const s = $derived(store.settings), d = $derived(store.data); let open = $state(-1), other = $state(false), km = $state<number>();
  const TEXT = { single: 'Heaviest single', best: 'Best set', est: 'Estimated single' }, cur = $derived(s.lifts[open]), dists = $derived([...new Set([1000, 5000, 10000, HALF, MARATHON, ...s.dists])].sort((a, b) => a - b));
  const edit = (c: Partial<LiftShow>) => store.set('lifts', s.lifts.map((l, i) => i == open ? { ...l, ...c } : l)), toggle = (m: number) => store.set('dists', s.dists.includes(m) ? s.dists.filter((x) => x != m) : [...s.dists, m].sort((a, b) => a - b));
  async function add() { const m = Math.round((km ?? 0) * 1000); if (m < 100 || m > 500000) return; other = false; km = undefined; if (!s.dists.includes(m)) await toggle(m); void findTimes(m); }
</script>
{#snippet right()}<button class="btn p s" onclick={() => router.back()}>Done</button>{/snippet}
<Page title="Show on my page" back="" {right}>
  {#if s.use != 'run'}<h2>Lifts</h2>
    <Sortable items={s.lifts} key={(l) => `${l.exerciseId}${l.machineId ?? ''}${l.show}`} name={(l) => liftName(d, l)} onorder={(l) => { open = -1; void store.set('lifts', l); }}>{#snippet row(l, i)}<button class="grow" onclick={() => { open = open == i ? -1 : i; }}><b>{liftName(d, l)}</b><br><span class="soft sm">{TEXT[l.show]}{l.show == 'best' ? ` of ${l.reps} or more` : ''}</span></button><button aria-label="Remove {liftName(d, l)}" style="padding:8px" onclick={() => { open = -1; void store.set('lifts', s.lifts.filter((_, k) => k != i)); }}>✕</button>{/snippet}</Sortable>
    <button class="btn s" onclick={() => go('pick/lifts')}>+ Add a lift</button>
    {#if cur}{const e = $derived(exercise(d, cur.exerciseId))}{const ms = $derived(d.machines.filter((m) => m.exerciseId == e.id))}<div class="card on"><b>{e.name} shows</b><div class="stack" style="margin-top:9px;gap:8px"><Opt on={cur.show == 'single'} title="Heaviest single" text="Really lifted, with its reps" onclick={() => edit({ show: 'single' })} /><Opt on={cur.show == 'best'} title="Best set" text="At least {cur.reps} reps" onclick={() => edit({ show: 'best' })} />{#if e.count == 'free'}<Opt on={cur.show == 'est'} title="Estimated single" text="Worked out from your best set" onclick={() => edit({ show: 'est' })} />{/if}{#if cur.show == 'best'}<Stepper label="Reps, at least" value={cur.reps} min={1} max={50} size={36} onchange={(reps) => edit({ reps })} />{/if}{#if perMachine(e) && ms.length}<span class="lab">Which machine?</span>{#each ms as m}<Opt on={cur.machineId == m.id} title={machineName(m, d)} onclick={() => edit({ machineId: m.id })} />{/each}{/if}</div></div>{/if}
  {/if}
  {#if s.use != 'lift'}<h2>Runs</h2><div class="pills">{#each dists as m}<button class={['pill', s.dists.includes(m) && 'on']} aria-pressed={s.dists.includes(m)} onclick={() => toggle(m)}>{distName(m)}</button>{/each}<button class="pill" onclick={() => { other = !other; }}>+ Other</button></div>{#if other}<div class="row"><label class="fld grow"><input type="number" step="0.1" inputmode="decimal" placeholder="Distance" bind:value={km}><span class="soft">km</span></label><button class="btn p s" onclick={add}>Add</button></div>{/if}{/if}
</Page>
