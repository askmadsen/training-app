<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Shoe from '../ui/Shoe.svelte';
  import Used from '../ui/Used.svelte';
  import { go } from '../lib/router.svelte';
  import { shoeKm } from '../lib/running';
  import { store } from '../lib/store.svelte';
  const d = $derived(store.data), list = $derived(d.shoes.filter((s) => !s.retired).sort((a, b) => +b.isDefault - +a.isDefault)), old = $derived(d.shoes.filter((s) => s.retired)); let more = $state(false);
</script>
{#snippet right()}<button class="btn p s" onclick={() => go('shoe/new')}>+ New</button>{/snippet}
{#snippet one(s: (typeof list)[0])}{const n = $derived(shoeKm(d, s))}<a class="card" href="#/shoe/{s.id}"><span class="row" style="gap:16px"><Shoe color={s.color} worn={n / s.limit} w={132} /><span><b class="num" style="font-size:27px">{Math.round(n)} km</b><br><span class="soft sm">of {s.limit}</span>{#if !s.retired}<br><Used {s} />{/if}</span></span><span class="row sb" style="margin-top:9px"><b>{s.name}</b>{#if s.isDefault}<span class="tag">Default</span>{:else if n >= s.limit}<span class="soft sm">Worn out</span>{:else if n > s.limit * .9}<span class="soft sm">Nearly worn out</span>{:else if s.for.length}<span class="soft sm">{s.for.join(', ')}</span>{/if}</span></a>{/snippet}
<Page title="Shoes" back="run" {right}>
  {#each list as s (s.id)}{@render one(s)}{:else}<p class="soft">Add the pair you run in now. New runs are counted on it by themselves.</p>{/each}
  {#if list.length}<p class="soft sm">New runs go to the default pair. The filled part of the sole shows how much is used. <b>Used today or yesterday</b> is shown in yellow, in case you want to give a pair a day of rest.</p>{/if}
  {#if old.length}<button class="row sb" style="min-height:44px" onclick={() => { more = !more; }}><b>Retired</b><span class="soft">{old.length} {old.length == 1 ? 'pair' : 'pairs'} {more ? '⌃' : '›'}</span></button>{#if more}{#each old as s (s.id)}{@render one(s)}{/each}{/if}{/if}
</Page>
