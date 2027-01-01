<script lang="ts">
  /** The session: all stretches, and what is done */
  import Page from '../ui/Page.svelte';
  import Pose from '../ui/Pose.svelte';
  import Switch from '../ui/Switch.svelte';
  import { once } from '../lib/actions';
  import { go } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import { timer } from '../lib/stretch-timer.svelte';
  import { holdsOf, howLong, placeIn, sidesOf, stretchOf } from '../lib/stretching';
  const d = $derived(store.data), s = $derived(timer.session), parts = $derived(s?.items.map((i) => ({ i, all: i.sets * sidesOf(stretchOf(d, i.stretchId)).length, n: holdsOf(d, s!.id, i.stretchId).length })) ?? []), done = $derived(parts.reduce((t, p) => t + Math.min(p.n, p.all), 0)), all = $derived(parts.reduce((t, p) => t + p.all, 0)), next = $derived(s?.items.findIndex((x, i) => !s!.skipped?.includes(x.stretchId) && !!placeIn(d, s!, i)) ?? -1);
  const finish = once(async () => { const id = s!.id; if (await timer.finish(s!)) go(`stretched/${id}`, true); else go('stretch', true); });
</script>
{#snippet right()}<b>{parts.filter((p) => p.n >= p.all).length} of {parts.length}</b>{/snippet}
{#snippet foot()}<button class={['btn', next < 0 && 'p']} onclick={finish}>{done ? 'Finish' : 'Stop'}</button>{#if next >= 0}<button class="btn p" onclick={() => timer.open(next)}>{done ? 'Go on' : 'Start'}</button>{/if}{/snippet}
{#if !s}<Page title="Nothing is going on" back="stretch"><button class="btn p" onclick={() => go('stretch', true)}>To Stretching</button></Page>{:else}
<Page title={s.name} back="stretch" {right} {foot}>
  <div class="bar"><i style="width:{all ? done / all * 100 : 0}%;background:var(--str)"></i></div>
  {#each parts as p, k (p.i.stretchId)}{const x = $derived(stretchOf(d, p.i.stretchId))}{const full = $derived(p.n >= p.all)}{#snippet inside()}<Pose s={x} w={66} tile /><span class="grow"><b>{x.name}</b><br><span class="soft sm">{howLong(d, p.i)}{full ? ', done' : p.n ? `, ${p.n} of ${p.all} done` : s!.skipped?.includes(p.i.stretchId) ? ', skipped' : ''}</span></span>{/snippet}
    {#if full}<div class="card row">{@render inside()}<button class="btn s" aria-label="One more set of {x.name}" onclick={() => timer.again(k)}>+1 set</button><span class="ck on" role="img" aria-label="Done">✓</span></div>{:else}<button class="card row" style={k == next ? 'border:2px solid var(--str)' : ''} aria-label={x.name} onclick={() => timer.open(k)}>{@render inside()}<span class="soft">›</span></button>{/if}{/each}
  <Switch on={store.settings.autoNext} label="Go on by itself" text="The next stretch starts when one is done" onchange={(v) => store.set('autoNext', v)} />
</Page>{/if}
