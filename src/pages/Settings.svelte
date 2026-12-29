<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Seg from '../ui/Seg.svelte';
  import Switch from '../ui/Switch.svelte';
  import { REPO } from '../lib/config';
  import { demo } from '../lib/db';
  import { ago, daysAgo, hms } from '../lib/dates';
  import { useFor } from '../lib/actions';
  import { store } from '../lib/store.svelte';
  import { sync } from '../lib/sync.svelte';
  import type { Settings } from '../lib/types';
  type Row = [to: string, title: string, text: string];
  const s = $derived(store.settings), groups = $derived<[string, Row[]][]>([
    ['You', [['figure', 'Your figure', ''], ['front', 'My front page', ''], ['week', 'My week', '']]],
    ['Lifting', s.use == 'run' ? [] : [['exercises', 'Exercises and gyms', ''], ['rule', 'More weight', s.more.on ? 'On' : 'Off'], ['rest-settings', 'Rest timer', s.rest ? hms(s.rest) : 'Off']]],
    ['Running', s.use == 'lift' ? [] : [['shoes', 'Shoes', ''], ['sync', 'Runs and sync', sync.link ? 'Garmin' : 'Not connected']]],
    ['Stretching', s.stretch ? [['stretch-settings', 'Goal and timer', `goal ${s.stretchGoal} min`]] : []],
    ['Your data', [['backup', 'Backup', s.lastBackup ? ago(daysAgo(s.lastBackup, store.now)) : 'Never saved']]],
  ]);
  // Stretching is separate, because everyone can stretch
</script>
<Page title="Settings" back="">
  {#each groups.filter((g) => g[1].length) as [name, rows] (name)}<section><h2>{name}</h2><div class="card box">{#each rows as [to, t, x] (to)}<a class="li" href="#/{to}"><b class="grow">{t}</b><span class="soft">{x} ›</span></a>{/each}</div></section>{/each}
  <h2>The app</h2>
  <div><span class="lab">I use the app for</span><Seg label="I use the app for" options={[['both', 'Both'], ['lift', 'Lifting'], ['run', 'Running']] as [Settings['use'], string][]} value={s.use} onchange={useFor} /></div>
  <Switch on={s.stretch} label="Stretching" text="Off: you never see it anywhere" onchange={(v) => store.set('stretch', v)} />
  <a class="card row" href={demo ? location.pathname : '?demo'}><span class="grow"><b>{demo ? 'Back to my own data' : 'Look around with made-up data'}</b><br><span class="soft sm">{demo ? 'You are looking at made-up numbers' : 'Your own data is not touched'}</span></span><span class="soft">›</span></a>
  <p class="soft sm">Version {__VERSION__}. No account, no ads, and nobody else can see your data.{#if REPO} <a class="link" href={REPO} target="_blank" rel="noreferrer">Guide and code ›</a>{/if}</p>
</Page>
<style>.box{padding:0 16px;margin-top:8px}</style>
