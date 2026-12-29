<script lang="ts">
  import Page from '../ui/Page.svelte';
  import { DEPLOY, GARMIN_KEY, REPO } from '../lib/config';
  import { readLink } from '../lib/garmin';
  import { go } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import { sync } from '../lib/sync.svelte';
  let url = $state(''), busy = $state(false), err = $state(''), have = $state(false), paste = $state('');
  async function copy() { try { await navigator.clipboard.writeText(sync.code); store.say('Copied'); } catch { store.say('Hold the code to copy it'); } }
  async function test(u: string, code?: string) { busy = true; err = ''; try { await sync.connect(u, code); store.say('Linked. Your runs are on the way'); go('sync', true); } catch (e) { err = e instanceof Error ? e.message : 'That did not work'; } busy = false; }
  function link() { const l = readLink(paste); if (!l) { err = 'That is not a link from another device'; return; } void test(l.url, l.code); }
</script>
<Page title={have ? 'I have a connector' : 'Connect Garmin'} back="run">
  {#if have}
    <p class="soft">On the device that is already linked: <b>⚙ → Runs and sync → Add another device</b>.</p><button class="btn p" onclick={() => go('scan')}>Scan the code</button>
    <div class="card stack"><b>No camera?</b><p class="soft sm">Send yourself the link from the other device, and paste it here.</p><label class="fld"><input aria-label="Link from the other device" placeholder="https://…" bind:value={paste}></label><button class="btn s" disabled={!paste.trim() || busy} onclick={link}>{busy ? 'Testing' : 'Test and link'}</button></div>
    {#if err}<p style="color:var(--bad)" role="alert">{err}</p>{/if}<button class="btn s" onclick={() => { have = false; err = ''; }}>I do not have one yet</button>
  {:else}
    <p class="soft sm">You do this once. A PC is easiest, if you have one.</p>
    <div class="card row" style="align-items:flex-start"><span class="ck">1</span><div class="grow"><b>Make your key at Garmin</b><p class="soft sm" style="margin-bottom:9px">Log in, choose <b>Create Key</b>, and copy it. Garmin only shows it once.</p><a class="btn s" target="_blank" rel="noreferrer" href={GARMIN_KEY}>Open Garmin</a></div></div>
    <div class="card row" style="align-items:flex-start"><span class="ck">2</span><div class="grow stack"><div><b>Make your connector</b><p class="soft sm">Paste two things there: your Garmin key, and this app code.</p></div><button class="fld" onclick={copy}><b style="font-size:14.5px;user-select:all;-webkit-user-select:all">{sync.code}</b><b class="acc">Copy</b></button>{#if DEPLOY}<a class="btn p s" target="_blank" rel="noreferrer" href={DEPLOY}>Open Cloudflare</a>{:else}<p class="soft sm">The app is running from your own computer. Start the connector there with <b>npm run connector</b>, and use the address <b>http://localhost:8787</b>.</p>{/if}</div></div>
    <div class="card row" style="align-items:flex-start"><span class="ck">3</span><form class="grow stack" onsubmit={(e) => { e.preventDefault(); void test(url); }}><div><b>Link this app</b><p class="soft sm">Paste the address of your connector.</p></div><label class="fld"><input aria-label="Address of your connector" inputmode="url" autocapitalize="off" autocomplete="off" placeholder="https://…workers.dev" bind:value={url}></label>{#if err}<p style="color:var(--bad)" role="alert">{err}</p>{/if}<button class="btn s" disabled={!url.trim() || busy}>{busy ? 'Testing' : 'Test and link'}</button></form></div>
    <div class="y"><b>Never paste your Garmin key in this app</b><p class="soft sm">It only belongs in your own connector.</p></div>
    <div class="row"><button class="btn s grow" onclick={() => { have = true; err = ''; }}>I have a connector</button>{#if REPO}<a class="btn s grow" target="_blank" rel="noreferrer" href="{REPO}#141-connect-garmin">Show me how</a>{/if}</div>
  {/if}
</Page>
