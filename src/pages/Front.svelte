<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Sortable from '../ui/Sortable.svelte';
  import { blockName } from './blocks';
  import { go, router } from '../lib/router.svelte';
  import { startPage } from '../lib/defaults';
  import { store } from '../lib/store.svelte';
  import type { Block } from '../lib/types';
  const key = $derived(store.wide ? 'pc' as const : 'phone' as const), s = $derived(store.settings), list = $derived(s[key]), save = (l: Block[]) => store.set(key, l), FIXED = ['figure', 'lifts', 'dists', 'week', 'myweek', 'longest', 'weight'];
  const hidden = $derived((b: Block) => (s.use == 'run' && b.kind == 'lifts') || (s.use == 'lift' && ['dists', 'km', 'pulse', 'shoes', 'race'].includes(b.kind)));
</script>
{#snippet right()}<button class="btn p s" onclick={() => router.back()}>Done</button>{/snippet}
<Page title={store.wide ? 'My front page on this PC' : 'My front page'} back="" {right}>
  <p class="soft sm">Drag ≡ to move, and switch off what you do not want.{store.wide ? ' The phone has its own order.' : ''}</p>
  <Sortable items={list.filter((b) => !hidden(b))} key={(b) => b.kind + (b.ref ?? '')} name={(b) => blockName(b, store.data)[0]} onorder={(l) => save([...l, ...list.filter(hidden)])}>{#snippet row(b)}{const [t, x] = $derived(blockName(b, store.data))}
    <span class="grow"><b>{t}</b><br><span class="soft sm">{#if b.kind == 'lifts' || b.kind == 'dists'}<a class="link" href="#/choose">Choose which ›</a>{:else if b.kind == 'weight' && !s.followWeight}<a class="link" href="#/figure">Not followed. Turn it on ›</a>{:else}{x}{/if}</span></span>
    {#if !FIXED.includes(b.kind)}<button aria-label="Remove {t}" style="padding:8px" onclick={() => save(list.filter((y) => y !== b))}>✕</button>{/if}<button role="switch" aria-checked={b.on} aria-label="Show {t}" class={['sw', b.on && 'on']} onclick={() => save(list.map((y) => y === b ? { ...y, on: !y.on } : y))}></button>
  {/snippet}</Sortable>
  <button class="btn" onclick={() => go('front/add')}>+ Add something else</button>
  <button class="btn s" onclick={() => { const old = list; void save(startPage(s.use, store.wide)); store.say('Back to the start', () => void save(old)); }}>Back to the start</button>
</Page>
