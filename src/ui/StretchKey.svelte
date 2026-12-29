<script lang="ts">
  /** What the four pinks mean */
  let { goal }: { goal: number } = $props();
</script>
<div class="key">{#each [`Under ${goal}`, `${goal} goal`, `${goal * 2} double`, `${goal * 3} triple`] as t, i}<span><i class="dotk" style="background:var(--s{i})"></i>{t}</span>{/each}</div>
