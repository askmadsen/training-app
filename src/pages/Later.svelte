<script lang="ts">
  /** A workout that is already done: when was it, and what did you train? */
  import Page from '../ui/Page.svelte';
  import Stepper from '../ui/Stepper.svelte';
  import { beginLater, once } from '../lib/actions';
  import { clock, fromYmd } from '../lib/dates';
  import { exercise } from '../lib/lifting';
  import { go, router } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import type { Training } from '../lib/types';
  const q = router.route.query; /* from My week: the day and the training are known */
  let minutes = $state(60), date = $state(q.get('date') ?? store.today), typed = $state<string>();
  /** Most are written down right after, so it starts as one that has just ended */
  const time = $derived(typed ?? clock(store.now - minutes * 60000)), d = $derived(store.data), list = $derived(d.trainings.toSorted((a, b) => +(b.id == q.get('t')) - +(a.id == q.get('t')) || a.order - b.order));
  const start = once(async (t?: Training) => { const [h = 12, m = 0] = time.split(':').map(Number), w = await beginLater(t, Math.min(fromYmd(date || store.today).getTime() + (h * 60 + m) * 60000, Date.now() - 60000), minutes); go(`fill/${w.id}`, true); });
</script>
<Page title="When was it?" back="lift">
  <label class="fld"><span>Date</span><input type="date" style="text-align:right" max={store.today} bind:value={date}></label>
  <label class="fld"><span>Started</span><input type="time" style="text-align:right" value={time} onchange={(e) => { typed = e.currentTarget.value || undefined; }}></label>
  <div class="card"><Stepper label="Minutes" size={40} min={5} max={600} step={5} value={minutes} onchange={(v) => { minutes = v; }} /></div>
  <h2>What did you train?</h2>
  {#each list as t (t.id)}<button class={['card row', t.id == q.get('t') && 'on']} onclick={() => start(t)}><span class="grow"><b>{t.name}</b><br><span class="soft sm">{t.items.map((i) => exercise(d, i.exerciseId).name).join(', ') || 'No exercises yet'}</span></span><span class="soft">›</span></button>{/each}
  <button class="card row" onclick={() => start()}><span class="grow"><b>Something else</b><br><span class="soft sm">Add the exercises as you write</span></span><span class="soft">›</span></button>
</Page>
