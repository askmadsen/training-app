<script lang="ts" generics="T">
  let { options, value, onchange, label = '' }: { options: [T, string][]; value: T | T[]; onchange: (v: T) => void; label?: string } = $props();
  const on = (v: T) => Array.isArray(value) ? value.includes(v) : v === value;
</script>
<div class="pills" role="group" aria-label={label}>{#each options as [v, t]}<button class={['pill', on(v) && 'on']} aria-pressed={on(v)} onclick={() => onchange(v)}>{t}</button>{/each}</div>
