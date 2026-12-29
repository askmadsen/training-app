<script lang="ts">
  let { on, title, text = '', onclick }: { on: boolean; title: string; text?: string; onclick: () => void } = $props();
</script>
<button class={['opt', on && 'on']} aria-pressed={on} {onclick}><i></i><span class="grow"><b>{title}</b>{#if text}<br><span class="soft sm">{text}</span>{/if}</span></button>
