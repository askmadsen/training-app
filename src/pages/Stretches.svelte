<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Pose from '../ui/Pose.svelte';
  import { alike } from '../lib/exercises';
  import { go, router } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import { timer } from '../lib/stretch-timer.svelte';
  import { allStretches, nameOf } from '../lib/stretching';
  import type { Stretch, StretchMuscle } from '../lib/types';
  /** to: ['routine', id] adds to a routine, ['one'] starts one at once, nothing shows them all */
  let { to }: { to: string[] } = $props(); let q = $state(''), g = $state('All');
  const GROUPS: Record<string, StretchMuscle[]> = { Legs: ['quads', 'hamstrings', 'calves', 'shins', 'feet', 'outer thigh', 'adductors'], Hips: ['glutes', 'hip flexors', 'adductors', 'outer thigh'], Back: ['back', 'lower back', 'abs', 'obliques', 'traps'], Upper: ['chest', 'shoulders', 'triceps', 'biceps', 'forearms', 'traps'] };
  const d = $derived(store.data), r = $derived(to[0] == 'routine' ? d.routines.find((x) => x.id == to[1]) : undefined), used = $derived([...d.holds.reduce((m, h) => m.set(h.stretchId, (m.get(h.stretchId) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]).map((x) => x[0]));
  const text = $derived(q.trim().toLowerCase()), hit = (s: Stretch) => !text || `${s.name} ${s.main.join(' ')}`.toLowerCase().includes(text) || alike(s.name, text) > .6;
  const list = $derived(allStretches(d).filter((s) => hit(s) && (g == 'All' || s.main.some((m) => GROUPS[g]!.includes(m)))).sort((a, b) => (used.indexOf(b.id) >= 0 ? 1 : 0) - (used.indexOf(a.id) >= 0 ? 1 : 0)));
  async function tap(s: Stretch) {
    if (to[0] == 'one') return timer.one(s.id);
    if (r) { const has = r.items.some((i) => i.stretchId == s.id); return void store.put('routines', { ...r, items: has ? r.items.filter((i) => i.stretchId != s.id) : [...r.items, { stretchId: s.id, hold: 60, sets: 1 }] }); }
    go(`stretch-edit/${s.id}`);
  }
</script>
{#snippet right()}{#if r}<button class="btn p s" onclick={() => router.back(`routine/${r!.id}`)}>Done</button>{/if}{/snippet}
<Page title={r ? 'Add stretches' : to[0] == 'one' ? 'One stretch' : 'All stretches'} back={r ? `routine/${r.id}` : 'stretch'} {right}>
  <label class="fld"><input type="search" placeholder="Search, or write a new name" aria-label="Search" bind:value={q}></label>
  <div class="pills">{#each ['All', ...Object.keys(GROUPS)] as x}<button class={['pill', g == x && 'on']} aria-pressed={g == x} onclick={() => { g = x; }}>{x}</button>{/each}</div>
  {#if to[0] == 'one'}<p class="soft sm">Tap one, and it starts: 60 seconds{store.settings.ready ? `, after ${store.settings.ready} to get ready` : ''}.</p>{/if}
  {#each list as s (s.id)}{const on = $derived(!!r?.items.some((i) => i.stretchId == s.id))}<button class={['card row', on && 'on']} aria-pressed={r ? on : undefined} onclick={() => tap(s)}><Pose {s} w={72} tile /><span class="grow"><b>{s.name}</b><br><span class="soft sm">{s.main.map(nameOf).join(', ')}{s.sides ? ' · each side' : ''}</span></span>{#if on}<span class="ck on">✓</span>{:else if r}<span class="acc" style="font-size:24px">+</span>{/if}</button>{:else}<p class="soft">Nothing found.</p>{/each}
  <button class="btn" onclick={() => go(`stretch-edit/new/${to.join('/')}?q=${encodeURIComponent(q.trim())}`)}>+ New stretch{q.trim() ? `: ${q.trim()}` : ''}</button>
</Page>
