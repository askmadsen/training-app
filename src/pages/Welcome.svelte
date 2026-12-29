<script lang="ts">
  import Figure from '../ui/Figure.svelte';
  import Opt from '../ui/Opt.svelte';
  import Page from '../ui/Page.svelte';
  import Stepper from '../ui/Stepper.svelte';
  import Switch from '../ui/Switch.svelte';
  import Shapes from './Shapes.svelte';
  import { go } from '../lib/router.svelte';
  import { startPage } from '../lib/defaults';
  import { store } from '../lib/store.svelte';
  const s = $derived(store.settings); let step = $state(1), use = $state<'both' | 'lift' | 'run'>('both');
  async function next() { await store.set('use', use); await store.set('phone', startPage(use)); await store.set('pc', startPage(use, true)); step = 2; scrollTo(0, 0); }
  async function done() { await store.set('started', true); go('', true); }
</script>
{#snippet foot()}{#if step == 1}<button class="btn p" onclick={next}>Next</button>{:else}<button class="btn" onclick={done}>Skip</button><button class="btn p" onclick={done}>Done</button>{/if}{/snippet}
{#if step == 1}<Page title="What do you train?" {foot}><Figure h={280} colors={{ chest: 'var(--d1)', shoulders: 'var(--d1)', biceps: 'var(--d2)', abs: 'var(--d3)', quads: 'var(--d1)', shins: 'var(--d2)', forearms: 'var(--d2)' }} />
  <Opt on={use == 'both'} title="Lifting and running" onclick={() => { use = 'both'; }} /><Opt on={use == 'lift'} title="Lifting" text="Hides everything about running" onclick={() => { use = 'lift'; }} /><Opt on={use == 'run'} title="Running" text="Hides everything about weights" onclick={() => { use = 'run'; }} />
  <Switch on={s.stretch} label="Stretching too" text="With a timer, and minutes per muscle" onchange={(v) => store.set('stretch', v)} />
  <p class="soft sm">Running needs a Garmin watch. No account. Works without internet.</p><p class="sm"><a class="link" href="#/backup">I have a backup</a> · <a class="link" href="?demo">Look around with made-up data</a></p></Page>
{:else}<Page title="A little about you" {foot}><p class="soft" style="margin-top:-8px">Everything can be changed later.</p><div class="card"><Stepper label="Height" unit="cm" size={40} min={120} max={220} value={s.height} onchange={(v) => store.set('height', v)} /></div><div><span class="lab">Your figure</span><Shapes h={216} /></div><Switch on={s.followWeight} label="Follow my weight" text="Off: you never see it anywhere" onchange={(v) => store.set('followWeight', v)} /><p class="soft sm">Something else, such as waist in cm? Add it later under <b>⚙ → My front page</b>.</p></Page>{/if}
