<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Pills from '../ui/Pills.svelte';
  import Stepper from '../ui/Stepper.svelte';
  import Shapes from './Shapes.svelte';
  import Switch from '../ui/Switch.svelte';
  import { weightAt } from '../lib/stats';
  import { store } from '../lib/store.svelte';
  const s = $derived(store.settings), HAIR = [['#2f2620', 'Black'], ['#5a4636', 'Brown'], ['#d9b36a', 'Fair'], ['#a9a9ab', 'Grey']] as const, kg = $derived(weightAt(store.data, store.today));
</script>
<Page title="Your figure" back="settings">
  <Shapes h={300} />
  <div><span class="lab">Hair</span><div class="row sb wrap"><Pills label="Hair" options={[['short', 'Short'], ['long', 'Long'], ['none', 'None']]} value={s.hair} onchange={(v) => store.set('hair', v as 'short')} /><div class="sws">{#each HAIR as [c, n]}<button aria-label={n} class={[s.hairColor == c && 'on']} style="background:{c}" onclick={() => store.set('hairColor', c)}></button>{/each}</div></div></div>
  <div class="card"><Stepper label="Height" unit="cm" value={s.height} min={120} max={220} size={40} onchange={(v) => store.set('height', v)} /></div>
  <Switch on={s.followWeight} label="Follow my weight" text="Off: you never see it anywhere" onchange={(v) => store.set('followWeight', v)} />
  {#if s.followWeight}<a class="card row" href="#/weight"><b class="grow">Weight</b><span class="soft">{kg ? `${kg.toFixed(1)} kg` : 'Add'} ›</span></a>{/if}
  <p class="soft sm">Your weight never changes the figure.</p>
</Page>
