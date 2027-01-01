<script lang="ts">
  /** The timer: get ready, hold, change side */
  import Page from '../ui/Page.svelte';
  import Pose from '../ui/Pose.svelte';
  import { stayOn } from '../lib/alarm';
  import { turned } from '../lib/poses';
  import { hms } from '../lib/dates';
  import { go } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import { timer } from '../lib/stretch-timer.svelte';
  import { after, stretchOf } from '../lib/stretching';
  let now = $state(Date.now()); const C = 2 * Math.PI * 128;
  $effect(() => { const off = stayOn(), i = setInterval(() => { now = Date.now(); void timer.tick(now); }, 150); return () => { off(); clearInterval(i); }; });
  const d = $derived(store.data), s = $derived(timer.session), t = $derived(timer.turn), it = $derived(t && s?.items[t.i]), x = $derived(it && stretchOf(d, it.stretchId)), left = $derived(Math.ceil(timer.left(now) - .02)), next = $derived(s && t && after(d, s, t)), names = { L: 'Left', R: 'Right', B: '' };
  const then = $derived(!next || !t || !s ? '' : next.i != t.i ? store.settings.autoNext ? stretchOf(d, s.items[next.i]!.stretchId).name : '' : next.side != t.side ? `${names[next.side]} side` : 'The next set');
  async function list() { await timer.stop(); go('stretching', true); }
</script>
{#snippet right()}<span class="soft" style="white-space:nowrap">{it && it.sets > 1 ? `Set ${t!.n + 1} of ${it.sets}` : s ? `${(t?.i ?? 0) + 1} of ${s.items.length}` : ''}</span>{/snippet}
{#snippet foot()}{#if t?.phase == 'ready'}<button class="btn" onclick={() => timer.more()}>+10 s</button><button class="btn p" onclick={() => timer.startNow()}>Start now</button>{:else}<button class={['btn', t?.left != null && 'p']} onclick={() => timer.pause()}>{t?.left != null ? 'Go on' : 'Pause'}</button><button class="btn" onclick={() => timer.skip()}>Skip</button>{/if}{/snippet}
{#if !t || !it || !x}<Page title="Nothing is going on" back="stretching"><button class="btn p" onclick={() => go('stretching', true)}>To the list</button></Page>{:else}
<Page title={x.name} back="stretching" {right} {foot}>
  {#if x.sides}<div class="seg" role="status" aria-label="{names[t.side]} side">{#each ['L', 'R'] as const as k}<span class={[t.side == k && 'now']}>{names[k]}{k == 'L' && t.side == 'R' ? ' ✓' : ''}</span>{/each}</div>{/if}
  {#if t.phase == 'ready'}
    <div style="display:grid;place-items:center"><Pose s={x} w={270} flip={turned(x, t.side)} /></div>
    <div class="c"><span class="soft" style="font-size:20px">{t.change ? 'Change to the right side' : 'Get ready'}</span><div class="num acc" role="timer" style="font-size:112px;line-height:1">{left}</div></div>
    {#if x.how && !t.change}<p class="c">{x.how}</p>{/if}
    <div class="row" style="justify-content:center;gap:24px">{#if t.left != null}<button class="link" onclick={() => timer.pause()}>Go on</button>{:else}<button class="link" onclick={() => timer.pause()}>Pause</button>{/if}<button class="link" onclick={() => timer.skip()}>Skip</button><button class="link" onclick={list}>The list</button></div>
    {#if t.from != null && s?.items[t.from]}{const was = $derived(t.from)}<button class="btn s" onclick={() => timer.again(was)}>One more set of {stretchOf(d, s.items[was]!.stretchId).name}</button>{/if}
  {:else}
    <div class="dial"><svg viewBox="0 0 286 286" aria-hidden="true"><circle cx="143" cy="143" r="128" fill="none" stroke="var(--line)" stroke-width="13" /><circle cx="143" cy="143" r="128" fill="none" stroke="var(--str)" stroke-width="13" stroke-linecap="round" stroke-dasharray="{C * Math.min(1, timer.left(now) / t.total)} {C}" transform="rotate(-90 143 143)" /></svg><div><Pose s={x} w={172} flip={turned(x, t.side)} /><b class="num" role="timer">{hms(left)}</b></div></div>
    <p class="c" style="font-size:20px"><b>{t.left != null ? 'Paused' : 'Hold'}</b></p>
    {#if then}<div class="card"><span class="soft">Then</span><h2 style="margin-top:2px">{then}</h2></div>{/if}
    <button class="btn s" onclick={() => timer.more1(t!.i)}>+1 set of this one</button>
    <button class="link c" onclick={list}>The list</button>
  {/if}
</Page>{/if}
<style>.seg span{flex:1;text-align:center;padding:8px 4px;border-radius:10px;font-weight:600}.seg .now{background:var(--str);color:var(--on)}.dial{position:relative;width:min(286px,100%);margin:auto}.dial svg{display:block;width:100%}.dial div{position:absolute;inset:0;display:grid;place-content:center;justify-items:center}.dial b{font-size:58px}</style>
