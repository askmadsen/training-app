<script lang="ts">
  import { figure } from '../lib/body';
  import { store } from '../lib/store.svelte';
  import { muscleColors } from '../lib/lifting';
  import { lastShoe } from '../lib/running';
  import type { Muscle } from '../lib/types';
  let { h = 300, which = 'front', colors, female, hair, hairColor, height, onmuscle }: { h?: number; which?: 'front' | 'back' | 'both'; colors?: Partial<Record<Muscle, string>>; female?: boolean; hair?: 'short' | 'long' | 'none'; hairColor?: string; height?: number; onmuscle?: (m: Muscle) => void } = $props();
  const s = $derived(store.settings), day = $derived(new Date(`${store.today}T12:00`).getTime()), own = $derived(colors ?? muscleColors(store.data, day)), shoe = $derived(lastShoe(store.data)?.color ?? '#3f7fe0');
  const svg = $derived(figure({ which, colors: own, female: female ?? s.female, hair: hair ?? s.hair, hairColor: hairColor ?? s.hairColor, height: height ?? s.height, shoe }));
  const tap = (e: Event) => { const m = (e.target as Element).closest('[data-m]')?.getAttribute('data-m'); if (m && onmuscle) onmuscle(m as Muscle); };
</script>
<!-- Every muscle also has a page in the list below the figure, so the keyboard does not need the drawing -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="fig" style="height:{h}px" onclick={tap}>{@html svg}</div>
