<script lang="ts">
  import { gunzipSync, gzip, strFromU8, strToU8 } from 'fflate';
  import Page from '../ui/Page.svelte';
  import Switch from '../ui/Switch.svelte';
  import { share } from './files';
  import { readBackup, runsCsv, setsCsv, stretchCsv } from '../lib/backup';
  import { ago, daysAgo } from '../lib/dates';
  import { finished } from '../lib/lifting';
  import { store } from '../lib/store.svelte';
  const s = $derived(store.settings), d = $derived(store.data); let busy = $state(''), msg = $state(''), bad = $state(false), input = $state<HTMLInputElement>();
  async function save() { busy = 'save'; msg = ''; try { const text = JSON.stringify(await store.backup()), z = await new Promise<Uint8Array>((ok, no) => gzip(strToU8(text), (e, x) => e ? no(e) : ok(x))); if (await share(new Blob([z as BlobPart], { type: 'application/gzip' }), `training-backup-${store.today}.json.gz`)) { await store.set('lastBackup', Date.now()); bad = false; msg = 'Saved. Keep the file somewhere else than on this device.'; } } catch (e) { bad = true; msg = 'The backup could not be made'; console.error(e); } busy = ''; }
  async function open(f?: File) { if (!f) return; busy = 'open'; msg = ''; try { const b = new Uint8Array(await f.arrayBuffer()), b2 = b[0] == 0x1f && b[1] == 0x8b ? gunzipSync(b) : b, n = await store.restore(readBackup(strFromU8(b2))); bad = false; msg = n ? 'Opened. Both sides are kept and joined.' : 'Opened. Everything in it was already here.'; if (!store.settings.started) await store.set('started', true); } catch (e) { bad = true; msg = e instanceof Error && /backup/.test(e.message) ? e.message : 'This file could not be read. Nothing was changed'; } busy = ''; if (input) input.value = ''; }
  const csv = (text: string, name: string) => share(new Blob([text], { type: 'text/csv' }), `${name}-${store.today}.csv`);
</script>
<Page title="Backup" back="settings">
  <p>Your data is only on this device. Keep a copy somewhere else.</p>
  <div class="card" style="padding:4px 16px"><div class="li"><span class="grow">Last backup</span><b>{s.lastBackup ? ago(daysAgo(s.lastBackup, store.now)) : 'never'}</b></div>{#if s.use != 'run'}<div class="li"><span class="grow">Workouts</span><b>{finished(d).length}</b></div>{/if}{#if s.use != 'lift'}<div class="li"><span class="grow">Runs</span><b>{d.runs.length}</b></div>{/if}{#if s.stretch}<div class="li"><span class="grow">Stretching</span><b>{d.sessions.filter((x) => x.end).length}</b></div>{/if}</div>
  <button class="btn p" disabled={!!busy} onclick={save}>{busy == 'save' ? 'One moment' : 'Save a backup'}</button>
  <button class="btn" disabled={!!busy} onclick={() => input?.click()}>{busy == 'open' ? 'One moment' : 'Open a backup'}</button><input bind:this={input} type="file" hidden aria-label="Backup file" onchange={(e) => open(e.currentTarget.files?.[0])}>
  {#if msg}<p role="status" style={bad ? 'color:var(--bad)' : ''}><b>{msg}</b></p>{/if}
  <div class="y"><b>Move to another device</b><p class="soft sm">Save here, open it there. Both sides are kept and joined, so you can go back and forth.</p></div>
  <Switch on={s.backupReminder} label="Remind me every month" onchange={(v) => store.set('backupReminder', v)} />
  <h2>Spreadsheet</h2><div class="row">{#if s.use != 'run'}<button class="btn s grow" onclick={() => csv(setsCsv(d), 'sets')}>One row per set</button>{/if}{#if s.use != 'lift'}<button class="btn s grow" onclick={() => csv(runsCsv(d), 'runs')}>One row per run</button>{/if}</div>{#if s.stretch && d.holds.length}<button class="btn s" onclick={() => csv(stretchCsv(d), 'stretching')}>One row per stretch</button>{/if}
  <p class="soft sm">The backup holds everything, also your weight and where you ran. The link to your connector is not in it.</p>
</Page>
