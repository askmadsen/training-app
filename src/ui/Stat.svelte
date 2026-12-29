<script lang="ts">
  let { v, t, u = '', xl = false }: { v: string | number; t: string; u?: string; xl?: boolean } = $props();
</script>
<div class={['stat', xl && 'xl']}><b>{v}{#if u}<small> {u}</small>{/if}</b><span>{t}</span></div>
