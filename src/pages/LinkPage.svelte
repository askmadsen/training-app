<script lang="ts">
  import Page from '../ui/Page.svelte';
  import { readLink } from '../lib/garmin';
  import { go, router } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import { sync } from '../lib/sync.svelte';
  const l = $derived(readLink(`?c=${router.route.query.get('c') ?? ''}`)); let busy = $state(false), err = $state('');
  async function yes() { busy = true; try { await sync.connect(l!.url, l!.code); if (!store.settings.started) await store.set('started', true); store.say('Linked. Your runs are on the way'); go('sync', true); } catch (e) { err = e instanceof Error ? e.message : 'That did not work'; } busy = false; }
</script>
<Page title="Link this device?" back="">{#if l}<p>Runs will be fetched through this connector:</p><div class="card"><b style="overflow-wrap:anywhere">{l.url}</b></div><p class="soft">Only say yes if the link is from your own other device.</p>{#if err}<p style="color:var(--bad)" role="alert">{err}</p>{/if}<button class="btn p" disabled={busy} onclick={yes}>{busy ? 'Testing' : 'Yes, link it'}</button>{:else}<p>The link is not complete. Copy it again on your other device.</p>{/if}</Page>
