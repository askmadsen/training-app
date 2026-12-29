<script lang="ts">
  import Page from '../ui/Page.svelte';
  import { addDays } from '../lib/dates';
  import { report, tryAll, type Check } from '../lib/garmin';
  import { store } from '../lib/store.svelte';
  import { sync } from '../lib/sync.svelte';
  let list = $state.raw<Check[]>([]), busy = $state(false), done = $state(false);
  async function go() { busy = true; done = false; list = []; await tryAll(sync.link!, store.today, addDays(store.today, -27), sync.fetcher, (c) => { list = [...list, c]; }); busy = false; done = true; }
</script>
<Page title="What does Garmin give?" back="sync">
  <p class="soft">Asks for one of everything, and shows what comes. Nothing is saved.</p>
  {#if !sync.link}<p>Connect Garmin first.</p>{:else}<button class="btn p" disabled={busy} onclick={go}>{busy ? 'Testing' : done ? 'Test again' : 'Test'}</button>{/if}
  {#each list as c}<div class="card row"><span class={['ck', c.ok && 'on']}>{c.ok ? '✓' : ''}</span><span class="grow"><b>{c.name}</b><br><span class="soft sm">{c.text}</span></span></div>{/each}
  {#if done}<button class="btn" onclick={async () => { await navigator.clipboard.writeText(report(list)); store.say('Copied'); }}>Copy the report</button><p class="soft sm">For whoever builds the app. It holds the names of Garmin’s fields and yes or no, never where you ran, your numbers or your key.</p>{/if}
</Page>
