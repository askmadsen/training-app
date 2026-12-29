<script lang="ts">
  import Figure from '../ui/Figure.svelte';
  import { store } from '../lib/store.svelte';
  let { h = 216 }: { h?: number } = $props(); const s = $derived(store.settings);
  const pick = (female: boolean) => { if (s.female == female) return; void store.set('female', female); if (s.hair != 'none') void store.set('hair', female ? 'long' : 'short'); };
</script>
<div class="row" style="gap:10px">{#each [false, true] as f}<button class={['card', s.female == f && 'on']} style="padding:10px 0" aria-pressed={s.female == f} aria-label="Figure {f ? 2 : 1}" onclick={() => pick(f)}><Figure {h} female={f} hair={s.hair == 'none' ? 'none' : s.female == f ? s.hair : f ? 'long' : 'short'} colors={{}} /></button>{/each}</div>
