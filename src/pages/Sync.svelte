<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Stepper from '../ui/Stepper.svelte';
  import Switch from '../ui/Switch.svelte';
  import BackupCard from './BackupCard.svelte';
  import { clock, dayShort, hms, long, short, ymd } from '../lib/dates';
  import { go } from '../lib/router.svelte';
  import { distName, timeFor, km, maxPulse, pace, sessions } from '../lib/running';
  import { store } from '../lib/store.svelte';
  import { sync } from '../lib/sync.svelte';
  const s = $derived(store.settings), d = $derived(store.data), first = $derived(d.runs.length ? Math.min(...d.runs.map((r) => r.start)) : 0), found = $derived(s.dists.filter((m) => d.runs.some((r) => timeFor(r, m)))), todo = $derived(d.runs.filter((r) => !r.track && !r.noFile).length); let online = $state(navigator.onLine), sure = $state(false);
  $effect(() => { const f = () => { online = navigator.onLine; }; addEventListener('online', f); addEventListener('offline', f); return () => { removeEventListener('online', f); removeEventListener('offline', f); }; });
  const use = (k: 'runs' | 'pulse' | 'vo2' | 'weight', v: boolean) => { void store.set('useGarmin', { ...s.useGarmin, [k]: v }); if (k == 'weight' && v && !s.followWeight) void store.set('followWeight', true); };
</script>
{#snippet main()}
  {#if !online}<div class="card row"><i class="dotk" style="background:var(--d3)"></i><span class="grow"><b>No internet right now</b><br><span class="soft sm">Everything works. Runs are fetched when you are online.</span></span></div>{/if}
  {#if !sync.link}<div class="card stack"><b>Garmin is not connected</b><p class="soft sm">Your runs come in by themselves when it is.</p><button class="btn p s" onclick={() => go('garmin')}>Connect Garmin</button></div>
  {:else}
    {#if sync.error}<div class="card" style="border-color:var(--bad)" role="alert"><b>{sync.error.text}</b>{#if sync.error.kind == 'key'}<p class="soft sm">In Cloudflare: Workers & Pages → your connector → Settings → Variables and Secrets.</p>{/if}</div>{/if}
    {#if sync.busy}<div class="card"><div class="row sb"><b>Fetching your runs</b><span>{sync.left ? `${sync.left} left` : ''}</span></div><div class="bar" style="margin:9px 0"><i style="width:{d.runs.length ? (d.runs.length - (sync.left || todo)) / d.runs.length * 100 : 5}%"></i></div><p class="soft sm">You can use the app meanwhile. It continues where it stopped.</p></div>
    {:else}<div class="card row"><span class="grow"><b>Garmin</b><br><span class="soft sm">{sync.state.last ? `${ymd(sync.state.last) == store.today ? 'Today' : dayShort(ymd(sync.state.last))} at ${clock(sync.state.last)}${sync.fresh ? `, ${sync.fresh} new` : ''}` : 'Not fetched yet'}</span></span>{#if sync.state.last && !sync.error}<span class="ck on">✓</span>{/if}</div>{/if}
    <button class="btn p" disabled={sync.busy || !online} onclick={() => sync.run()}>Fetch now</button>
    {#if d.runs.length}<div class="card" style="padding:4px 16px"><div class="li"><span class="grow">Runs<br><span class="soft sm">since {long(ymd(first))} {new Date(first).getFullYear()}</span></span><b>{d.runs.length}</b></div>{#if sync.state.skipped}<div class="li"><span class="grow">Other sports, skipped</span><b>{sync.state.skipped}</b></div>{/if}{#if found.length}<div class="li"><span class="grow">Best times found</span><span class="soft sm">{found.map(distName).join(', ')}</span></div>{/if}</div>{/if}
  {/if}
{/snippet}
{#snippet side()}
  <div class="card"><h2>Use from Garmin</h2>{#each [['runs', 'Runs'], ['pulse', 'Resting pulse'], ['vo2', 'VO2 max'], ['weight', 'Weight']] as ['runs' | 'pulse' | 'vo2' | 'weight', string][] as [k, t]}<div class="li"><Switch on={s.useGarmin[k] && (k != 'weight' || s.followWeight)} label={t} onchange={(v) => use(k, v)} /></div>{/each}</div>
  <div class="card"><Stepper label="Your highest pulse, for the zones" size={36} min={120} max={230} value={maxPulse(d, s.maxHr)} note={s.maxHr ? 'Set by you' : 'The highest found in your runs'} onchange={(v) => store.set('maxHr', v)} />{#if s.maxHr}<button class="btn s" style="width:100%;margin-top:8px" onclick={() => store.set('maxHr', undefined)}>Find it by itself</button>{/if}</div>
  {#if sync.link}<button class="card row" onclick={() => go('device')}><b class="grow">Add another device</b><span class="soft">›</span></button><button class="card row" onclick={() => go('garmin')}><span class="grow"><b>Change the connector</b><br><span class="soft sm">Now {new URL(sync.link.url).host}</span></span><span class="soft">›</span></button><button class="card row" onclick={() => go('garmin/check')}><span class="grow"><b>What does Garmin give?</b><br><span class="soft sm">Tests everything once</span></span><span class="soft">›</span></button>
    {#if sure}<div class="card stack"><b>Disconnect this device?</b><p class="soft sm">Runs already here stay. The app makes a new code, so you would have to set up the connector again.</p><div class="row"><button class="btn s grow" onclick={() => { sure = false; }}>No</button><button class="btn s grow" onclick={async () => { await sync.disconnect(); sure = false; }}>Disconnect</button></div></div>{:else}<button class="btn s" onclick={() => { sure = true; }}>Disconnect</button>{/if}{/if}
{/snippet}
{#if store.wide}<Page title="Garmin and backup" back="settings" wide><div class="cols" style="grid-template-columns:minmax(0,1fr) 420px"><div>{@render main()}{#if d.runs.length}<div class="scroll"><table style="background:var(--card)"><tbody><tr><th>Date</th><th>Run</th><th>Distance</th><th>Time</th><th>Per km</th><th>Pulse</th><th>Shoes</th></tr>{#each sessions(d.runs, s.gap).slice(0, 25) as r}<tr style="cursor:pointer" onclick={() => go(`r/${r.id}`)}><td>{short(ymd(r.start))}</td><td><a href="#/r/{r.id}">{r.kind}</a> {#if r.race && r.kind != 'Race'}<span class="tag race">Race</span>{/if}</td><td>{km(r.dist)} km</td><td>{hms(r.time)}</td><td>{pace(r.time, r.dist)}</td><td>{r.hr ?? ''}</td><td>{[...new Set(r.runs.flatMap((x) => x.shoes ?? []).map((x) => d.shoes.find((y) => y.id == x.shoeId)?.name))].join(' + ')}</td></tr>{/each}</tbody></table></div>{/if}</div><div>{@render side()}<BackupCard /></div></div></Page>
{:else}<Page title="Runs and sync" back="settings">{@render main()}{@render side()}</Page>{/if}
