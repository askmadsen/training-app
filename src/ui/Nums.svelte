<script lang="ts">
  /** Key numbers in a row, the first one large: [number, text, unit] */
  import Stat from './Stat.svelte';
  let { items }: { items: [string | number, string, string?][] } = $props();
</script>
<div class="row sb wrap" style="align-items:flex-end;gap:8px 14px">{#each items as [v, t, u], i}<Stat {v} {t} {u} xl={i == 0} />{/each}</div>
