<script lang="ts">
  /** What is planned and done on a day: orange for lifting, blue for running, pink for stretching */
  import { COLOR, type PlannedDay } from '../lib/week';
  let { d }: { d: PlannedDay } = $props();
</script>
{#each d.lines as l (l.key)}<span class="what"><i style="background:{COLOR[l.part]}"></i><span class="grow">{l.name}</span>{#if l.href}<span class="good" role="img" aria-label="Done">✓</span>{/if}</span>{:else}<span class="soft">Free</span>{/each}
