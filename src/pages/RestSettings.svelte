<script lang="ts">
  import Page from '../ui/Page.svelte';
  import Stepper from '../ui/Stepper.svelte';
  import Switch from '../ui/Switch.svelte';
  import { hms } from '../lib/dates';
  import { allExercises } from '../lib/exercises';
  import { setsFor } from '../lib/lifting';
  import { store } from '../lib/store.svelte';
  import type { Exercise, Training } from '../lib/types';
  type Own = { key: string; name: string; text: string; rest?: number; put: (rest?: number) => Promise<void> };
  const d = $derived(store.data), s = $derived(store.settings); let add = $state(false), open = $state('');
  const ex = (e: Exercise): Own => ({ key: e.id, name: e.name, text: '', rest: e.rest, put: (rest) => store.put('exercises', { ...(d.exercises.find((x) => x.id == e.id) ?? e), rest }) }), tr = (t: Training): Own => ({ key: t.id, name: t.name, text: 'The whole training', rest: t.rest, put: (rest) => store.put('trainings', { ...t, rest }) });
  const all = $derived([...d.trainings.map(tr), ...allExercises(d.exercises).filter((e) => e.rest != null || setsFor(d, e.id).length || d.trainings.some((t) => t.items.some((i) => i.exerciseId == e.id))).map(ex)]), own = $derived(all.filter((o) => o.rest != null)), parse = (t: string) => { const p = t.split(/[:.]/).map(Number); return p.length > 1 ? p[0]! * 60 + p[1]! : p[0]! < 10 ? p[0]! * 60 : p[0]!; };
</script>
<Page title="Rest timer" back="settings">
  <Switch on={s.rest > 0} label="Rest after each set" onchange={(v) => store.set('rest', v ? 120 : 0)} />
  {#if s.rest}<div class="card"><Stepper label="Normal rest" size={44} step={15} min={15} max={900} value={s.rest} format={hms} {parse} onchange={(v) => store.set('rest', v)} /></div>{:else}<div class="y"><b>When it is off</b><p class="soft sm"><b>Save set</b> goes straight to the next set. Good if you log everything after the workout.</p></div>{/if}
  <span class="lab">Own time</span>
  {#each own as o (o.key)}<div class={['card', open == o.key && 'on']}><button class="row" style="width:100%" onclick={() => { open = open == o.key ? '' : o.key; }}><span class="grow"><b>{o.name}</b>{#if o.text}<br><span class="soft sm">{o.text}</span>{/if}</span><b>{o.rest ? hms(o.rest) : 'off'}</b></button>{#if open == o.key}<Stepper label="Rest" size={36} step={15} min={0} max={900} value={o.rest ?? 0} format={(v) => v ? hms(v) : 'off'} {parse} onchange={(v) => o.put(v)} /><button class="btn s" style="width:100%;margin-top:8px" onclick={() => o.put(undefined)}>Use the normal rest</button>{/if}</div>{/each}
  <button class="btn s" onclick={() => { add = !add; }}>+ Exercise or training</button>
  {#if add}{#each all.filter((o) => o.rest == null) as o}<button class="card row" onclick={() => { add = false; open = o.key; void o.put(s.rest || 120); }}><b class="grow">{o.name}</b><span class="soft sm">{o.text}</span></button>{:else}<p class="soft sm">Exercises you have used show up here.</p>{/each}{/if}
  <Switch on={s.sound} label="Sound and vibration" text="iPhones cannot vibrate from a web app" onchange={(v) => store.set('sound', v)} />
</Page>
