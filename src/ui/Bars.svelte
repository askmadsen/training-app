<script lang="ts">
  /** Standing bars. Point at one, or tap it, to see its number. */
  import { num } from '../lib/lifting';
  let { values, labels = [], h = 150, color = 'var(--acc)', faded = -1, all = false, format = num, titles = [], label, onpick }: { values: number[]; labels?: (string | number)[]; h?: number; color?: string; faded?: number; all?: boolean; format?: (n: number) => string; titles?: string[]; label: string; onpick?: (i: number) => void } = $props();
  let w = $state(320), at = $state(-1);
  const T = 24, B = $derived(labels.length ? 22 : 4), top = $derived(Math.max(...values, 0) || 1), step = $derived(w / Math.max(1, values.length)), bw = $derived(Math.max(2, Math.min(step * .66, 46))), best = $derived(values.indexOf(Math.max(...values))), shown = $derived(at >= 0 && at < values.length ? at : -1), y = $derived((n: number) => (h - B - T) * n / top), every = $derived(Math.ceil(26 / step));
</script>
<div bind:clientWidth={w} style="position:relative">
  <svg width="100%" height={h} role="img" aria-label="{label}: {values.map((v, i) => `${titles[i] ?? labels[i] ?? i + 1} ${format(v)}`).join(', ')}" style="display:block;overflow:visible">
    <line x1="0" x2={w} y1={h - B} y2={h - B} stroke="var(--line)" />
    {#each values as v, i}{const H = $derived(y(v))}{const X = $derived(i * step + (step - bw) / 2)}{const Y = $derived(h - B - H)}{const r = $derived(Math.min(4, H, bw / 2))}
      {#if v > 0}<path d="M{X} {h - B}V{Y + r}q0-{r} {r}-{r}h{bw - 2 * r}q{r} 0 {r} {r}V{h - B}z" fill={color} opacity={shown == i ? 1 : i == faded ? .45 : shown >= 0 ? .6 : 1} />{/if}
      {#if labels[i] != null && labels[i] !== '' && (all || i % every == (values.length - 1) % every)}<text x={X + bw / 2} y={h - 4} font-size="13" text-anchor="middle" fill="var(--soft)">{labels[i]}</text>{/if}
      {#if v > 0 && (shown >= 0 ? shown == i : all ? step > 24 : best == i)}<text x={Math.max(14, Math.min(w - 14, X + bw / 2))} y={Y - 7} font-size="14" font-weight="700" text-anchor="middle" fill="var(--ink)">{format(v)}</text>{/if}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <rect x={i * step} y="0" width={step} height={h} fill="transparent" onpointerenter={() => { at = i; }} onpointerleave={(e) => { if (e.pointerType == 'mouse') at = -1; }} onclick={() => { at = i; onpick?.(i); }} style={onpick ? 'cursor:pointer' : ''} />
    {/each}
  </svg>
</div>
