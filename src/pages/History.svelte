<script lang="ts">
  import Page from '../ui/Page.svelte';
  import { dayShort, MONTHS, ymd } from '../lib/dates';
  import { finished, setsOf } from '../lib/lifting';
  import { pace, sessions } from '../lib/running';
  import { finishedStretches, holdsOf, minutes, spent } from '../lib/stretching';
  import { store } from '../lib/store.svelte';
  const d = $derived(store.data), names = $derived([...new Set(finished(d).map((w) => w.name))].slice(0, 6)); let f = $state('All'), n = $state(40);
  /** The same colours as in My week */
  const COLOR = { w: 'var(--acc)', r: 'var(--run)', s: 'var(--str)' }, month = (t: number) => { const x = new Date(t), y = x.getFullYear(); return `${MONTHS[x.getMonth()]}${y == new Date(store.now).getFullYear() ? '' : ` ${y}`}`; };
  const list = $derived([...(f == 'Runs' || f == 'Stretching' ? [] : finished(d).filter((w) => f == 'All' || w.name == f).map((w) => ({ id: w.id, at: w.start, href: `#/w/${w.id}`, name: w.name, text: `${setsOf(d, w.id).length} sets, ${Math.max(1, Math.round((w.end! - w.start) / 60000))} min`, race: false }))), ...(store.settings.use != 'lift' && (f == 'All' || f == 'Runs') ? sessions(d.runs, store.settings.gap).map((s) => ({ id: s.id, at: s.start, href: `#/r/${s.id}`, name: s.kind, text: `${(s.dist / 1000).toFixed(1)} km, ${pace(s.time, s.dist)} per km`, race: s.race })) : []), ...(f == 'All' || f == 'Stretching' ? finishedStretches(d).map((x) => ({ id: x.id, at: x.start, href: `#/stretched/${x.id}`, name: x.name, text: `Stretching, ${minutes(spent(holdsOf(d, x.id)))}`, race: false })) : [])].sort((a, b) => b.at - a.at));
</script>
<Page title="History" back="lift">
  <div class="pills">{#each ['All', ...names, ...(d.runs.length && store.settings.use != 'lift' ? ['Runs'] : []), ...(d.sessions.some((x) => x.end) ? ['Stretching'] : [])] as x}<button class={['pill', f == x && 'on']} aria-pressed={f == x} onclick={() => { f = x; n = 40; }}>{x}</button>{/each}</div>
  {#if f == 'All' && new Set(list.map((x) => x.href[2])).size > 1}<div class="key">{#each [['w', 'Lifting'], ['r', 'Running'], ['s', 'Stretching']] as [k, t]}{#if list.some((x) => x.href[2] == k)}<span><i class="dot" style="background:{COLOR[k as 'w']}"></i>{t}</span>{/if}{/each}</div>{/if}
  {#each list.slice(0, n) as x, i (x.id)}{#if !i || month(x.at) != month(list[i - 1]!.at)}<h2 class="month">{month(x.at)}</h2>{/if}<a class="card row" href={x.href}><i class="kind" style="background:{COLOR[x.href[2] as 'w' | 'r' | 's']}"></i><span class="grow"><b>{x.name}</b> {#if x.race && x.name != 'Race'}<span class="tag race">Race</span>{/if}<br><span class="soft sm">{x.text}</span></span><span>{dayShort(ymd(x.at))}</span></a>{:else}<p class="soft">Everything you do shows up here.</p>{/each}
  {#if list.length > n}<button class="btn s" onclick={() => { n += 100; }}>Show more</button>{/if}
</Page>
<style>.kind{width:5px;align-self:stretch;border-radius:4px;flex:none}.dot{width:10px;height:10px;border-radius:50%}.month{margin-top:8px}</style>
