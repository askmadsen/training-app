<script lang="ts">
  /** When a pair of shoes was last used. Stands out when it was today or yesterday, so you can take another pair. */
  import { ago, daysAgo } from '../lib/dates';
  import { lastUsed } from '../lib/running';
  import { store } from '../lib/store.svelte';
  import type { Shoe } from '../lib/types';
  let { s }: { s: Shoe } = $props(); const at = $derived(lastUsed(store.data, s)), n = $derived(at ? daysAgo(at, store.now) : 0);
</script>
<span class={['sm', !(at && n < 2) && 'soft']} style={at && n < 2 ? 'color:var(--d3);font-weight:700' : ''}>{at ? `Used ${ago(n)}` : 'Not used yet'}</span>
