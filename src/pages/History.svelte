<script lang="ts">
  import Page from '../ui/Page.svelte';
  import { dayShort, ymd } from '../lib/dates';
  import { finished, setsOf } from '../lib/lifting';
  import { pace, sessions } from '../lib/running';
  import { finishedStretches, holdsOf, minutes, spent } from '../lib/stretching';
  import { store } from '../lib/store.svelte';
  const d = $derived(store.data), names = $derived([...new Set(finished(d).map((w) => w.name))].slice(0, 6)); let f = $state('All'), n = $state(40);
  const list = $derived([...(f == 'Runs' || f == 'Stretching' ? [] : finished(d).filter((w) => f == 'All' || w.name == f).map((w) => ({ id: w.id, at: w.start, href: `#/w/${w.id}`, name: w.name, text: `${setsOf(d, w.id).length} sets, ${Math.max(1, Math.round((w.end! - w.start) / 60000))} min`, race: false }))), ...(store.settings.use != 'lift' && (f == 'All' || f == 'Runs') ? sessions(d.runs, store.settings.gap).map((s) => ({ id: s.id, at: s.start, href: `#/r/${s.id}`, name: s.kind, text: `${(s.dist / 1000).toFixed(1)} km, ${pace(s.time, s.dist)} per km`, race: s.race })) : []), ...(f == 'All' || f == 'Stretching' ? finishedStretches(d).map((x) => ({ id: x.id, at: x.start, href: `#/stretched/${x.id}`, name: x.name, text: `Stretching, ${minutes(spent(holdsOf(d, x.id)))}`, race: false })) : [])].sort((a, b) => b.at - a.at));
</script>
<Page title="History" back="lift">
  <div class="pills">{#each ['All', ...names, ...(d.runs.length && store.settings.use != 'lift' ? ['Runs'] : []), ...(d.sessions.some((x) => x.end) ? ['Stretching'] : [])] as x}<button class={['pill', f == x && 'on']} aria-pressed={f == x} onclick={() => { f = x; n = 40; }}>{x}</button>{/each}</div>
  {#each list.slice(0, n) as x (x.id)}<a class="card row" href={x.href}><span class="grow"><b>{x.name}</b> {#if x.race && x.name != 'Race'}<span class="tag race">Race</span>{/if}<br><span class="soft sm">{x.text}</span></span><span>{dayShort(ymd(x.at))}{new Date(x.at).getFullYear() != new Date(store.now).getFullYear() ? ` ${new Date(x.at).getFullYear()}` : ''}</span></a>{:else}<p class="soft">Everything you do shows up here.</p>{/each}
  {#if list.length > n}<button class="btn s" onclick={() => { n += 100; }}>Show more</button>{/if}
</Page>
