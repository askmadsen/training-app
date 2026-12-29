<script lang="ts">
  /** A line over time. x are times or numbers. Point at it to see the date and the number. */
  import { num } from '../lib/lifting';
  import { MON } from '../lib/dates';
  interface P { x: number; v: number }
  let { points, h = 190, color = 'var(--acc)', goal, format = num, down = false, area = false, label, xlabel }: { points: P[]; h?: number; color?: string; goal?: number; format?: (n: number) => string; down?: boolean; area?: boolean; label: string; xlabel?: (x: number) => string } = $props();
  let w = $state(320), at = $state(-1);
  const p = $derived([...points].sort((a, b) => a.x - b.x)), all = $derived([...p.map((q) => q.v), ...(goal == null ? [] : [goal])]);
  const scale = $derived.by(() => { let lo = Math.min(...all), hi = Math.max(...all); if (hi - lo < 1e-9) { lo -= Math.abs(lo) * .05 || 1; hi += Math.abs(hi) * .05 || 1; } const pad = (hi - lo) * .08; return { lo: lo - pad, hi: hi + pad }; });
  const ticks = $derived.by(() => { const span = scale.hi - scale.lo, raw = span / 3, m = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 2.5, 5, 10].map((k) => k * m).find((k) => k >= raw) ?? raw, out: number[] = []; for (let t = Math.ceil(scale.lo / st) * st; t <= scale.hi; t += st) out.push(Math.round(t * 1000) / 1000); return out; });
  const L = $derived(Math.max(26, ...ticks.map((t) => format(t).length * 7.4 + 8))), x0 = $derived(p[0]?.x ?? 0), x1 = $derived(p.at(-1)?.x ?? 1), X = $derived((x: number) => x1 == x0 ? (L + w) / 2 : L + (x - x0) / (x1 - x0) * (w - L - 12)), Y = $derived((v: number) => { const f = (v - scale.lo) / (scale.hi - scale.lo); return 22 + (down ? f : 1 - f) * (h - 46); });
  const line = $derived(p.map((q) => `${X(q.x).toFixed(1)},${Y(q.v).toFixed(1)}`).join(' ')), sel = $derived(at >= 0 ? p[at] : p.at(-1));
  const text = $derived(xlabel ?? ((x: number) => { const d = new Date(x); return `${d.getDate()} ${MON[d.getMonth()]}${x1 - x0 > 330 * 864e5 ? ` ${d.getFullYear()}` : ''}`; }));
  const move = (e: PointerEvent) => { const r = (e.currentTarget as Element).getBoundingClientRect(), mx = e.clientX - r.left; let b = 0; p.forEach((q, i) => { if (Math.abs(X(q.x) - mx) < Math.abs(X(p[b]!.x) - mx)) b = i; }); at = b; };
</script>
<div bind:clientWidth={w}>
  {#if p.length}
    <svg width="100%" height={h} role="img" aria-label="{label}: from {format(p[0]!.v)} to {format(p.at(-1)!.v)}" style="display:block;touch-action:pan-y;overflow:visible" onpointermove={move} onpointerdown={move} onpointerleave={() => { at = -1; }}>
      {#each ticks as t}<line x1={L} x2={w} y1={Y(t)} y2={Y(t)} stroke="var(--line)" /><text y={Y(t) + 4.5} font-size="13" fill="var(--soft)">{format(t)}</text>{/each}
      {#if goal != null}<line x1={L} x2={w} y1={Y(goal)} y2={Y(goal)} stroke="var(--ok)" stroke-width="2" stroke-dasharray="6 5" />{/if}
      {#if area && p.length > 1}<polygon points="{X(x0)},{h - 22} {line} {X(x1)},{h - 22}" fill={color} opacity=".13" />{/if}
      <polyline points={line} fill="none" stroke={color} stroke-width="2.5" stroke-linejoin="round" />
      {#if sel}{#if at >= 0}<line x1={X(sel.x)} x2={X(sel.x)} y1="16" y2={h - 22} stroke="var(--soft)" />{/if}<circle cx={X(sel.x)} cy={Y(sel.v)} r="5" fill={color} stroke="var(--card)" stroke-width="2" /><text x={Math.max(L + 40, Math.min(w - 4, X(sel.x) + (at >= 0 ? 50 : 0)))} y="12" font-size="14" font-weight="700" text-anchor="end" fill="var(--ink)">{format(sel.v)}{at >= 0 ? `, ${text(sel.x)}` : ''}</text>{/if}
      <text x={L} y={h - 4} font-size="13" fill="var(--soft)">{text(x0)}</text>{#if x1 != x0}<text x={w - 2} y={h - 4} font-size="13" text-anchor="end" fill="var(--soft)">{text(x1)}</text>{/if}
    </svg>
  {:else}<p class="soft sm" style="padding:14px 0">No numbers yet</p>{/if}
</div>
