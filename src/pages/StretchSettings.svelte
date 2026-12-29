<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Stepper from '../ui/Stepper.svelte';
  import Switch from '../ui/Switch.svelte';
  import { store } from '../lib/store.svelte';
  const s = $derived(store.settings);
</script>
<Page title="Stretching" back="stretch">
  <div class="card"><Stepper label="Goal for each muscle, minutes a week" size={46} min={1} max={60} value={s.stretchGoal} onchange={(v) => store.set('stretchGoal', v)} /></div>
  <p class="soft sm">Counted for one side. A minute on each leg is one minute, because each leg only got one.</p>
  <div class="card"><Stepper label="Time to get ready, seconds" size={46} min={0} max={120} step={5} value={s.ready} onchange={(v) => store.set('ready', v)} /></div>
  <Switch on={s.autoNext} label="Go on by itself" text="The next stretch starts when one is done" onchange={(v) => store.set('autoNext', v)} />
  <Switch on={s.sound} label="Sound and vibration" text="Also for the rest timer" onchange={(v) => store.set('sound', v)} />
</Page>
