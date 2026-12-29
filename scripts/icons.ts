/** Draws the app's icon from the figure itself: npx tsx scripts/icons.ts */
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { figure } from '../src/lib/body';
const colour: Record<string, string> = { '--body': '#3a424d', '--muscle': '#6b7684', '--ink': '#f3f5f7' };
const inner = figure({ colors: { chest: '#ff9147', shoulders: '#ff9147', biceps: '#35c9b2', abs: '#35c9b2', obliques: '#23695f', forearms: '#23695f' } }).replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/var\((--\w+)\)/g, (_, n: string) => colour[n] ?? '#888').replace(/ data-m="[^"]*"/g, '');
const svg = (pad: number, r: number) => { const s = (512 - 2 * pad) / 112; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><clipPath id="c"><rect width="512" height="512" rx="${r}"/></clipPath><g clip-path="url(#c)"><rect width="512" height="512" fill="#15181d"/><g transform="translate(${256 - 50 * s} ${pad + 12}) scale(${s})">${inner}</g></g></svg>`; };
writeFileSync('public/icons/icon.svg', svg(14, 110));
const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage();
for (const [name, size, pad, r] of [['icon-192', 192, 14, 0], ['icon-512', 512, 14, 0], ['icon-maskable-512', 512, 66, 0]] as const) { await p.setViewportSize({ width: size, height: size }); await p.setContent(`<body style="margin:0"><div style="width:${size}px">${svg(pad, r)}</div>`); await p.screenshot({ path: `public/icons/${name}.png` }); }
await b.close();
