<script lang="ts">
  /** What is planned on a day: orange for lifting, blue for running, pink for stretching */
  import type { PlannedDay } from '../lib/week';
  let { d }: { d: PlannedDay } = $props();
</script>
{#if d.lift}<span class="what"><i style="background:var(--acc)"></i>{d.lift.name}</span>{/if}{#if d.run}<span class="what"><i style="background:var(--run)"></i>{d.run.kind}</span>{/if}{#if d.stretch}<span class="what"><i style="background:var(--str)"></i>{d.stretch.name}</span>{/if}{#if !d.lift && !d.run && !d.stretch}<span class="soft">Free</span>{/if}
