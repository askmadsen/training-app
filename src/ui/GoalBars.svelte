<script lang="ts">
  /** Minutes for each muscle, coloured by level, with a line at the goal, double and triple */
  import { level, LEVELS, minutes, nameOf } from '../lib/stretching';
  import type { StretchMuscle } from '../lib/types';
  let { rows, goal }: { rows: [StretchMuscle, number][]; goal: number } = $props();
  const top = $derived(Math.max(goal * 1.4, ...rows.map((r) => r[1] / 60 * 1.02))), marks = $derived([1, 2, 3].filter((k) => k * goal < top));
</script>
{#each rows as [m, s]}<a href="#/smuscle/{m}" title="{nameOf(m)}: {minutes(s)}, {LEVELS[level(s, goal)]!.toLowerCase()}"><span>{nameOf(m)}</span><span class="t"><i style="width:{s / 60 / top * 100}%;background:var(--s{level(s, goal)})"></i>{#each marks as k}<u class={[k > 1 && 'far']} style="left:{k * goal / top * 100}%"></u>{/each}</span><b>{minutes(s)}</b></a>{/each}
<style>a{display:grid;grid-template-columns:88px 1fr 58px;gap:12px;align-items:center;font-size:15.5px;min-height:34px;white-space:nowrap}.t{position:relative;height:13px;background:var(--line);border-radius:4px}i{position:absolute;inset:0 auto 0 0;border-radius:0 4px 4px 0}u{position:absolute;top:-4px;bottom:-4px;width:2px;background:var(--ink)}.far{background:var(--soft);top:-2px;bottom:-2px}b{text-align:right}</style>
