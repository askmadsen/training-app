<script lang="ts">
  import Page from '../ui/Page.svelte';
  import { readLink } from '../lib/garmin';
  import { go } from '../lib/router.svelte';
  import { sync } from '../lib/sync.svelte';
  import { store } from '../lib/store.svelte';
  let video = $state<HTMLVideoElement>(), msg = $state('Point the camera at the code'), bad = $state(false);
  $effect(() => { const v = video; if (!v) return; let stream: MediaStream | undefined, stop = false; void (async () => {
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); if (stop) return stream.getTracks().forEach((t) => t.stop()); v.srcObject = stream; await v.play(); } catch { bad = true; msg = 'The camera cannot be used here. Copy the link on the other device instead.'; return; }
    const read = (await import('jsqr')).default, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true })!;
    while (!stop) { if (v.videoWidth) { const k = Math.min(1, 640 / v.videoWidth); c.width = v.videoWidth * k; c.height = v.videoHeight * k; x.drawImage(v, 0, 0, c.width, c.height); const i = x.getImageData(0, 0, c.width, c.height), hit = read(i.data, i.width, i.height), l = hit && readLink(hit.data); if (l) { msg = 'Found it. Testing'; try { await sync.connect(l.url, l.code); if (stop) return; store.say('Linked. Your runs are on the way'); return go('sync', true); } catch (e) { msg = e instanceof Error ? e.message : 'That did not work'; await new Promise((r) => setTimeout(r, 2500)); } } } await new Promise((r) => setTimeout(r, 180)); } })(); return () => { stop = true; stream?.getTracks().forEach((t) => t.stop()); }; });
</script>
<Page title="Scan the code" back="garmin"><!-- svelte-ignore a11y_media_has_caption --><video bind:this={video} playsinline muted style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:var(--r);background:#000"></video><p class="c" role="status">{msg}</p>{#if bad}<a class="btn" href="#/garmin">Back</a>{/if}</Page>
