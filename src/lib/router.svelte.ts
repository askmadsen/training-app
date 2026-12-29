/** Pages have addresses such as #/log/2, so the phone's back button works. */
interface Route { name: string; args: string[]; query: URLSearchParams; key: number }
const plain = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };
const read = (key = 0): Route => { const [p = '', q = ''] = location.hash.replace(/^#\/?/, '').split('?'), [name = '', ...args] = p.split('/').map(plain); return { name, args, query: new URLSearchParams(q), key }; };
class Router {
  route = $state.raw<Route>(read());
  #depth = 0; #top: Record<number, number> = {}; #n = 0;
  constructor() {
    history.scrollRestoration = 'manual'; this.#depth = (history.state as { d?: number } | null)?.d ?? 0; history.replaceState({ d: this.#depth }, '');
    addEventListener('popstate', () => { const d = (history.state as { d?: number } | null)?.d; if (d == null) { this.#leave(); history.replaceState({ d: ++this.#depth }, ''); this.#show(0); } else { this.#depth = d; this.#show(this.#top[d] ?? 0); } });
    addEventListener('scroll', () => { this.#top[this.#depth] = scrollY; }, { passive: true });
  }
  #leave() { this.#top[this.#depth] = scrollY; }
  #show(y: number) { this.route = read(++this.#n); requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, y))); }
  go(path: string, replace = false) { this.#leave(); if (replace) history.replaceState({ d: this.#depth }, '', `#/${path}`); else history.pushState({ d: ++this.#depth }, '', `#/${path}`); this.#show(0); }
  /** One page back. When the app was opened on this page, to the page given instead */
  back(to = '') { if (this.#depth > 0) history.back(); else this.go(to, true); }
}
export const router = new Router();
export const go = (path: string, replace = false) => router.go(path, replace);
