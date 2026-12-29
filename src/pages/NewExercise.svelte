<script lang="ts">
  /** Only a name is needed. Muscles and the way of counting are guessed from it. */
  import Body from '../ui/Body.svelte';
  import Page from '../ui/Page.svelte';
  import ExForm from './ExForm.svelte';
  import { picked } from './picking';
  import { once, saveExercise } from '../lib/actions';
  import { muscleName, uses } from '../lib/body';
  import { allExercises, guess, similar } from '../lib/exercises';
  import { best, fmtSet } from '../lib/lifting';
  import { go, router } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import type { Exercise } from '../lib/types';
  let { to }: { to: string[] } = $props(); let name = $state(router.route.query.get('q') ?? ''), more = $state(false), own = $state.raw<Partial<Exercise>>({}), no = $state('');
  const g = $derived({ ...guess(name), ...own }), e = $derived({ name: name.trim(), ...g } as Omit<Exercise, 'id'>), like = $derived(name.trim().length > 2 ? similar(name, allExercises(store.data.exercises)) : undefined), ask = $derived(like && no != name ? like : undefined), b = $derived(ask && best(store.data, ask)), COUNT = { free: 'Kilos or pounds', stack: 'Number on the machine', plates: 'Plates on a machine', body: 'Body weight', time: 'Only time' };
  const use = (x: Exercise) => picked(x, to, router.route.query.has('always'));
  const save = once(async () => { if (!e.name) return; const x = await saveExercise(e); if (to.length) await use(x); else go(`progress/${x.id}`, true); });
</script>
{#snippet foot()}{#if !ask}<button class="btn p xl" disabled={!name.trim()} onclick={save}>{['workout', 'swap', 'old'].includes(to[0] ?? '') ? 'Save and log' : 'Save'}</button>{/if}{/snippet}
<Page title="New exercise" back="exercises" {foot}>
  <label><span class="lab">Name</span><span class="fld"><!-- svelte-ignore a11y_autofocus --><input autofocus={!name} placeholder="For example High row machine" bind:value={name}></span></label>
  {#if ask}<div class="card on"><b>Did you mean this one?</b><div class="row" style="margin:12px 0"><Body use={uses(ask)} h={84} /><div class="grow"><h2>{ask.name}</h2><p class="soft sm">{ask.main.map(muscleName).join(', ')} · {ask.equip == 'body' ? 'body weight' : ask.equip}{b ? `. Best ${fmtSet(b.set, ask)}` : ''}</p></div></div><button class="btn p" style="width:100%" onclick={() => use(ask!)}>Yes, use that one</button></div><button class="btn" onclick={() => { no = name; }}>No, make a new one</button><p class="soft sm">This way one exercise does not end up under two names.</p>
  {:else if name.trim()}
    {#if more}<ExForm {e} onchange={(c) => { own = { ...own, ...c }; }} />
    {:else}<div class="card row" style="gap:16px"><Body use={uses(g)} h={150} /><div class="grow"><span class="soft sm">Guessed from the name</span><h2>{g.main.map(muscleName).join(', ') || 'No idea'}</h2>{#if g.help.length}<p class="soft">Helps: {g.help.join(', ')}</p>{/if}<button class="btn s" style="margin-top:10px" onclick={() => { more = true; }}>Change</button></div></div>
      <div class="card row"><span class="grow"><span class="soft sm">Weight</span><br><b>{COUNT[g.count]}</b></span><button class="btn s" onclick={() => { more = true; }}>Change</button></div><p class="soft sm">That is all. {g.count == 'stack' || g.count == 'plates' ? 'What the machine shows is asked when you log the first set.' : 'You can start right away.'}</p>{/if}
  {/if}
</Page>
