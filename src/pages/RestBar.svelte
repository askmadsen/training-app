<script lang="ts">
  import { hms } from '../lib/dates';
  import { store } from '../lib/store.svelte';
  let t = $state(Date.now()); $effect(() => { const i = setInterval(() => { t = Date.now(); }, 500); return () => clearInterval(i); });
  const left = $derived(store.rest ? Math.max(0, Math.ceil((store.rest.until - t) / 1000)) : 0);
</script>
{#if store.rest && left > 0}<a class="y row sb" href="#/rest"><b>Rest</b><b class="acc num" style="font-size:24px">{hms(left)}</b></a>{/if}
