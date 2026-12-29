<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Seg from '../ui/Seg.svelte';
  import Switch from '../ui/Switch.svelte';
  import { share } from './files';
  import { store } from '../lib/store.svelte';
  import { sync } from '../lib/sync.svelte';
  import { calendar } from '../lib/week';
  const s = $derived(store.settings); let weeks = $state(4), lift = $state(true), run = $state(true), stretch = $state(true), busy = $state(false);
  const file = () => share(new Blob([calendar(store.data, store.today, weeks, { lift: lift && s.use != 'run' ? s.calLift : undefined, run: run && s.use != 'lift' ? s.calRun : undefined, stretch: stretch && s.stretch ? s.calStretch : undefined })], { type: 'text/calendar' }), 'my-week.ics');
  async function live(on: boolean) { busy = true; try { await sync.pushCalendar(on); } catch (e) { store.say(e instanceof Error ? e.message : 'That did not work'); } busy = false; }
</script>
<Page title="My phone’s calendar" back="week">
  <p class="soft sm">See your trainings beside everything else you do.</p>
  {#if s.use != 'run'}<div class="card row"><i style="width:5px;height:38px;border-radius:4px;background:var(--acc)"></i><span class="grow"><b>Lifting</b><br><span class="soft sm">Usually at</span></span><label class="pill"><input type="time" aria-label="Lifting at" style="background:none;border:0" value={s.calLift} onchange={(e) => e.currentTarget.value && store.set('calLift', e.currentTarget.value)}></label><button role="switch" aria-checked={lift} aria-label="Lifting" class={['sw', lift && 'on']} onclick={() => { lift = !lift; }}></button></div>{/if}
  {#if s.use != 'lift'}<div class="card row"><i style="width:5px;height:38px;border-radius:4px;background:var(--run)"></i><span class="grow"><b>Running</b><br><span class="soft sm">Usually at</span></span><label class="pill"><input type="time" aria-label="Running at" style="background:none;border:0" value={s.calRun} onchange={(e) => e.currentTarget.value && store.set('calRun', e.currentTarget.value)}></label><button role="switch" aria-checked={run} aria-label="Running" class={['sw', run && 'on']} onclick={() => { run = !run; }}></button></div>{/if}
  {#if s.stretch && store.data.routines.length}<div class="card row"><i style="width:5px;height:38px;border-radius:4px;background:var(--str)"></i><span class="grow"><b>Stretching</b><br><span class="soft sm">Usually at</span></span><label class="pill"><input type="time" aria-label="Stretching at" style="background:none;border:0" value={s.calStretch} onchange={(e) => e.currentTarget.value && store.set('calStretch', e.currentTarget.value)}></label><button role="switch" aria-checked={stretch} aria-label="Stretching" class={['sw', stretch && 'on']} onclick={() => { stretch = !stretch; }}></button></div>{/if}
  <div><span class="lab">How far ahead</span><Seg label="How far ahead" options={[[4, '4 weeks'], [12, '12 weeks']]} bind:value={weeks} /></div>
  <button class="btn p" disabled={!store.data.weekdays.length && !store.data.moves.length} onclick={file}>Add to my calendar</button>
  <p class="soft sm">This copies the plan once. Changed it? Add it again: the same days are replaced in most calendars.</p>
  {#if sync.canCalendar || sync.state.calendar}<div class="card"><Switch on={!!sync.state.calendar} label="Keep it up to date" text={busy ? 'One moment' : 'Your calendar follows your plan by itself'} onchange={live} />{#if sync.state.calendar}<p class="soft sm" style="margin:8px 0">Add this address as a calendar subscription. Anyone who has it can see your plan.</p><button class="btn s" onclick={async () => { await navigator.clipboard.writeText(sync.state.calendar!); store.say('Copied'); }}>Copy the address</button>{/if}</div>{/if}
  <div class="y"><b>Only from here to there</b><p class="soft sm">The app cannot see your appointments.</p></div>
</Page>
