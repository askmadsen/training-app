<script lang="ts">
  /** A page: title, an optional button to the right, and optional large buttons at the bottom. */
  import type { Snippet } from 'svelte';
  import { router } from '../lib/router.svelte';
  let { title, back, right, foot, children, wide = false }: { title: string; back?: string; right?: Snippet; foot?: Snippet; children: Snippet; wide?: boolean } = $props();
</script>
<svelte:head><title>{title} · Training App</title></svelte:head>
<main class={[!!foot && 'f', wide && 'wide']}>
  {#if title}<div class="row sb"><div class="back">{#if back != null}<button aria-label="Back" onclick={() => router.back(back)}>‹</button>{/if}<h1>{title}</h1></div>{#if right}<div class="row g8">{@render right()}</div>{/if}</div>{/if}
  {@render children()}
</main>
{#if foot}<div class="foot">{@render foot()}</div>{/if}
