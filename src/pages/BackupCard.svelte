<script lang="ts">
  import { ago, daysAgo } from '../lib/dates';
  import { store } from '../lib/store.svelte'; const s = $derived(store.settings);
</script>
<a class="card row" href="#/backup"><span class="grow"><b>Backup</b><br><span class="soft sm">{s.lastBackup ? `Last saved ${ago(daysAgo(s.lastBackup, store.now))}` : 'Never saved'}. Your data is only on this device.</span></span><span class="soft">›</span></a>
