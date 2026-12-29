<script lang="ts">
  import { body, onFront } from '../lib/body';
  import type { Muscle } from '../lib/types';
  let { use, h = 54, which, onmuscle }: { use: Partial<Record<Muscle, number>>; h?: number; which?: 'front' | 'back' | 'both'; onmuscle?: (m: Muscle) => void } = $props();
  const main = $derived((Object.entries(use) as [Muscle, number][]).sort((a, b) => b[1] - a[1])[0]?.[0]), side = $derived(which ?? (!main || onFront(main) ? 'front' : 'back'));
  const tap = (e: Event) => { const m = (e.target as Element).closest('[data-m]')?.getAttribute('data-m'); if (m && onmuscle) onmuscle(m as Muscle); };
</script>
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="body fig" style="height:{h}px;flex:none" onclick={tap}>{@html body(use, side)}</div>
