<script lang="ts">
  /** − number +. Hold a button to go faster, or tap the number to type it. */
  import { letter, num } from '../lib/lifting';
  let { value, step = 1, min = 0, max = Infinity, size = 74, label, note = '', unit = '', letters = false, format, parse, onchange }: { value: number; step?: number; min?: number; max?: number; size?: number; label: string; note?: string; unit?: string; letters?: boolean; format?: (n: number) => string; parse?: (s: string) => number; onchange: (n: number) => void } = $props();
  let typing = $state<string>(), timer: ReturnType<typeof setTimeout> | undefined, held = false;
  const show = $derived(typing ?? (letters ? letter(value) : format ? format(value) : num(value).replace(/,/g, ''))), fit = (n: number) => Math.round(Math.max(min, Math.min(max, n)) * 100) / 100;
  /** On a machine with steps of 5 from 7, the numbers are 7, 12, 17. When typed in between, the next one is used. */
  const move = (d: number) => { typing = undefined; const next = fit(value + d * step); if (next == value) return false; onchange(next); return true; };
  const hold = (d: number) => { stop(); held = false; timer = setTimeout(function go() { held = true; if (move(d)) timer = setTimeout(go, 90); }, 450); }, stop = () => clearTimeout(timer);
  function done() { if (typing == null) return; const t = typing.trim().replace(',', '.'); typing = undefined; const n = letters ? t.toUpperCase().charCodeAt(0) - 64 : parse ? parse(t) : t == '' ? NaN : +t.replace('−', '-'); if (Number.isFinite(n)) onchange(fit(n)); }
  /** Letting go after a hold is also a click, and must not count once more. A key press has no detail. */
  const click = (e: MouseEvent, d: number) => { if (held && e.detail) held = false; else move(d); };
  $effect(() => stop);
</script>
<div class="c" role="group" aria-label={label}>
  <span class="soft">{label}</span>
  <div class="pm">
    <button aria-label="Less: {label}" disabled={value <= min} onclick={(e) => click(e, -1)} onpointerdown={() => hold(-1)} onpointerup={stop} onpointerleave={stop} onpointercancel={stop} oncontextmenu={(e) => e.preventDefault()}>−</button>
    <div style="font-size:{show.length > 5 ? size * .72 : size}px;line-height:1.05"><input aria-label={label} inputmode={letters || format ? 'text' : min < 0 ? 'text' : 'decimal'} value={show} onfocus={(e) => { typing = show; const t = e.currentTarget; requestAnimationFrame(() => t.select()); }} oninput={(e) => { typing = e.currentTarget.value; }} onblur={done} onkeydown={(e) => { if (e.key == 'Enter') e.currentTarget.blur(); }}>{#if unit}<div class="soft sm" style="line-height:1.3">{unit}</div>{/if}</div>
    <button aria-label="More: {label}" disabled={value >= max} onclick={(e) => click(e, 1)} onpointerdown={() => hold(1)} onpointerup={stop} onpointerleave={stop} onpointercancel={stop} oncontextmenu={(e) => e.preventDefault()}>+</button>
  </div>
  {#if note}<p class="soft sm" style="margin-top:4px">{note}</p>{/if}
</div>
