<script lang="ts">
  import { shoe } from '../lib/body';
  let { color, worn = 0, w = 74 }: { color: string; worn?: number; w?: number } = $props();
</script>
<div class="shoe" style="width:{w}px;flex:none">{@html shoe(color, worn)}</div>
