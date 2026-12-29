<script lang="ts">
  import Body from '../ui/Body.svelte'; import { uses } from '../lib/body';
  import { hms, short, ymd } from '../lib/dates'; import { byPart, fmtSet, machineName, records } from '../lib/lifting'; import { distName, km, pb } from '../lib/running'; import { store } from '../lib/store.svelte';
  let { plain = false, what }: { plain?: boolean; what?: 'lift' | 'run' } = $props();
  const d = $derived(store.data), s = $derived(store.settings), lift = $derived(what != 'run' && s.use != 'run' ? records(d) : []), y = (t: number) => `${short(ymd(t))}${new Date(t).getFullYear() == new Date(store.now).getFullYear() ? '' : ` ${new Date(t).getFullYear()}`}`, run = $derived(what != 'lift' && s.use != 'lift' ? s.dists.map((m) => ({ m, p: pb(d.runs, m) })) : []), long = $derived(run.length || what == 'run' ? d.runs.toSorted((a, b) => b.dist - a.dist)[0] : undefined), cls = $derived(plain ? 'li' : 'card row');
</script>
{#snippet one(r: (typeof lift)[0])}<a class={cls} href="#/progress/{r.e.id}{r.machine ? `?m=${r.machine.id}` : ''}">{#if !plain}<Body use={uses(r.e)} />{/if}<span class="grow"><b>{r.e.name}</b><br><span class="soft sm">{y(r.best.set.at)}{r.machine && (r.machine.label || d.gyms.length > 1) ? `, ${machineName(r.machine, d)}` : ''}</span></span><b>{fmtSet(r.best.set, r.e)}</b></a>{/snippet}
{#if plain}{#each lift.slice(0, 8) as r}{@render one(r)}{/each}{:else}{#each byPart(lift, (r) => r.e) as [part, l] (part)}<h2>{part}</h2>{#each l as r}{@render one(r)}{/each}{/each}{/if}
{#each run as r}<a class={cls} href={r.p ? `#/r/${r.p.run.id}/only` : '#/run'}><span class="grow"><b>{distName(r.m)}</b><br><span class="soft sm">{r.p ? `${y(r.p.run.start)}${r.p.run.race ? ', race' : r.p.inside ? `, inside a ${Math.round(r.p.run.dist / 1000)} km run` : ''}` : 'Not run yet'}</span></span><b>{r.p ? hms(r.p.time) : '–'}</b></a>{/each}
{#if long}<a class={cls} href="#/r/{long.id}/only"><span class="grow"><b>Longest run</b><br><span class="soft sm">{y(long.start)}</span></span><b>{km(long.dist)} km</b></a>{/if}
{#if !lift.length && !run.length}<p class="soft">Records show up when you have trained.</p>{/if}
