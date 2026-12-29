<script lang="ts">
  /** A stretch: the drawing, or the user's own photo. flip shows the other side. */
  import { pose } from '../lib/poses';
  import { store } from '../lib/store.svelte';
  import type { Stretch } from '../lib/types';
  let { s, w = 220, flip = false, tile = false }: { s: Pick<Stretch, 'pose' | 'photo'>; w?: number; flip?: boolean; tile?: boolean } = $props();
</script>
<span class={['pose', tile && 'tile']} style="width:{w}px">{#if s.photo}<img src={s.photo} alt="" style={flip ? 'transform:scaleX(-1)' : ''}>{:else}{@html pose(s.pose, flip, store.settings.hairColor)}{/if}</span>
<style>.pose{display:block;flex:none;max-width:100%}.pose :global(svg){display:block;width:100%}.tile{background:var(--bg);border-radius:10px;padding:3px}img{display:block;width:100%;aspect-ratio:200/162;object-fit:cover;border-radius:10px}</style>
