<script lang="ts">
  /** Everything that repeats, and what is planned only once */
  import Page from '../ui/Page.svelte';
  import { long } from '../lib/dates';
  import { go } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import { COLOR, nameOf, nextTime, PART_NAME, PARTS, repeating, when, type Plan } from '../lib/week';
  const d = $derived(store.data), today = $derived(store.today), s = $derived(store.settings), list = $derived(repeating(d, today).filter((p) => nameOf(d, p))), once = $derived(d.plans.filter((p) => p.date && p.date >= today && nameOf(d, p)).sort((a, b) => a.date! < b.date! ? -1 : 1)), off = $derived({ lift: s.use == 'run', run: s.use == 'lift', stretch: !s.stretch });
</script>
{#snippet foot()}<button class="btn p" onclick={() => go('week/add')}>+ Plan something</button>{/snippet}
{#snippet one(p: Plan, text: string)}<a class="card row" href="#/week/plan/{p.id}"><i style="width:5px;align-self:stretch;border-radius:4px;flex:none;background:{COLOR[p.part]}"></i><span class="grow"><b>{nameOf(d, p)}</b><br><span class="soft sm">{text}</span></span><span class="soft">›</span></a>{/snippet}
<Page title="My plan" back="week" {foot}>
  {#each PARTS.filter((k) => !off[k]) as k}{const l = $derived(list.filter((p) => p.part == k))}{#if l.length}<h2>{PART_NAME[k]}</h2>{#each l.toSorted((a, b) => Math.min(...a.days!) - Math.min(...b.days!)) as p (p.id)}{const n = $derived(nextTime(p, today))}{@render one(p, `${when(p).replace(/^./, (c) => c.toUpperCase())}${n && (p.every == 2 || p.from > today) ? `. Next: ${long(n)}` : ''}`)}{/each}{/if}{/each}
  {#if once.length}<h2>Only once</h2>{#each once.filter((p) => !off[p.part]) as p (p.id)}{@render one(p, when(p).replace(/^only /, ''))}{/each}{/if}
  {#if !list.length && !once.length}<p class="soft">What you plan is listed here. For example Push every Monday and Thursday, or stretching every day.</p>{/if}
</Page>
