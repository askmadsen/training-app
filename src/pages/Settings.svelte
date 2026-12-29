<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Seg from '../ui/Seg.svelte';
  import Switch from '../ui/Switch.svelte';
  import { REPO } from '../lib/config';
  import { demo } from '../lib/db';
  import { ago, daysAgo, hms } from '../lib/dates';
  import { startPage } from '../lib/defaults';
  import { store } from '../lib/store.svelte';
  import { sync } from '../lib/sync.svelte';
  import type { Settings } from '../lib/types';
  const s = $derived(store.settings), rows = $derived<[string, string, string][]>([['figure', 'Your figure', ''], ['front', 'My front page', ''], ['week', 'My week', ''], ...(s.use == 'run' ? [] : [['exercises', 'Exercises and gyms', ''], ['rule', 'More weight', s.more.on ? 'On' : 'Off'], ['rest-settings', 'Rest timer', s.rest ? hms(s.rest) : 'Off']] as [string, string, string][]), ...(s.stretch ? [['stretch-settings', 'Stretching', `goal ${s.stretchGoal} min`]] as [string, string, string][] : []), ...(s.use == 'lift' ? [] : [['shoes', 'Shoes', ''], ['sync', 'Runs and sync', sync.link ? 'Garmin' : 'Not connected']] as [string, string, string][]), ['backup', 'Backup', s.lastBackup ? ago(daysAgo(s.lastBackup, store.now)) : 'Never saved']]);
  // Stretching is separate, because everyone can stretch
  const same = (a: unknown, b: unknown) => JSON.stringify(a) == JSON.stringify(b);
  /** The front pages follow, unless the user made their own */
  async function use(v: Settings['use']) { const was = s.use; for (const [k, pc] of [['phone', false], ['pc', true]] as const) if (same(s[k], startPage(was, pc))) await store.set(k, startPage(v, pc)); await store.set('use', v); }
</script>
<Page title="Settings" back="">
  {#each rows as [to, t, x]}<a class="card row" href="#/{to}"><b class="grow">{t}</b><span class="soft">{x} ›</span></a>{/each}
  <div><span class="lab">I use the app for</span><Seg label="I use the app for" options={[['both', 'Both'], ['lift', 'Lifting'], ['run', 'Running']] as [Settings['use'], string][]} value={s.use} onchange={use} /></div>
  <Switch on={s.stretch} label="Stretching" text="Off: you never see it anywhere" onchange={(v) => store.set('stretch', v)} />
  <a class="card row" href={demo ? location.pathname : '?demo'}><span class="grow"><b>{demo ? 'Back to my own data' : 'Look around with made-up data'}</b><br><span class="soft sm">{demo ? 'You are looking at made-up numbers' : 'Your own data is not touched'}</span></span><span class="soft">›</span></a>
  <p class="soft sm">Version {__VERSION__}. No account, no ads, and nobody else can see your data.{#if REPO} <a class="link" href={REPO} target="_blank" rel="noreferrer">Guide and code ›</a>{/if}</p>
</Page>
