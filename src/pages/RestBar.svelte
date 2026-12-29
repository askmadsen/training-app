<script lang="ts">
  /** The rest, on top of the page you log on. Nothing has to be closed: log the next set whenever you are ready. */
  import { hms } from '../lib/dates';
  import { store } from '../lib/store.svelte';
  let t = $state(Date.now()); $effect(() => { const i = setInterval(() => { t = Date.now(); }, 250); return () => clearInterval(i); });
  const left = $derived(store.rest ? Math.max(0, Math.ceil((store.rest.until - t) / 1000)) : 0);
</script>
{#if store.rest}<div class="y rest"><i style="width:{Math.min(100, left / store.rest.total * 100)}%"></i><button class="btn s" aria-label="15 seconds less rest" onclick={() => store.addRest(-15)}>−15</button><a class="grow c" href="#/rest" aria-label="Rest, larger clock"><span class="soft sm">Rest</span> <b class="acc num" role="timer">{hms(left)}</b></a><button class="btn s" aria-label="15 seconds more rest" onclick={() => store.addRest(15)}>+15</button></div>
{:else if store.rested}<div class="y rest" role="status"><b class="grow c acc">Rest is over. Next set!</b></div>{/if}
<style>
  .rest{position:relative;overflow:hidden;display:flex;align-items:center;gap:10px;min-height:66px;padding:9px 12px}
  .rest i{position:absolute;left:0;bottom:0;height:4px;background:var(--acc)}
  .rest .num{font-size:28px;margin-left:6px}
</style>
