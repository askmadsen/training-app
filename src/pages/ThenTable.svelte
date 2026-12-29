<script lang="ts">
  import { addDays, short } from '../lib/dates'; import { thenAndNow } from '../lib/stats'; import { store } from '../lib/store.svelte';
  let { from, to }: { from?: string; to?: string } = $props(); const a = $derived(from ?? addDays(store.today, -91)), b = $derived(to ?? store.today), rows = $derived(thenAndNow(store.data, store.settings, a, b)), y = (s: string) => s.slice(0, 4) == store.today.slice(0, 4) ? short(s) : `${short(s)} ${s.slice(0, 4)}`;
</script>
{#if rows.length}<table><tbody><tr><th></th><th>{y(a)}</th><th>{b == store.today ? 'Today' : y(b)}</th><th>Change</th></tr>{#each rows as r}<tr><td>{r.name}</td><td class="soft nb">{r.a}</td><td class="nb"><b>{r.b}</b></td><td class={['sm nb', r.good ? 'good' : 'soft']}><b>{r.change}</b></td></tr>{/each}</tbody></table>{:else}<p class="soft">Fills up as you train.</p>{/if}
