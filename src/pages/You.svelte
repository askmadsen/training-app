<script lang="ts">
  import Block from './Block.svelte';
  import Page from '../ui/Page.svelte';
  import { hidden } from '../lib/defaults';
  import { finish } from '../lib/actions';
  import { active, doneCount } from '../lib/lifting';
  import { go } from '../lib/router.svelte';
  import { timer } from '../lib/stretch-timer.svelte';
  import { store } from '../lib/store.svelte';
  import { weightAt } from '../lib/stats';
  import { daysAgo } from '../lib/dates';
  import type { Block as B } from '../lib/types';
  const s = $derived(store.settings), w = $derived(active(store.data)), kg = $derived(s.followWeight ? weightAt(store.data, store.today) : undefined);
  const SMALL = ['weight', 'muscle', 'pulse', 'shoes', 'race', 'own'], list = $derived((store.wide ? s.pc : s.phone).filter((b) => b.on && !hidden(b, s) && !(b.kind == 'weight' && !s.followWeight) && !(b.kind == 'race' && !s.race)));
  /** Small blocks sit two and two */
  const rows = $derived.by(() => { const out: B[][] = []; for (const b of list) { const l = out.at(-1); if (SMALL.includes(b.kind) && l?.length == 1 && SMALL.includes(l[0]!.kind)) l.push(b); else out.push([b]); } return out; });
  const old = $derived(!s.backupReminder || !(store.data.sets.length + store.data.holds.length) ? 0 : daysAgo(s.lastBackup ?? Math.min(...[...store.data.workouts, ...store.data.sessions].map((x) => x.start)), store.now)), ago = $derived(w ? Math.round((store.now - Math.max(w.start, ...store.data.sets.filter((x) => x.workoutId == w!.id).map((x) => x.at))) / 60000) : 0);
  const figure = $derived(list.find((b) => b.kind == 'figure')), rest = $derived(list.filter((b) => b.kind != 'figure'));
</script>
{#snippet right()}{#if !store.wide}<b>{s.height} cm</b>{#if kg}<a href="#/weight" style="padding:9px 0"><b>{kg.toFixed(1)} kg</b></a>{/if}<a href="#/settings" aria-label="Settings" style="font-size:22px;padding:6px 0 6px 8px" class="soft">⚙</a>{:else}<button class="btn s" onclick={() => go('front')}>My front page</button>{/if}{/snippet}
<Page title="You" {right} wide={store.wide}>
  {#if w}<div class="card on"><b>{w.name} is not finished</b><p class="soft sm" style="margin:3px 0 11px">{doneCount(store.data, w)} of {w.items.length} exercises, {ago < 2 ? 'just now' : ago < 120 ? `${ago} minutes ago` : `${Math.round(ago / 60)} hours ago`}</p><div class="row"><button class="btn p s grow" onclick={() => go('workout')}>Continue</button><button class="btn s" onclick={async () => { const id = w!.id; if (await finish(w!)) go(`done/${id}`); }}>Finish it</button></div></div>{/if}
  {#if timer.session}<button class="card row" style="border:2px solid var(--str)" onclick={() => go('stretching')}><b class="grow">{timer.session.name} is not finished</b><b class="acc">Continue ›</b></button>{/if}
  {#if store.wide}<div class="cols" style="grid-template-columns:{figure ? 'minmax(0,1fr) minmax(0,1fr)' : '1fr'}">{#if figure}<div><Block b={figure} /></div>{/if}<div style="display:grid;grid-template-columns:1fr 1fr;align-items:start">{#each rest as b}<div style={['then', 'exercise', 'myweek'].includes(b.kind) ? 'grid-column:1/-1' : ''}><Block {b} half /></div>{/each}</div></div>
  {:else}{#each rows as r, i}{#if r.length == 2}<div class="two">{#each r as b}<Block {b} />{/each}</div>{:else}<Block b={r[0]!} />{/if}{#if i == 0 && !w && s.use != 'run'}<button class="btn p" onclick={() => go('lift')}>Start workout</button>{/if}{:else}{#if !w && s.use != 'run'}<button class="btn p" onclick={() => go('lift')}>Start workout</button>{/if}{/each}{/if}
  {#if old > 30}<a class="card row" href="#/backup"><span class="grow"><b>Time for a backup</b><br><span class="soft sm">{s.lastBackup ? `The last one is ${old} days old` : 'Your data is only on this device'}</span></span><span class="soft">›</span></a>{/if}
</Page>
