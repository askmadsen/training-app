<script lang="ts">
  import Page from '../ui/Page.svelte';
  import { blockName } from './blocks';
  import { MUSCLES, muscleName } from '../lib/body';
  import { once } from '../lib/actions';
  import { go, router } from '../lib/router.svelte';
  import { newId, store } from '../lib/store.svelte';
  import type { Block, BlockKind } from '../lib/types';
  const key = $derived(store.wide ? 'pc' as const : 'phone' as const), s = $derived(store.settings), d = $derived(store.data); let open = $state(''), name = $state(''), unit = $state('cm'), race = $state({ name: store.settings.race?.name ?? '', date: store.settings.race?.date ?? '' });
  const has = (kind: BlockKind) => s[key].some((b) => b.kind == kind && b.on);
  async function add(b: Block, back = true) { const l = s[key].filter((x) => x.kind != b.kind || x.ref != b.ref); await store.set(key, [...l, b]); if (back) router.back('front'); }
  const own = once(async () => { const n = name.trim(); if (!n) return; const id = newId(); await store.put('numbers', { id, name: n, unit: unit.trim(), inThen: true }); await add({ kind: 'own', ref: id, on: true }, false); go(`number/${id}`, true); });
  const kinds = $derived((['longest', 'week', 'myweek', ...(s.use == 'lift' ? [] : ['km', 'pulse', 'shoes']), 'then', ...(s.followWeight ? ['weight'] : []), ...(s.stretch ? ['stretch'] : [])] as BlockKind[]).filter((k) => !has(k)));
</script>
<Page title="Add to my page" back="front">
  {#if kinds.length}<div class="two">{#each kinds as kind}{const [t, x] = $derived(blockName({ kind, on: true }, d))}<button class="card tile" onclick={() => add({ kind, on: true })}><b>{t}</b><br><span class="soft sm">{x}</span></button>{/each}</div>{/if}
  {#if s.use != 'run'}<h2>One of your own</h2><button class="card row" onclick={() => go('pick/block')}><span class="grow"><b>One exercise</b><br><span class="soft sm">With a graph</span></span><span class="soft">›</span></button>{/if}
  <button class="card row" onclick={() => { open = open == 'm' ? '' : 'm'; }}><span class="grow"><b>One muscle</b><br><span class="soft sm">Days since last time</span></span><span class="soft">⌄</span></button>
  {#if open == 'm'}<div class="pills">{#each MUSCLES as m}<button class="pill" onclick={() => add({ kind: 'muscle', ref: m, on: true })}>{muscleName(m)}</button>{/each}</div>{/if}
  {#if s.use != 'lift'}<h2>Next race</h2><form class="card stack" onsubmit={async (e) => { e.preventDefault(); if (!race.date) return; await store.set('race', { ...race }); await add({ kind: 'race', on: true }); }}><div class="row"><label class="fld grow"><input placeholder="Name" aria-label="Name of the race" bind:value={race.name}></label><label class="fld grow"><input type="date" aria-label="Date of the race" bind:value={race.date} required></label></div><div class="row"><button class="btn p s grow">{s.race ? 'Save' : 'Add'}</button>{#if s.race}<button type="button" class="btn s" onclick={async () => { await store.set('race', undefined); await store.set(key, s[key].filter((b) => b.kind != 'race')); router.back('front'); }}>Remove</button>{/if}</div></form>{/if}
  <h2>Your own number</h2><form class="card stack" onsubmit={(e) => { e.preventDefault(); void own(); }}><p class="soft sm">Anything you want to follow, for example your waist</p><div class="row"><label class="fld grow"><input placeholder="Name, for example Waist" aria-label="Name" bind:value={name}></label><label class="fld" style="width:96px"><input placeholder="cm" aria-label="Unit" bind:value={unit}></label></div><button class="btn p" disabled={!name.trim()}>Add</button></form>
  {#each d.numbers.filter((n) => !s[key].some((b) => b.ref == n.id)) as n}<button class="card row" onclick={() => add({ kind: 'own', ref: n.id, on: true })}><b class="grow">{n.name}</b><span class="soft">Add</span></button>{/each}
</Page>
