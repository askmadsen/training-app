<script lang="ts">
  import Page from '../ui/Page.svelte'; import StatsTabs from './StatsTabs.svelte'; import ThenTable from './ThenTable.svelte'; import { addDays } from '../lib/dates'; import { store } from '../lib/store.svelte';
  let from = $state(addDays(store.today, -91)), to = $state(store.today); const PICK: [number, string][] = [[30, '1 month'], [91, '3 months'], [182, '6 months'], [365, '1 year']];
</script>
<Page title={store.wide ? 'Then and now' : 'Stats'} back={store.wide ? 'stats' : undefined}>{#if !store.wide}<StatsTabs />{/if}
  <div class="row g8"><label class="fld grow"><input type="date" aria-label="Then" max={to} value={from} onchange={(e) => { if (e.currentTarget.value) from = e.currentTarget.value; }}></label><span class="soft">→</span><label class="fld grow"><input type="date" aria-label="Now" min={from} max={store.today} value={to} onchange={(e) => { if (e.currentTarget.value) to = e.currentTarget.value; }}></label></div>
  <div class="pills">{#each PICK as [n, t]}<button class={['pill', from == addDays(to, -n) && 'on']} onclick={() => { from = addDays(to, -n); }}>{t}</button>{/each}</div><ThenTable {from} {to} /></Page>
