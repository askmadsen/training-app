<script lang="ts">
  import type { Snippet } from 'svelte';
  import Body from './Body.svelte';
  import { uses } from '../lib/body';
  import type { Exercise } from '../lib/types';
  let { e, text, name = e.name, href, onclick, right }: { e: Exercise; text: string; name?: string; href?: string; onclick?: () => void; right?: Snippet } = $props();
</script>
<svelte:element this={href ? 'a' : 'button'} role={href ? undefined : 'button'} class="card row" {href} {onclick}><Body use={uses(e)} /><span class="grow"><b>{name}</b><br><span class="soft sm">{text}</span></span>{#if right}{@render right()}{/if}</svelte:element>
