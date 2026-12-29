<script lang="ts">
  let { on, label, text = '', onchange }: { on: boolean; label: string; text?: string; onchange: (v: boolean) => void } = $props();
</script>
<button class="swr" role="switch" aria-checked={on} aria-label={label} onclick={() => onchange(!on)}><span class="grow"><b>{label}</b>{#if text}<br><span class="soft sm">{text}</span>{/if}</span><span class={['sw', on && 'on']}></span></button>
