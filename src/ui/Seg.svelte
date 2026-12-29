<script lang="ts" generics="T">
  let { options, value = $bindable(), onchange, label = '' }: { options: [T, string][]; value: T; onchange?: (v: T) => void; label?: string } = $props();
</script>
<div class="seg" role="group" aria-label={label}>{#each options as [v, t]}<button class={[v === value && 'on']} aria-pressed={v === value} onclick={() => { value = v; onchange?.(v); }}>{t}</button>{/each}</div>
