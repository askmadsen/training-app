<script lang="ts">
  /** Minutes for each muscle, coloured by level, with a dashed line at the goal, and thin ones at double and triple. Muscles the user has hidden are left out. */
  import { level, LEVELS, minutes, nameOf } from '../lib/stretching';
  import { store } from '../lib/store.svelte';
  import type { StretchMuscle } from '../lib/types';
  let { rows, goal }: { rows: [StretchMuscle, number][]; goal: number } = $props();
  const shown = $derived(rows.filter(([m]) => !store.settings.noBar.includes(m)));
  const top = $derived(Math.max(goal * 1.4, ...shown.map((r) => r[1] / 60 * 1.02))), marks = $derived([1, 2, 3].filter((k) => k * goal < top));
</script>
{#if shown.length}<div class="top" aria-hidden="true"><span></span><span class="t0"><em style="left:{goal / top * 100}%">goal {goal}</em></span></div>{:else if rows.length}<p class="soft sm">The muscles here are hidden. Choose them on the Stretch page.</p>{/if}
{#each shown as [m, s] (m)}<a href="#/smuscle/{m}" title="{nameOf(m)}: {minutes(s)}, {LEVELS[level(s, goal)]!.toLowerCase()}"><span>{nameOf(m)}</span><span class="t"><i style="width:{s / 60 / top * 100}%;background:var(--s{level(s, goal)})"></i>{#each marks as k}<u class={[k > 1 && 'far']} style="left:{k * goal / top * 100}%"></u>{/each}</span><b>{minutes(s)}</b></a>{/each}
<style>.top{display:grid;grid-template-columns:88px 1fr 58px;gap:12px;height:20px;font-size:13px;color:var(--soft)}.t0{position:relative}em{position:absolute;transform:translateX(-50%);font-style:normal;white-space:nowrap}a{display:grid;grid-template-columns:88px 1fr 58px;gap:12px;align-items:center;font-size:15.5px;min-height:34px;white-space:nowrap}.t{position:relative;height:13px;background:var(--line);border-radius:4px}i{position:absolute;inset:0 auto 0 0;border-radius:0 4px 4px 0}u{position:absolute;top:-10px;bottom:-11px;border-left:2px dashed var(--ink);margin-left:-1px}.far{border-left:1px solid var(--soft);top:0;bottom:0}b{text-align:right}</style>
