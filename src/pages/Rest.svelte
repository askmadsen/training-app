<script lang="ts">
  import Page from '../ui/Page.svelte';
  import { beep, stayOn } from '../lib/alarm';
  import { hms } from '../lib/dates';
  import { go } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  let t = $state(Date.now()), rung = false; const r = $derived(store.rest), left = $derived(r ? Math.max(0, (r.until - t) / 1000) : 0), C = 2 * Math.PI * 80;
  function next() { const to = store.rest?.next ?? 'workout'; store.stopRest(); go(to, true); }
  $effect(() => { const off = stayOn();
    const i = setInterval(() => { t = Date.now(); if (!store.rest) return; if (Date.now() >= store.rest.until && !rung) { rung = true; const late = Date.now() - store.rest.until > 5000; if (store.settings.sound && !late) beep([880, 880], [200, 100, 200]); next(); } }, 200); return () => { off(); clearInterval(i); }; });
</script>
{#snippet right()}<button class="btn s" onclick={() => go('rest-settings')}>Settings</button>{/snippet}
{#snippet foot()}<button class="btn p xl" onclick={next}>{r ? 'Skip the rest' : 'Next set'}</button>{/snippet}
<Page title="Rest" back="workout" {right} {foot}>
  <div class="ring" style="margin-top:26px"><svg viewBox="0 0 190 190" aria-hidden="true"><circle cx="95" cy="95" r="80" fill="none" stroke="var(--line)" stroke-width="16" /><circle cx="95" cy="95" r="80" fill="none" stroke="var(--acc)" stroke-width="16" stroke-linecap="round" stroke-dasharray="{C * Math.min(1, left / (r?.total || 1))} {C}" transform="rotate(-90 95 95)" /></svg><div class="num" role="timer">{hms(Math.ceil(left))}</div></div>
  <div class="row" style="margin:14px 0"><button class="btn grow" onclick={() => store.addRest(-15)}>−15 s</button><button class="btn grow" onclick={() => store.addRest(15)}>+15 s</button></div>
  {#if r}<div class="card"><span class="soft">Next</span><h2 style="margin:3px 0">{r.text}</h2>{#if r.last}<p class="soft">{r.last}</p>{/if}</div>{/if}
</Page>
