// Small helpers for all pages.
const Q = new URLSearchParams(location.search), P = Q.get('page') || 'fit-you';
const btn = (t, c = '', s = '') => `<span class="btn ${c}" style="${s}">${t}</span>`, back = (t, r = '') => `<div class="row sb"><span class="back">‹ <h1 style="font-size:26px">${t}</h1></span>${r}</div>`;
const col = (t) => `var(--${t.toLowerCase()})`, dot = (t) => `<i class="dotk" style="background:${col(t)}"></i>`;
const seg = (a, on = 0) => `<div class="seg">${a.map((x, i) => `<span class="${i == on ? 'on' : ''}">${x}</span>`).join('')}</div>`;
const thumb = (muscle, h) => Kit.body({ [muscle]: 1 }, h, Kit.onFront(muscle) ? 'front' : 'back');
// Badges for the guide: where they sit on each page, in pixels. Shown with &numbers=1
const BADGES = { 'fit-you': [[196, 38], [18, 172], [372, 202], [246, 96], [80, 549], [28, 583], [30, 634], [172, 690], [372, 62], [18, 782]], 'fit-log': [[16, 88], [16, 226], [16, 280], [16, 420], [16, 556], [16, 785]], 'fit-pc-you': [[230, 96], [480, 100], [60, 440], [846, 118], [1200, 118], [914, 334], [874, 614], [1290, 614], [1068, 48]] };
if (Q.get('numbers')) document.body.insertAdjacentHTML('beforeend', BADGES[P].map(([x, y], i) => `<span class="badge" style="left:${x}px;top:${y}px;z-index:9">${i + 1}</span>`).join(''));
