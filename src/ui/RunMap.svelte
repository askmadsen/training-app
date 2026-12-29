<script lang="ts">
  /** The route. Drawn without internet. The map behind it is only loaded when asked for, because it tells a map server where you ran. */
  import type { Map as M, StyleSpecification } from 'maplibre-gl';
  let { lines, dim = [], h = 210 }: { lines: [number, number][][]; dim?: [number, number][][]; h?: number } = $props();
  let el = $state<HTMLDivElement>(), on = $state(false), failed = $state(false), w = $state(340), ready = $state(false), late: ReturnType<typeof setTimeout> | undefined, map: M | undefined;
  const all = $derived([...dim, ...lines].flat()), box = $derived.by(() => { const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]), min = (a: number[]) => a.reduce((m, x) => Math.min(m, x), Infinity), max = (a: number[]) => a.reduce((m, x) => Math.max(m, x), -Infinity); return { x0: min(xs), x1: max(xs), y0: min(ys), y1: max(ys) }; });
  const pt = $derived.by(() => { const k = Math.cos((box.y0 + box.y1) / 2 * Math.PI / 180), bw = (box.x1 - box.x0) * k || 1e-6, bh = box.y1 - box.y0 || 1e-6, s = Math.min((w - 36) / bw, (h - 36) / bh), ox = (w - bw * s) / 2, oy = (h - bh * s) / 2; return (p: [number, number]) => `${(ox + (p[0] - box.x0) * k * s).toFixed(1)} ${(oy + (box.y1 - p[1]) * s).toFixed(1)}`; });
  const path = (l: [number, number][]) => `M${l.map(pt).join('L')}`;
  /** Back to the line alone, when the map does not come */
  function stop() { clearTimeout(late); map?.remove(); map = undefined; on = ready = false; failed = true; }
  async function show() {
    on = true; failed = false;
    try { const [{ Map, LngLatBounds, setWorkerUrl }, worker] = await Promise.all([import('maplibre-gl'), import('maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'), import('maplibre-gl/dist/maplibre-gl.css')]), css = getComputedStyle(document.documentElement);
      setWorkerUrl(worker.default); // without this the map asks for a file that is not there, and stays black
      const style = await (await fetch('https://tiles.openfreemap.org/styles/dark')).json() as StyleSpecification; if (!el) return;
      map = new Map({ container: el, style, bounds: new LngLatBounds([box.x0, box.y0], [box.x1, box.y1]), fitBoundsOptions: { padding: 28 }, attributionControl: { compact: true } });
      late = setTimeout(stop, 15000);
      const add = (id: string, l: [number, number][][], color: string) => { map!.addSource(id, { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: l } } }); map!.addLayer({ id, type: 'line', source: id, paint: { 'line-color': color, 'line-width': 4 }, layout: { 'line-join': 'round', 'line-cap': 'round' } }); };
      map.on('load', () => { clearTimeout(late); ready = true; el?.querySelector('.maplibregl-compact-show')?.classList.remove('maplibregl-compact-show'); if (dim.length) add('dim', dim, '#8b93a0'); add('route', lines, css.getPropertyValue('--acc').trim()); }); }
    catch { stop(); }
  }
  $effect(() => () => { clearTimeout(late); map?.remove(); });
</script>
{#if all.length > 1}<div class="map" style="height:{h}px" bind:clientWidth={w}>
  {#if on}<div bind:this={el} data-map={ready ? 'ready' : 'loading'} style="position:absolute;inset:0"></div>{/if}{#if !ready}<svg viewBox="0 0 {w} {h}" role="img" aria-label="The route">{#each dim as l}<path d={path(l)} fill="none" stroke="var(--line)" stroke-width="4" stroke-linejoin="round" />{/each}{#each lines as l}<path d={path(l)} fill="none" stroke="var(--acc)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" />{/each}{#if lines[0]?.[0]}{const s = $derived(pt(lines[0][0]).split(' '))}<circle cx={s[0]} cy={s[1]} r="6" fill="var(--card)" stroke="var(--ink)" stroke-width="3" />{/if}</svg>
  <button class="btn s" disabled={on} onclick={show}>{on ? 'Loading the map' : failed ? 'No map now. Try again' : 'Show map'}</button>{/if}
</div>{/if}
