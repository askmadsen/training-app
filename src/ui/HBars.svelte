<script lang="ts">
  let { rows, color = 'var(--acc)' }: { rows: [string, number, string?][]; color?: string } = $props();
  const top = $derived(Math.max(...rows.map((r) => r[1])) || 1);
</script>
<div class="hb">{#each rows as [name, v, text]}<span>{name}</span><span class="b" style="width:{v ? Math.max(.6, v / top * 100) : 0}%;background:{color}"></span><b>{text ?? v}</b>{/each}</div>
<style>.hb{display:grid;grid-template-columns:max-content 1fr max-content;gap:7px 14px;align-items:center;font-size:15px}.b{height:13px;border-radius:0 4px 4px 0;}b{text-align:right}</style>
