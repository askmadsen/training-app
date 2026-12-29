<script lang="ts">
  import qr from 'qrcode-generator';
  import Page from '../ui/Page.svelte';
  import { appPage } from '../lib/config';
  import { makeLink } from '../lib/garmin';
  import { store } from '../lib/store.svelte';
  import { sync } from '../lib/sync.svelte';
  const link = $derived(sync.link ? makeLink(sync.link, appPage()) : ''), svg = $derived.by(() => { if (!link) return ''; const q = qr(0, 'M'); q.addData(link); q.make(); return q.createSvgTag({ scalable: true, margin: 3 }); });
</script>
<Page title="Add another device" back="sync">{#if !link}<p>Connect Garmin on this device first.</p><a class="btn p" href="#/garmin">Connect Garmin</a>{:else}
  <p class="soft">Your connector is already made. The other device only needs to know about it.</p><div class="qr" role="img" aria-label="Code for the other device">{@html svg}</div>
  <div class="card row" style="align-items:flex-start"><span class="ck">1</span><div class="grow"><b>Open the app on the other device</b><p class="soft sm">Choose <b>Run → Connect Garmin → I have a connector</b>.</p></div></div><div class="card row" style="align-items:flex-start"><span class="ck">2</span><div class="grow"><b>Scan this code in the app</b><p class="soft sm">Not with the camera app. No camera? Send yourself the link, and paste it.</p></div></div>
  <button class="btn" onclick={async () => { await navigator.clipboard.writeText(link); store.say('Copied'); }}>Copy the link</button><div class="y"><b>Keep it to yourself</b><p class="soft sm">Anyone with this code can see your runs.</p></div>{/if}</Page>
<style>.qr{width:260px;margin:auto;background:#fff;border-radius:14px;overflow:hidden}.qr :global(svg){display:block;width:100%;height:auto}</style>
