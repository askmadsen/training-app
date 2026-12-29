import { mount } from 'svelte';
import './app.css';
import App from './App.svelte';
import { demo } from './lib/db';
import { store } from './lib/store.svelte';
import { readySound } from './lib/alarm';
import { timer } from './lib/stretch-timer.svelte';
import { sync } from './lib/sync.svelte';

if (location.search.includes('test')) (window as unknown as { __app: unknown }).__app = { store, sync, timer }; // for the automatic tests
mount(App, { target: document.getElementById('app')! });
addEventListener('pointerdown', readySound, { once: true });
try {
  store.watch(); await store.load();
  if (demo) await (await import('./lib/demo')).fill();
  await timer.load();
  if (!demo) { await sync.load(); sync.auto(); document.addEventListener('visibilitychange', () => { if (!document.hidden) sync.auto(); }); addEventListener('online', () => sync.auto()); }
} catch (e) { console.error(e); store.toast = { text: 'The app could not open its storage. Private browsing does not work, so use a normal window.', bad: true }; }
