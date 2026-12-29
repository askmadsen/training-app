<script lang="ts" generics="T">
  /** A list that can be put in another order: drag the handle, or use the arrow keys on it. */
  import type { Snippet } from 'svelte';
  /** below: something that opens under a row */
  let { items, key, row, below, onorder, name }: { items: T[]; key: (t: T) => string; row: Snippet<[T, number]>; below?: Snippet<[T]>; onorder: (l: T[]) => void; name: (t: T) => string } = $props();
  let order = $state.raw<T[]>(), drag = $state(-1), dy = $state(0), y0 = 0, box = $state<HTMLElement>();
  const list = $derived(order ?? items);
  function down(e: PointerEvent, i: number) { (e.currentTarget as Element).setPointerCapture(e.pointerId); drag = i; y0 = e.clientY; dy = 0; order = [...items]; }
  function move(e: PointerEvent) { if (drag < 0 || !box) return; dy = e.clientY - y0; const el = box.children[drag] as HTMLElement, to = drag + Math.sign(dy), n = box.children[to] as HTMLElement | undefined; if (n && Math.abs(dy) > n.offsetHeight / 2 + 6) { const shift = n.offsetTop - el.offsetTop, l = [...list]; l.splice(to, 0, l.splice(drag, 1)[0]!); order = l; drag = to; y0 += to > drag - Math.sign(dy) ? Math.abs(shift) : -Math.abs(shift); dy = e.clientY - y0; } }
  function up() { if (drag < 0) return; const l = list; drag = -1; dy = 0; order = undefined; if (l.some((x, i) => x !== items[i])) onorder(l); }
  const keys = (e: KeyboardEvent, i: number) => { const d = e.key == 'ArrowUp' ? -1 : e.key == 'ArrowDown' ? 1 : 0, to = i + d; if (!d || to < 0 || to >= items.length) return; e.preventDefault(); const l = [...items]; l.splice(to, 0, l.splice(i, 1)[0]!); onorder(l); };
</script>
<div class="stack" bind:this={box}>{#each list as t, i (key(t))}<div style={i == drag ? `transform:translateY(${dy}px);position:relative;z-index:3` : ''}><div class={['card row', i == drag && 'drag']}>{@render row(t, i)}<button class="grip" aria-label="Move {name(t)}. Use the arrow keys" onpointerdown={(e) => down(e, i)} onpointermove={move} onpointerup={up} onpointercancel={up} onkeydown={(e) => keys(e, i)}>≡</button></div>{@render below?.(t)}</div>{/each}</div>
