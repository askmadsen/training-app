<script lang="ts">
  import { router } from '../lib/router.svelte'; import { store } from '../lib/store.svelte';
  const now = $derived(router.route.name), y = $derived(new Date(store.now).getFullYear());
</script>
<div class="pills" style="gap:6px;flex-wrap:nowrap">{#each [['stats', 'Overview'], ['then', 'Then and now'], ['records', 'Records'], [`year/${y}`, 'Year']] as [to, t]}<a style="padding-left:0;padding-right:0;flex:1 1 auto;text-align:center;justify-content:center;white-space:nowrap;font-size:14.5px" class={['pill', to!.split('/')[0] == now && 'on']} href="#/{to}">{t}</a>{/each}</div>
