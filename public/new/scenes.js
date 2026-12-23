// Moving pictures: the CV machine in JobFinder, and one small scene for each job. Everything stops when it is off screen.
{
const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const T = (x, y = 0) => `translate(${x} ${y})`;
const R = (x, y, w, h, f, r = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${more}/>`;
const C = (x, y, r, f, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${more}/>`;
const P = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
const L = (d, s, w, more = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const TX = (x, y, t, c = '', more = '') => `<text x="${x}" y="${y}" class="${c}" ${more}>${t}</text>`;

/* ================= the person ================= */
// The same drawing as in the car story, in different clothes. foot is the drawing's height at the sole: 210 standing, 170 sitting down.
const MAN = $('owner').querySelector('.man').innerHTML;
const person = (id, x, y, s, { flip, foot = 210 } = {}) => `<g id="${id}" transform="${T(x, y)} scale(${flip ? -s : s} ${s}) translate(-60 ${-foot})"><g class="man">${MAN}</g></g>`;
// c: sleeve, body, trousers, each with its shaded side, then the sleeve colours again if the sleeves are long.
function dress(id, c, look = '') {
  const n = $(id), keys = ['sl', 'sl2', 'bd', 'bd2', 'tr', 'tr2', 'fa', 'fa2'];
  n.querySelector('.man').style.cssText = keys.map((k, i) => (c[i] ? `--${k}:${c[i]};` : '')).join('') + look;
  n.querySelectorAll('.bag,.prop').forEach((m) => m.remove());
  return Object.assign(Rig(n), { n, add: (part, svg) => n.querySelector('.' + part).insertAdjacentHTML('beforeend', svg) });
}
const sit = (r) => { r.turn('legF', 88); r.turn('shinF', -88); r.turn('legB', 82); r.turn('shinB', -78); };
const type = (r, a = 0, b = 0) => { r.turn('armF', 45); r.turn('foreF', 62 + a); r.turn('armB', 42); r.turn('foreB', 64 + b); };
// Hands move only while o.on is above 0.
const typing = (r, o) => () => { const t = gsap.ticker.time * 17; type(r, Math.sin(t) * 5 * o.on, Math.cos(t * 1.13) * 5 * o.on); };
// Walk from x a to x b; feet follow the distance covered.
const walk = (tl, r, a, b, sec, at, s, after) => { const o = { x: a }, dir = b > a ? -1 : 1; tl.to(o, { x: b, duration: sec, ease: 'none', onUpdate() { const p = this.progress(), k = Math.min(1, (1 - p) * 8, p * 8 + .2), ph = Math.abs(o.x - a) / (30 * s); r.legs(Math.sin(ph) * k, Math.cos(ph) * k); r.n.setAttribute('transform', `${T(o.x.toFixed(1), r.y - Math.abs(Math.sin(ph)) * 2)} scale(${dir * s} ${s}) translate(-60 -210)`); after?.(o.x, ph, k, dir); } }, at); };

/* ================= job scenes ================= */
const SCENES = {};
const blink = (n, seed) => Array.from({ length: n }, (_, i) => `style="animation-delay:-${((i * 37 + seed * 13) % 20) / 10}s"`);

/* Freelance web developer: a site is built, made to fit a phone, and a bug is fixed. */
SCENES.dev = {
  label: 'A web developer at a desk builds a website on a big screen, shrinks it to fit a phone, then squashes a bug',
  svg: () => {
    const b = (k, x, y, w, h, f, r = 3) => R(x, y, w, h, f, r, `class="b" data-k="${k}"`);
    return R(0, 0, 640, 400, 'var(--wall)') + R(0, 350, 640, 50, 'var(--floor)')
      + L('M560 0v66', 'var(--deep)', 4) + P('M524 92q36-44 72 0z', 'var(--red)') + P('M530 92h60l46 170H484z', 'var(--beam)')
      + `<g id="dv-win">${R(40, 44, 310, 216, 'var(--deep)', 10, 'id="dv-f"')}${R(46, 66, 298, 188, '#fff', 5, 'id="dv-p"')}<g id="dv-dots">${C(56, 55, 4, 'var(--red)')}${C(69, 55, 4, 'var(--lemon)')}${C(82, 55, 4, '#79bda3')}</g>
        ${b('logo', 58, 76, 46, 10, '#d8321f')}${b('nav', 250, 78, 82, 6, '#b9c9c5')}${b('hero', 58, 96, 274, 70, '#1b848b', 4)}${b('h1', 72, 112, 116, 13, '#fff')}${b('btn', 72, 136, 56, 17, '#ffe07a', 4)}${b('c1', 58, 176, 84, 66, '#bfe6dc', 4)}${b('c2', 153, 176, 84, 66, '#ffe07a', 4)}${b('c3', 248, 176, 84, 66, '#bfe6dc', 4)}
        <g id="dv-bug" opacity="0">${L('M-9-6l-7-5M-10 1h-9M-9 7l-7 5M9-6l7-5M10 1h9M9 7l7 5', '#1c1411', 2.6)}<ellipse rx="9" ry="12" fill="#d8321f"/><path d="M0-10V12M-8-5Q0-14 8-5z" stroke="#1c1411" stroke-width="2" fill="#1c1411"/></g>
        ${P('M0 0v26l7-6 5 11 5-2-5-11h9z', '#fff', 'id="dv-cur" stroke="#0c2529" stroke-width="2.500" stroke-linejoin="round" opacity="0"')}
        <g id="dv-ok" opacity="0">${C(0, 0, 24, '#2f9e63')}${L('M-10 1l7 7 13-15', '#fff', 5)}</g></g>`
      + R(486, 298, 76, 12, 'var(--deep)', 5) + L('M562 304q10-40 4-82', 'var(--deep)', 11) + L('M524 310v26M498 344l26-10 26 10', 'var(--deep)', 6)
      + person('dv-man', 522, 350, 1.2, { foot: 170 })
      + R(346, 258, 146, 10, '#a86b3c', 3) + L('M358 268v80M470 268v80', '#7d4d28', 7)
      + P('M424 252h56v6h-56z', '#9fb0ae') + L('M425 253 408 204', '#c9cfcd', 6)
      + `<g>${R(368, 238, 20, 20, 'var(--red)', 3)}${L('M368 243q-9 0-8 6t8 5', 'var(--red)', 3.5)}<g class="steam">${L('M374 232q-4-6 0-11t0-10', 'var(--steam)', 2.5)}${L('M382 232q-4-6 0-11t0-10', 'var(--steam)', 2.5)}</g></g>`
      + `<g transform="${T(606, 350)}">${P('M-20-34h40l-6 34h-28z', '#c7603a')}${P('M0-34C-34-60-32-96-26-112-8-92-2-66 0-34zM0-34C30-64 34-92 24-124 4-100-4-70 0-34zM0-34C-6-78 0-110 4-136 18-104 14-66 0-34z', '#2f7d55')}</g>`;
  },
  play: () => {
    const me = dress('dv-man', []); sit(me); type(me);
    const o = { on: 1 }, q = (k) => `#dv-win [data-k=${k}]`, f = { transformOrigin: '50% 50%' };
    const phone = { f: [130, 44, 130, 216], p: [136, 66, 118, 188], logo: [146, 76, 40, 10], nav: [228, 78, 16, 6], hero: [146, 94, 98, 60], h1: [154, 104, 70, 11], btn: [154, 124, 44, 16], c1: [146, 162, 98, 24], c2: [146, 192, 98, 24], c3: [146, 222, 98, 24] };
    const box = (n) => ['x', 'y', 'width', 'height'].map((a) => +n.getAttribute(a)), pick = (k) => document.querySelector(k.length === 1 ? '#dv-' + k : q(k));
    const wide = Object.fromEntries(Object.keys(phone).map((k) => [k, box(pick(k))])), to = (set) => (tl, at) => Object.keys(phone).forEach((k) => tl.to(pick(k), { attr: { x: set[k][0], y: set[k][1], width: set[k][2], height: set[k][3] }, duration: .9, ease: 'power3.inOut' }, at));
    const tl = gsap.timeline({ repeat: -1, repeatDelay: .4, onUpdate: typing(me, o) });
    tl.from('#dv-win .b', { scale: 0, ...f, duration: .45, stagger: .3, ease: 'back.out(1.7)' }, .2).to(o, { on: 0, duration: .2 }, 2.9);
    to(phone)(tl, 3.3); tl.to('#dv-dots', { x: 90, duration: .9, ease: 'power3.inOut' }, 3.3); to(wide)(tl, 5.4); tl.to('#dv-dots', { x: 0, duration: .9, ease: 'power3.inOut' }, 5.4);
    tl.set('#dv-bug', { x: 345, y: 236, rotation: -80 }, 6.6).to('#dv-bug', { opacity: 1, duration: .1 }, 6.6).to('#dv-bug', { x: 196, y: 208, duration: 1.2, ease: 'none' }, 6.6).to(q('c2'), { rotation: 9, y: 8, fill: '#f3a08f', transformOrigin: '0 0', duration: .3, ease: 'back.out(3)' }, 7.7)
      .to(o, { on: 1, duration: .1 }, 7.9).fromTo('#dv-cur', { x: 320, y: 270, opacity: 0 }, { x: 196, y: 206, opacity: 1, duration: .8, ease: 'power2.inOut' }, 8).to('#dv-cur', { scale: .8, duration: .1, yoyo: true, repeat: 1 }, 8.8)
      .to('#dv-bug', { y: 300, rotation: 120, opacity: 0, duration: .5, ease: 'power2.in' }, 8.9).to(q('c2'), { rotation: 0, y: 0, fill: '#ffe07a', duration: .4, ease: 'back.out(2)' }, 9).to('#dv-cur', { opacity: 0, duration: .3 }, 9.3).to(o, { on: 0, duration: .2 }, 9.3)
      .fromTo('#dv-ok', { x: 336, y: 60, scale: 0, opacity: 1 }, { scale: 1, duration: .5, ease: 'back.out(2.4)' }, 9.5).to('#dv-ok', { opacity: 0, duration: .3 }, 11.4).to('#dv-win .b', { opacity: 0, duration: .4 }, 11.4);
    return [tl, 10.4];
  },
};

/* Remote server support: headset on, day and night, a server somewhere else goes down and is brought back. */
SCENES.support = {
  label: 'A support engineer with a headset fixes servers far away while day turns to night in the window',
  svg: () => R(0, 0, 640, 400, 'var(--wall)') + R(0, 350, 640, 50, 'var(--floor)')
    + `<defs><clipPath id="sp-c"><rect x="196" y="40" width="172" height="120" rx="6"/></clipPath></defs><g clip-path="url(#sp-c)">${R(196, 40, 172, 120, '#7cc4cf', 0, 'id="sp-sky"')}<g id="sp-orb">${C(282, 78, 17, '#ffe07a')}<path d="M288 226a17 17 0 1 0 14 28 14 14 0 0 1-14-28z" fill="#e6f2ef"/></g>${P('M190 170v-30q40-34 84-12 44-26 100 4v38z', '#1f6147')}</g>${R(196, 40, 172, 120, 'none', 6, 'stroke="#fff6df" stroke-width="7"')}${L('M282 42v116M198 100h168', '#fff6df', 5)}`
    + `<g transform="${T(112, 84)}">${C(0, 0, 31, '#fff6df')}${C(0, 0, 31, 'none', 'stroke="var(--red)" stroke-width="6"')}<g id="sp-h">${L('M0 0v-13', '#0c2529', 5)}</g><g id="sp-m">${L('M0 0v-21', '#0c2529', 3.5)}</g></g>`
    + `<path id="sp-arc" d="M286 232C330 120 420 120 474 210" fill="none" stroke="var(--dot)" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round"/>`
    + [0, 1, 2].map((i) => `<g class="srv" data-i="${i}" transform="${T(462, 172 + i * 58)}">${R(0, 0, 142, 50, '#1b2b30', 6)}${R(0, 0, 142, 50, 'none', 6, 'stroke="#54696d" stroke-width="3"')}${[0, 1, 2].map((k) => R(12, 12 + k * 10, 70, 5, '#54696d', 2)).join('')}${C(122, 25, 9, '#5fe0a0', 'class="lamp2"')}${C(100, 25, 4, '#5fe0a0', 'class="tw"')}</g>`).join('') + R(454, 346, 158, 8, '#54696d', 2)
    + R(100, 298, 74, 12, 'var(--deep)', 5) + L('M98 304q-10-40-4-82', 'var(--deep)', 11) + L('M138 310v26M112 344l26-10 26 10', 'var(--deep)', 6)
    + person('sp-man', 138, 350, 1.2, { flip: true, foot: 170 })
    + R(168, 258, 154, 10, '#a86b3c', 3) + L('M190 268v80M306 268v80', '#7d4d28', 7)
    + P('M274 258h34v-6h-34zM287 252h8v-22h-8z', '#54696d') + P('M282 172l10-3v74l-10-3z', '#1b2b30') + P('M282 174v64L236 262V158z', '#8ff0d0', 'opacity=".16"') + P('M196 251h40l4 7h-48z', '#9fb0ae')
    + `<g id="sp-bub" opacity="0"><path d="M-26-26h52a8 8 0 0 1 8 8v30a8 8 0 0 1-8 8H8L0 32l-8-12h-18a8 8 0 0 1-8-8v-30a8 8 0 0 1 8-8z" fill="#fff"/><g id="sp-bad">${L('M0-16V2', '#d8321f', 7)}${C(0, 12, 4, '#d8321f')}</g><g id="sp-good" opacity="0">${L('M-11-2l8 8 14-16', '#2f9e63', 6)}</g></g>${C(0, 0, 8, '#ff6a4d', 'id="sp-dot" opacity="0"')}`,
  play: () => {
    const me = dress('sp-man', ['#efb24a', '#b67c1f', '#e8a33a', '#bd8223']); sit(me); type(me);
    me.add('head', `${L('M79 36C85 15 73 7 56 11.500', '#12181b', 5)}<rect x="71" y="32" width="14" height="20" rx="6" fill="#d8321f"/>${L('M76 51C72 62 60 64 49 59', '#12181b', 2.6)}<ellipse cx="48" cy="58.500" rx="4.200" ry="3" fill="#12181b"/>`);
    const o = { on: 0 }, arc = $('sp-arc'), len = arc.getTotalLength(), ride = { p: 1 }, put = () => { const p = arc.getPointAtLength(len * ride.p); $('sp-dot').setAttribute('cx', p.x); $('sp-dot').setAttribute('cy', p.y); };
    const tl = gsap.timeline({ repeat: -1, onUpdate: typing(me, o) }), N = 3.6;
    [1, 0, 2].forEach((i, k) => {
      const at = k * N, lamp = `.srv[data-i="${i}"] .lamp2`;
      tl.set(lamp, { fill: '#ff5a3c' }, at + .2).fromTo(`.srv[data-i="${i}"]`, { x: 462 }, { x: 467, duration: .07, repeat: 5, yoyo: true }, at + .2)
        .set('#sp-bad', { opacity: 1 }, at + .2).set('#sp-good', { opacity: 0 }, at + .2).fromTo('#sp-bub', { x: 584, y: 146 + i * 58, scale: 0, opacity: 1 }, { scale: 1, duration: .4, ease: 'back.out(2.2)' }, at + .3)
        .set('#sp-dot', { fill: '#ff6a4d', opacity: 1 }, at + .6).fromTo(ride, { p: 1 }, { p: 0, duration: .7, ease: 'power1.inOut', onUpdate: put }, at + .6).to(o, { on: 1, duration: .1 }, at + 1.2)
        .set('#sp-dot', { fill: '#5fe0a0' }, at + 2).fromTo(ride, { p: 0 }, { p: 1, duration: .6, ease: 'power1.inOut', onUpdate: put, immediateRender: false }, at + 2).to(o, { on: 0, duration: .1 }, at + 2.2)
        .set('#sp-dot', { opacity: 0 }, at + 2.6).set(lamp, { fill: '#5fe0a0' }, at + 2.6).set('#sp-bad', { opacity: 0 }, at + 2.6).set('#sp-good', { opacity: 1 }, at + 2.6).fromTo('#sp-bub', { scale: 1.25 }, { scale: 1, duration: .3, immediateRender: false }, at + 2.6).to('#sp-bub', { opacity: 0, duration: .25 }, at + 3.3);
    });
    const D = N * 3;
    tl.to('#sp-orb', { rotation: 360, svgOrigin: '282 160', duration: D, ease: 'none' }, 0).to('#sp-sky', { keyframes: { fill: ['#7cc4cf', '#e8a27a', '#0b2f3c', '#0b2f3c', '#e8a27a', '#7cc4cf'] }, duration: D, ease: 'none' }, 0)
      .to('#sp-h', { rotation: 720, svgOrigin: '0 0', duration: D, ease: 'none' }, 0).to('#sp-m', { rotation: 360 * 8, svgOrigin: '0 0', duration: D, ease: 'none' }, 0);
    return [tl, 2.9];
  },
};

/* NOC: walking the server room, patching switch to server. */
SCENES.noc = {
  label: 'A network engineer walks across a server room carrying network cables from a switch to the servers, and each link turns green',
  svg: () => {
    const rack = (x, w, rows) => R(x, 74, w, 278, '#1b2b30', 6) + R(x + 7, 82, w - 14, 262, '#0f1b1f', 3) + rows;
    const sw = [0, 1, 2, 3].map((r) => R(30, 92 + r * 62, 116, 44, '#38515a', 3) + Array.from({ length: 12 }, (_, i) => R(37 + (i % 6) * 15, 99 + r * 62 + (i > 5 ? 17 : 0), 11, 12, '#0b1417', 2)).join('') + blink(3, r).map((d, i) => C(134, 102 + r * 62 + i * 12, 3, '#5fe0a0', `class="tw" ${d}`)).join('')).join('');
    const sv = [0, 1, 2].map((r) => R(486, 92 + r * 82, 126, 66, '#38515a', 3) + [0, 1, 2].map((k) => R(520, 104 + r * 82 + k * 14, 58, 6, '#0b1417', 2)).join('') + R(492, 108 + r * 82, 16, 15, '#0b1417', 2) + C(596, 125 + r * 82, 8, '#f0a63a', `id="nc-l${r}"`) + blink(2, r + 4).map((d, i) => C(526 + i * 12, 148 + r * 82, 3, '#5fe0a0', `class="tw" ${d}`)).join('')).join('');
    return R(0, 0, 640, 400, 'var(--wall)') + P('M0 352h640v48H0z', 'var(--floor)') + L('M80 352l-40 48M200 352l-20 48M320 352v48M440 352l20 48M560 352l40 48M0 374h640', 'var(--seam)', 2)
      + R(0, 28, 640, 10, '#8fa3a0', 2) + Array.from({ length: 16 }, (_, i) => R(14 + i * 40, 38, 4, 12, '#8fa3a0')).join('') + R(0, 50, 640, 5, '#8fa3a0', 2)
      + rack(20, 136, sw) + rack(478, 142, sv) + `<g id="nc-cables"></g>` + person('nc-man', 210, 368, 1.12);
  },
  play: () => {
    const me = dress('nc-man', ['#7fb8dc', '#4b86ad', '#69a7d0', '#4b86ad', '#33424c', '#222e36', '#7fb8dc', '#4b86ad']); me.y = 368;
    me.add('head', L('M50 72l8 38M72 72l-12 38', '#d8321f', 2.5) + R(51, 108, 15, 19, '#fff', 2) + R(54, 112, 9, 7, '#0d6670', 1));
    const COL = ['#ffd45e', '#ff6a4d', '#5fd3e0'], A = [[127, 105], [127, 167], [127, 229]], B = [[500, 116], [500, 198], [500, 280]], g = $('nc-cables');
    g.innerHTML = COL.map((c, i) => L('', c, 5, `id="nc-c${i}" opacity="0"`) + R(-7, -6, 14, 12, c, 2, `id="nc-e${i}" opacity="0"`)).join('');
    const path = (i, bx, by, y) => { const [ax, ay] = A[i], d = Math.sign(bx - ax) || 1; $('nc-c' + i).setAttribute('d', `M${ax} ${ay}C${ax + 44 + i * 6} ${ay} ${ax + 34 + i * 6} ${y} ${ax + 60 + i * 6} ${y}L${Math.max(ax + 62, bx - 44).toFixed(1)} ${y}C${(bx - 18 * d).toFixed(1)} ${y} ${(bx - 30 * d).toFixed(1)} ${by} ${bx.toFixed(1)} ${by.toFixed(1)}`); $('nc-e' + i).setAttribute('transform', T(bx.toFixed(1), by.toFixed(1))); };
    const hold = (on, up = 0) => { me.turn('armF', on ? 52 + up : 0); me.turn('foreF', on ? 30 : 8); };
    const swing = (ph, k) => { me.turn('armB', 24 * Math.sin(ph) * k); me.turn('foreB', 14 * k); };
    const tl = gsap.timeline({ repeat: -1, repeatDelay: .2 }), N = 4.3;
    COL.forEach((c, i) => {
      const at = .2 + i * N, y = 356 + i * 5, hand = (x, d) => [x - d * 56 * 1.12, 368 - 122 * 1.12], up = { y, bx: 0, by: 0 };
      tl.set([`#nc-c${i}`, `#nc-e${i}`], { opacity: 1 }, at);
      walk(tl, me, 196, 424, 1.75, at, 1.12, (x, ph, k, d) => { hold(1); swing(ph, k); const h = hand(x, d); path(i, h[0], h[1], y); });
      tl.to(up, { y: 0, duration: .35, onUpdate() { const p = this.progress(), h = hand(424, -1); hold(1, (132 - B[i][1] + 100) * .16 * p); path(i, h[0] + (B[i][0] - h[0]) * p, h[1] + (B[i][1] - h[1]) * p, y); } }, at + 1.8)
        .to(`#nc-l${i}`, { attr: { fill: '#5fe0a0' }, duration: .05 }, at + 2.2).fromTo(`#nc-l${i}`, { attr: { r: 15 } }, { attr: { r: 8 }, duration: .4, immediateRender: false }, at + 2.2);
      const lift = { y }; tl.to(lift, { y: 42 - i * 1, duration: .8, ease: 'power2.inOut', onUpdate: () => path(i, ...B[i], lift.y) }, at + 2.3);
      walk(tl, me, 424, 196, 1.6, at + 2.5, 1.12, (x, ph, k) => { me.turn('armF', -24 * Math.sin(ph) * k); me.turn('foreF', 14 * k); swing(ph, k); });
    });
    tl.to('#nc-cables>*', { opacity: 0, duration: .5 }, .2 + 3 * N + .9).to(['#nc-l0', '#nc-l1', '#nc-l2'], { attr: { fill: '#f0a63a' }, duration: .3 }, .2 + 3 * N + 1.1);
    return [tl, .2 + N + 1.2];
  },
};

/* Delivery driver: out of the car, up to the door, hot pizza handed over. */
SCENES.pizza = {
  label: 'A delivery driver gets out of a car with a hot pizza, walks to a front door, hands it over and drives off',
  svg: () => R(0, 0, 640, 400, '#0d4a54') + C(96, 70, 26, '#ffe9a8') + C(108, 62, 23, '#0d4a54') + [[200, 50], [260, 96], [330, 38], [170, 118], [40, 130], [600, 40], [560, 84]].map(([x, y]) => C(x, y, 2.2, '#fff', 'opacity=".8"')).join('')
    + P('M0 300v-70q90-70 190-34 90-60 200 0 120-50 250-10v114z', '#0a3b44') + R(0, 300, 640, 100, '#22363a') + R(0, 296, 640, 12, '#5b7377') + R(0, 340, 640, 60, '#182a2e') + [20, 180, 340, 500].map((x) => R(x, 378, 80, 5, '#c9cfa8')).join('')
    + `<g transform="translate(-96 -45) scale(1.15)">${P('M388 146 512 78 636 146z', '#d8321f')}${P('M388 146h252v-10L512 66 384 138z', '#a32314')}${R(404, 146, 236, 154, '#e9dcbc')}${[166, 186, 206, 226, 246, 266, 286].map((y) => R(404, y, 236, 2, '#c9ba96')).join('')}${R(546, 178, 66, 58, '#fff6df', 3)}${R(552, 184, 54, 46, '#ffd45e', 1)}${L('M579 184v46M552 207h54', '#fff6df', 4)}
      ${R(434, 172, 72, 128, '#fff6df', 3)}${R(440, 178, 60, 122, '#ffcf5a')}<g id="pz-in"></g>${R(440, 178, 60, 122, '#0d6670', 1, 'id="pz-door"')}${C(450, 242, 4, '#ffe07a', 'id="pz-knob"')}${R(424, 296, 92, 8, '#8fa3a0', 2)}${C(524, 178, 7, '#ffe9a8')}${C(524, 178, 24, '#ffe9a8', 'opacity=".22"')}</g>`
    + `<g id="pz-car"><g transform="translate(196 226) scale(-.76 .76)"><path fill="#d8321f" d="M22 128C20 108 28 99 52 94l76-12c32-28 68-49 122-50h102c50 1 84 20 110 52l24 8c12 6 16 20 14 46 0 8-6 12-14 12H36c-10 0-14-8-14-22z"/><path fill="#b02414" d="M22 124h478v14c0 8-6 12-14 12H36c-10 0-14-8-14-22z"/><path fill="#123c44" d="M168 82c24-22 50-34 86-36v36zM274 46h76c28 2 52 14 72 36H274z"/><path d="M262 84v62M180 84q-10 34-4 62" stroke="#7d1509" stroke-width="3" fill="none"/><path fill="#fff3cf" d="M26 108l28-8 6 10-30 8z"/><g fill="#0d1315" stroke="#b9c3c2" stroke-width="10"><circle class="wh" cx="118" cy="150" r="32"/><circle class="wh" cx="408" cy="150" r="32"/></g><g stroke="#b9c3c2" stroke-width="5"><path class="sp" d="M118 128v44M96 150h44"/><path class="sp" d="M408 128v44M386 150h44"/></g></g></g>`
    + person('pz-man', 190, 366, .84, { flip: true }),
  play: () => {
    $('pz-in').innerHTML = person('pz-cus', 474, 300, .56);
    const cus = dress('pz-cus', ['#a98bc4', '#6d5188', '#977ab3', '#6d5188', '#4a5257', '#353c40', '#a98bc4', '#6d5188'], '--sk:#f0c3a0;--sk2:#cf9b76;--hr:#b9573a');
    cus.n.querySelector('.face').innerHTML = P('M42 88 80 66c-3 18-2 38 4 54-14 8-34 8-46-2 4-9 5-19 4-30z', 'var(--sk2)') + C(98, 30, 15, 'var(--hr)') + P('M24 44C14 16 40 4 62 8c24 4 34 26 30 48-3 14-8 20-14 24z', 'var(--hr)')
      + P('M20 40c-3 7-4 13-2 20-3 5-3 10-1 15 0 15 11 27 29 27 20 0 34-13 36-33l3-27c0-17-14-26-33-26-17 0-28 8-32 24z', 'var(--sk)') + '<ellipse cx="85" cy="63" rx="6" ry="9" fill="var(--sk)"/>' + P('M17 48C14 20 34 8 56 10c22 2 34 18 33 44-10-4-18-12-23-23-14 8-32 10-49 17z', 'var(--hr)')
      + C(26, 57, 4.5, '#2a160e') + C(54, 57, 4.5, '#2a160e') + L('M26 72q6 4 12 0', 'var(--sk2)', 2.6) + L('M27 84q13 9 26-2', '#a5483a', 3.4) + C(62, 74, 7, '#e58f73', 'opacity=".45"');
    cus.turn('armF', 40); cus.turn('foreF', 50); cus.turn('armB', 40); cus.turn('foreB', 50);
    const BOX = (id) => `<g id="${id}">${R(0, 100, 56, 9, '#0b5fa5', 2)}${R(0, 109, 56, 6, '#d8321f', 2)}${R(0, 86, 56, 9, '#0b5fa5', 2)}${R(0, 94, 56, 6, '#d8321f', 2)}<g class="steam">${L('M14 80q-5-7 0-13t0-12M29 80q-5-7 0-13t0-12M44 80q-5-7 0-13t0-12', '#fff', 3)}</g></g>`;
    const me = dress('pz-man', ['#1f7cc9', '#0b4f8a', '#0f69b4', '#0b4f8a', '#2c3b42', '#1c272c']); me.y = 366;
    me.add('head', P('M37 28c-4-17 9-24 25-24 16 0 24 10 23 27-15-6-32-7-48-3z', '#d8321f') + P('M42 25q-15 0-21 6 9 4 24-1z', '#a32314'));
    me.add('man', BOX('pz-box')); cus.add('man', BOX('pz-got')); gsap.set('#pz-got', { autoAlpha: 0 });
    const carry = (on) => { me.turn('armF', on ? 34 : 0); me.turn('foreF', on ? 58 : 8); me.turn('armB', on ? 30 : 0); me.turn('foreB', on ? 60 : 8); };
    const wheels = () => { const a = gsap.getProperty('#pz-car', 'x') * -2.4; document.querySelectorAll('#pz-car .sp').forEach((w, i) => w.setAttribute('transform', `rotate(${a.toFixed(0)} ${i ? 408 : 118} 150)`)); };
    const tl = gsap.timeline({ repeat: -1, repeatDelay: .3 }), door = (open, at) => tl.to(['#pz-door'], { scaleX: open ? .14 : 1, svgOrigin: '500 240', duration: .4, ease: 'power2.inOut' }, at).to('#pz-knob', { x: open ? 43 : 0, duration: .4, ease: 'power2.inOut' }, at);
    carry(1);
    tl.set(me.n, { autoAlpha: 0 }, 0).set('#pz-box', { autoAlpha: 1 }, 0).set('#pz-got', { autoAlpha: 0 }, 0)
      .fromTo('#pz-car', { x: -420 }, { x: 0, duration: 1.5, ease: 'power3.out', onUpdate: wheels }, 0).call(() => carry(1), null, 1.5).to(me.n, { autoAlpha: 1, duration: .3 }, 1.6);
    walk(tl, me, 120, 362, 2.6, 1.7, .84, (x) => { me.y = 366 - 36 * (x - 120) / 242; carry(1); });
    door(1, 4.2);
    tl.to('#pz-box', { x: -46, y: -12, scale: .77, transformOrigin: '50% 50%', duration: .45, ease: 'power1.inOut' }, 4.8).set('#pz-box', { autoAlpha: 0 }, 5.25).set('#pz-got', { autoAlpha: 1 }, 5.25).fromTo('#pz-cus .head', { y: 0 }, { y: 3, duration: .14, repeat: 5, yoyo: true }, 5.4).call(() => carry(0), null, 5.3);
    const w = { a: 0 }; tl.to(w, { a: 1, duration: 1, onUpdate() { const p = this.progress(); me.turn('armF', 150 * Math.sin(Math.PI * p)); me.turn('foreF', 8 + 22 * Math.sin(p * 22)); } }, 5.5);
    door(0, 6.4);
    walk(tl, me, 362, 120, 2.1, 6.6, .84, (x, ph, k) => { me.y = 366 - 36 * (x - 120) / 242; me.turn('armF', -24 * Math.sin(ph) * k); me.turn('foreF', 14 * k); me.turn('armB', 24 * Math.sin(ph) * k); me.turn('foreB', 14 * k); });
    tl.to(me.n, { autoAlpha: 0, duration: .3 }, 8.8).set('#pz-box', { x: 0, y: 0, scale: 1 }, 9).to('#pz-car', { x: 860, duration: 1.9, ease: 'power2.in', onUpdate: wheels }, 9.3);
    return [tl, 4.7];
  },
};

/* Brewery line: cans are filled, a bad one is lifted off, the rest go in the box. One turn of the belt is 7 beats. */
SCENES.cans = {
  label: 'A worker at a brewery line checks beer cans on a moving belt, lifts off one without a label, and the rest drop into a box',
  svg: () => R(0, 0, 640, 400, 'var(--wall)') + R(0, 340, 640, 60, 'var(--floor)')
    + [[64, 1], [176, .86], [560, 1]].map(([x, s]) => `<g transform="${T(x, 0)} scale(${s} 1)">${P('M-50 40h100v150l-34 40h-32l-34-40z', '#b9c9c9')}${P('M-50 40h26v180l-26-30z', '#fff', 'opacity=".4"')}${P('M-50 40q50-30 100 0z', '#94a9aa')}${L('M-30 230v26M30 230v26', '#94a9aa', 7)}${C(8, 96, 14, '#94a9aa')}${C(8, 96, 9, '#dfe9e8')}</g>`).join('') + L('M64 24V12h496v12M176 12v12', '#94a9aa', 8)
    + person('cn-man', 356, 392, 1.22)
    + `<g>${R(74, 122, 62, 74, 'var(--deep)', 6)}${R(84, 132, 42, 16, '#8ff0d0', 2)}${C(93, 166, 5, '#ff6a4d')}${C(108, 166, 5, '#ffe07a')}<g id="cn-noz">${R(98, 196, 14, 24, '#94a9aa', 2)}${P('M100 220h10l-3 8h-4z', '#54696d')}</g>${R(103, 226, 4, 32, '#f0a63a', 1, 'id="cn-flow"')}</g>`
    + `<g id="cn-cans"></g>${R(-10, 290, 566, 20, '#1b2b30', 10)}${L('M4 300h538', '#54696d', 3, 'stroke-dasharray="10 11" id="cn-belt"')}${Array.from({ length: 9 }, (_, i) => C(20 + i * 64, 318, 7, '#54696d')).join('')}${R(-10, 325, 566, 7, '#94a9aa')}${L('M60 332v58M300 332v58M520 332v58', '#94a9aa', 9)}`
    + `<g id="cn-box"><g id="cn-in"></g>${P('M566 330h70v56h-70z', '#c98f4e')}${P('M566 330h70v9h-70z', '#a87238')}${R(586, 352, 30, 14, '#a87238', 2)}</g>`,
  play: () => {
    const me = dress('cn-man', ['#34516e', '#223850', '#ff8a1f', '#d96c0c', '#2f4a66', '#223850', '#34516e', '#223850']);
    me.add('head', P('M35 29c-4-18 9-26 27-26 17 0 26 11 24 30-16-8-34-9-51-4z', '#bfe2ee') + L('M35 29q26-7 51 4', '#8fc3d4', 3) + '<rect x="71" y="32" width="14" height="20" rx="6" fill="#ffd45e"/>');
    me.part.armF.insertAdjacentHTML('beforebegin', L('M49 71l1 49M76 71l1 49', '#f4f7d0', 4.5) + L('M44 101q18 5 36 0', '#f4f7d0', 5.5));
    const PIT = 84, X0 = 20, TOP = 290, LAB = ['#0d6670', '#d8321f', '#e8a33a'], N = 7, BAD = 3;
    const can = (id, i) => `<g id="${id}">${R(-14, -48, 28, 48, '#dfe7e6', 5)}${R(-11, -51, 22, 5, '#b4c2c1', 2)}${i < 0 ? L('M-8-34l6 9-5 8', '#9aabaa', 2.5) : R(-14, -38, 28, 25, LAB[i % 3]) + P('M-14-13l9-13 6 7 5-9 8 15z', '#fff', 'opacity=".85"')}${R(-14, -48, 7, 48, '#fff', 4, 'opacity=".35"')}</g>`;
    $('cn-cans').innerHTML = Array.from({ length: N }, (_, i) => can('cn-' + i, i === BAD ? -1 : i)).join(''); $('cn-in').innerHTML = [0, 1, 2, 3, 4, 5].map((i) => `<g transform="${T(578 + (i % 3) * 23, i < 3 ? 344 : 352)} scale(.78)" opacity="0">${can('cn-b' + i, i)}</g>`).join('');
    const ease = gsap.parseEase('power2.inOut'), o = { t: 0 }, inBox = [...$('cn-in').children];
    const draw = () => {
      const beat = Math.floor(o.t) % N, f = o.t % 1, mv = ease(Math.min(1, f / .5)), rest = Math.max(0, (f - .5) / .5);
      let bad = 0;
      for (let i = 0; i < N; i++) { // can i sits at slot s and moves one slot each beat
        const s = (i + beat) % N, at = s + mv, n = $('cn-' + i); let x = X0 - PIT + at * PIT, y = TOP, r = 0, op = 1;
        if (i === BAD && s === 4) { bad = rest; const p = Math.min(1, rest * 1.1); y -= 120 * Math.sin(p * Math.PI * .5); x -= 26 * p; r = -14 * p; }
        if (i === BAD && s > 4) op = 0;
        if (s === N - 1) { const p = mv; x = X0 - PIT + s * PIT + p * 78; y = TOP + (p > .45 ? ((p - .45) / .55) ** 2 * 60 : 0); r = p > .45 ? (p - .45) * 40 : 0; if (p >= 1) op = 0; }
        n.setAttribute('transform', `${T(x.toFixed(1), y.toFixed(1))} rotate(${r.toFixed(1)})`); n.setAttribute('opacity', op);
      }
      $('cn-belt').setAttribute('stroke-dashoffset', (-(beat + mv) * PIT).toFixed(1));
      const fill = f > .5 && f < .92; $('cn-noz').setAttribute('transform', T(0, fill ? 8 : 0)); $('cn-flow').setAttribute('opacity', fill ? 1 : 0);
      // slot 6 leaves the belt on beat (6 - i); the bad can never gets there, and that beat swaps the box
      const sent = (b) => (N - 1 - b + N) % N; let got = 0; const start = (N - 1 - BAD + N) % N;
      for (let k = 1; k <= N; k++) { const b = (start + k) % N; if (b === beat) { if (sent(b) !== BAD && mv >= 1) got++; break; } if (sent(b) !== BAD) got++; }
      const swap = beat === start; inBox.forEach((c, i) => c.setAttribute('opacity', (swap ? f < .5 : i < got) ? 1 : 0)); $('cn-box').setAttribute('transform', T(swap ? (f < .5 ? 130 * ease(f * 2) : 130 * (1 - ease(f * 2 - 1))) : 0, 0));
      const lift = Math.sin(Math.min(1, bad * 1.1) * Math.PI * .5), look = Math.sin(o.t * Math.PI * 2) * 3;
      me.turn('armF', bad ? 30 + 78 * lift : 26 + look); me.turn('foreF', bad ? 34 : 44 - look); me.turn('armB', 24 - look); me.turn('foreB', 46 + look);
      me.n.querySelector('.head').setAttribute('transform', `rotate(${(-7 - lift * 6 + look * .5).toFixed(1)} 60 66)`);
    };
    const tl = gsap.timeline({ repeat: -1 }).to(o, { t: N, duration: N * 1.25, ease: 'none', onUpdate: draw }); draw();
    return [tl, (((4 - BAD + N) % N) + .85) * 1.25];
  },
};

/* put the scenes in, and only run the ones on screen */
const running = new Set(); let paused = false;
const watch = (node, tl, still) => {
  if (calm) { tl.pause().time(still); return; }
  tl.pause(0);
  new IntersectionObserver(([e]) => { e.isIntersecting ? running.add(tl) : running.delete(tl); tl.paused(paused || !e.isIntersecting); node.classList.toggle('off', paused || !e.isIntersecting); }, { rootMargin: '40px' }).observe(node);
};
document.querySelectorAll('.sc').forEach((n) => { const s = SCENES[n.dataset.s]; n.innerHTML = `<svg viewBox="0 0 640 400" role="img" aria-label="${s.label}">${s.svg()}</svg>`; watch(n, ...s.play()); });
$('still').hidden = calm;
$('still').onclick = () => { paused = !paused; $('still').textContent = paused ? 'Play the pictures' : 'Pause the pictures'; running.forEach((t) => t.paused(paused)); document.querySelectorAll('.sc').forEach((n) => n.classList.toggle('off', paused)); };

/* ================= the CV machine ================= */
// The ads are made up. The facts are real, and so is the rule: a claim with no fact behind it stops the CV.
{
  const ADS = [
    { t: 'Network engineer', need: [['VLANs', 0, 'Keralavision'], ['Linux servers', 3, 'RHCSA, 2017'], ['Security', 1, 'Master’s degree'], ['Fluent French']] },
    { t: 'IT support', need: [['Remote support', 0, 'Bobcares'], ['Customer service', 0, 'Domino’s Pizza'], ['Home lab', 2, 'Docker, Pi-hole'], ['Forklift licence']] },
    { t: 'Web developer', need: [['JavaScript', 0, 'Freelance work'], ['TypeScript', 2, 'JobFinder'], ['UX design', 3, 'Google UX, 2024'], ['40 years of CSS']] },
  ], DRAWERS = ['Jobs', 'Degrees', 'Projects', 'Courses'];
  const box = $('cvm'), W = 1320, H = 440, FLOOR = 370, slim = matchMedia('(max-width: 760px)');
  let pick = 0, lie = false, tl;
  const cam = { x: 0 }, view = () => box.setAttribute('viewBox', slim.matches ? `${cam.x.toFixed(1)} 0 430 ${H}` : `0 0 ${W} ${H}`);
  slim.addEventListener('change', view);

  const page = (ad, bad, id) => `<g id="${id}">${R(0, 0, 148, 176, '#fff', 5)}${R(12, 12, 34, 34, '#0d6670', 17)}${R(54, 16, 78, 10, '#0c2529', 3)}${R(54, 32, 56, 7, '#b9c9c5', 3)}${ad.need.filter((n) => n[2] || bad).map((n, i) => TX(13, 72 + i * 27, n[0], n[2] ? 'k' : 'k lie')).join('')}<g class="stamp" opacity="0"><g transform="${T(74, 104)} rotate(-13)">${R(-66, -23, 132, 46, '#fff', 6, `stroke="${bad ? '#d8321f' : '#1f8a54'}" stroke-width="5"`)}${TX(0, 8, bad ? 'Not on file' : 'Passed', 'st', `fill="${bad ? '#d8321f' : '#1f8a54'}"`)}</g></g></g>`;
  const draw = (ad) => R(-10, 0, W + 20, H, 'var(--wall)') + R(-10, 406, W + 20, 34, 'var(--floor)')
    + [250, 505, 780, 965].map((x, i) => L(`M${x} 406v-24M${x + [190, 220, 150, 158][i]} 406v-24`, 'var(--mdk)', 14)).join('')
    // reader, back half
    + R(248, 128, 204, 246, '#0b1f24', 12)
    // drawers
    + R(500, 78, 236, 296, 'var(--mdk)', 8) + DRAWERS.map((d, i) => `<g transform="${T(508, 88 + i * 70)}">${R(0, 0, 220, 62, '#08191d', 4)}<g class="card" id="cd${i}">${R(18, 6, 184, 42, '#fff', 4)}${R(18, 6, 8, 42, '#2f9e63', 2)}${TX(116, 33, '', 'k', 'text-anchor="middle"')}</g><g class="dw" id="dw${i}">${R(0, 0, 220, 62, 'var(--mc)', 4)}${R(0, 54, 220, 8, 'var(--msh)', 3)}${R(14, 13, 112, 32, '#fff', 3)}${TX(26, 35, d, 'k')}${R(158, 23, 44, 12, 'var(--mdk)', 6)}</g></g>`).join('')
    // gate, back half, and phone
    + R(960, 128, 172, 246, '#0b1f24', 12)
    + `<g id="ph">${R(1184, 158, 116, 212, '#14191a', 16)}${R(1192, 168, 100, 192, '#1f6f7a', 9)}${R(1222, 172, 40, 7, '#14191a', 4)}<g id="msg">${R(1198, 206, 88, 74, '#fff', 9)}${TX(1242, 234, 'CV ready', 'k', 'text-anchor="middle"')}${C(1242, 258, 12, '#2f9e63')}${L('M1236 258l4 5 8-9', '#fff', 3.5)}</g></g>`
    // paper
    + `<g id="ad">${R(0, 0, 172, 200, '#fff', 5)}${P('M0 5a5 5 0 0 1 5-5h162a5 5 0 0 1 5 5v37H0z', '#0d6670')}${TX(12, 28, ad.t, 'h')}${ad.need.map((n, i) => `<g>${R(8, 54 + i * 35, 156, 29, '#ffe07a', 4, `class="hl" id="hl${i}"`)}${TX(16, 75 + i * 35, n[0], 'k')}</g>`).join('')}</g><g id="cvs"></g>`
    // front halves
    + P('M236 112h228v262h-26V160q0-10-10-10H272q-10 0-10 10v214h-26z', 'var(--mc)') + P('M236 112h228v12H236z', 'var(--mhi)') + TX(350, 141, 'Reader', 'sg') + C(256, 132, 6, '#08191d', 'id="lr"') + R(262, 0, 176, 6, '#5fe0a0', 3, 'id="beam2" opacity="0"')
    + P('M790 104h120l-24 56h-72z', 'var(--mdk)') + R(766, 156, 168, 218, 'var(--mc)', 10) + R(766, 156, 168, 12, 'var(--mhi)', 6) + TX(850, 196, 'Printer', 'sg') + R(790, 212, 120, 74, '#08191d', 8) + `<g id="gear" fill="none" stroke="#ffd45e" stroke-width="6"><circle cx="830" cy="249" r="17" stroke-dasharray="7 6.350"/><circle cx="830" cy="249" r="11" stroke-width="5"/></g><g id="gear2" fill="none" stroke="#5fe0a0" stroke-width="6"><circle cx="870" cy="249" r="17" stroke-dasharray="7 6.350"/><circle cx="870" cy="249" r="11" stroke-width="5"/></g>` + R(790, 306, 120, 10, 'var(--msh)', 5) + R(790, 326, 120, 10, 'var(--msh)', 5)
    + P('M948 112h196v262h-24V160q0-10-10-10H982q-10 0-10 10v214h-24z', 'var(--mc)') + P('M948 112h196v12H948z', 'var(--mhi)') + TX(1046, 141, 'Gate', 'sg') + C(970, 132, 8, '#08191d', 'id="lg"') + `<g id="arm">${R(1034, -160, 24, 240, 'var(--mdk)', 4)}${R(996, 74, 100, 24, '#d8321f', 5)}</g>`
    // belt
    + R(-20, FLOOR, 1210, 20, '#1b2b30', 10) + L('M-10 380h1190', '#54696d', 3, 'stroke-dasharray="10 11" id="belt2"') + Array.from({ length: 19 }, (_, i) => C(20 + i * 63, 396, 6, '#54696d')).join('')
    + `<g id="chip" opacity="0">${R(-80, -16, 160, 32, '#ffe07a', 6, 'id="chipr"')}${TX(0, 6, '', 'k', 'text-anchor="middle"')}</g>`
    + `<g id="gap" opacity="0">${R(508, 22, 220, 42, '#fff', 6, 'stroke="#e08a1e" stroke-width="4"')}${TX(618, 49, '', 'k', 'text-anchor="middle"')}</g>`;

  const say = (t) => ($('cvsay').textContent = t);
  function run(first) {
    tl?.kill(); const ad = ADS[pick], gap = ad.need[3][0]; box.innerHTML = draw(ad); cam.x = 0; view();
    const q = (s) => box.querySelector(s), belt = { x: 0 };
    tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, paused: true, onUpdate: slim.matches ? view : null });
    const look = (x, at, d = .9) => tl.to(cam, { x, duration: d }, at), roll = (px, at, d) => tl.to(belt, { x: '-=' + px, duration: d, onUpdate: () => q('#belt2').setAttribute('stroke-dashoffset', belt.x) }, at), lamp = (id, c, at) => tl.set(id, { attr: { fill: c } }, at);
    gsap.set('#ad', { x: first ? 34 : -210, y: 170 }); gsap.set('#msg', { scale: 0, transformOrigin: '50% 100%' }); gsap.set('#ad .hl', { scaleX: 0, transformOrigin: '0 50%' });
    let t = .1;
    tl.call(say, ['The full text of the ad is saved first, so nothing is lost when the ad is taken down.'], t);
    if (!first) { tl.to('#ad', { x: 34, duration: .6 }, t); roll(244, t, .6); t += .7; }
    // reader
    tl.to('#ad', { x: 264, duration: .9 }, t); roll(230, t, .9); look(130, t); t += 1;
    lamp('#lr', '#5fe0a0', t); tl.set('#beam2', { opacity: .9 }, t).fromTo('#beam2', { y: 172 }, { y: 362, duration: 1.3, ease: 'none', immediateRender: false }, t);
    ad.need.forEach((_, i) => tl.to('#hl' + i, { scaleX: 1, duration: .25, ease: 'power2.out' }, t + .35 + i * .25)); t += 1.35; tl.set('#beam2', { opacity: 0 }, t); lamp('#lr', '#08191d', t);
    // evidence
    tl.call(say, ['Each requirement has to find a recorded fact about me.'], t); look(400, t + .1, 1); t += .5;
    ad.need.forEach(([name, d, fact], i) => {
      const from = { x: 350, y: 170 + 68 + i * 35 }, dy = d === undefined ? 219 : 119 + d * 70;
      tl.call(() => { q('#chip text').textContent = name; }, null, t).set('#chip', { ...from, scale: 1, opacity: 1 }, t).to('#hl' + i, { opacity: 0, duration: .1 }, t).to('#chip', { x: 618, y: dy, duration: .5 }, t); t += .5;
      if (fact) {
        tl.call(() => { q(`#cd${d} text`).textContent = fact; gsap.set('#cd' + d, { x: 0, y: 0, scale: 1, opacity: 1 }); }, null, t).to('#chip', { scale: .3, opacity: 0, duration: .2 }, t).to('#dw' + d, { y: 14, scale: 1.04, transformOrigin: '50% 0', duration: .2 }, t)
          .to('#cd' + d, { y: -34, duration: .3, ease: 'back.out(1.8)' }, t + .1).to('#cd' + d, { x: 232, y: 70 - 88 - d * 70, scale: .5, transformOrigin: '50% 50%', duration: .5 }, t + .75).to('#cd' + d, { opacity: 0, duration: .15 }, t + 1.15).to('#dw' + d, { y: 0, scale: 1, duration: .2 }, t + .8);
        t += 1.05;
      } else {
        tl.to('#chipr', { attr: { fill: '#f3b06a' }, duration: .2 }, t).to('.dw', { x: 4, duration: .06, repeat: 7, yoyo: true, stagger: .02 }, t).call(() => { q('#gap text').textContent = 'Gap: ' + gap; }, null, t)
          .call(say, [lie ? `${gap} is a gap. This time somebody types it into the CV anyway.` : `${gap} has no fact behind it, so it is marked as a gap.`], t).to('#chip', { y: 44, duration: .4 }, t + .6).set('#chip', { opacity: 0 }, t + 1).set('#gap', { opacity: 1 }, t + 1).fromTo('#gap', { scale: 1.15, transformOrigin: '50% 50%' }, { scale: 1, duration: .25, immediateRender: false }, t + 1); t += 1.7;
      }
    });
    // print, stamp, and if there is a lie, do it again without it
    const go = (bad) => {
      const id = bad ? 'cvx' : 'cv';
      look(660, t); tl.call(say, [bad || !lie ? 'A Python script writes the CV from those facts.' : 'The CV is written again, without the false claim.'], t).call(() => { q('#cvs').insertAdjacentHTML('beforeend', page(ad, bad, id)); gsap.set('#' + id, { x: 776, y: 194 }); Snd('printer', box); }, null, t)
        .to('#gear', { rotation: '+=360', svgOrigin: '830 249', duration: 1.5, ease: 'none' }, t).to('#gear2', { rotation: '-=360', svgOrigin: '870 249', duration: 1.5, ease: 'none' }, t); t += 1;
      const mv = { x: 776, y: 194, r: 0, s: 1 }, put = () => gsap.set('#' + id, { x: mv.x, y: mv.y, rotation: mv.r, scale: mv.s, transformOrigin: '50% 50%' });
      tl.to(mv, { x: 972, duration: 1.1, onUpdate: put }, t); roll(196, t, 1.1); look(830, t, 1.1); t += 1.15;
      tl.call(say, [bad ? `“${gap}” is not on file, so the gate stops the whole CV.` : 'Two pages, no private data, every claim on file. The gate lets it through.'], t).to('#arm', { y: 138, duration: .28, ease: 'power3.in' }, t + .3).call(() => { q(`#${id} .stamp`).setAttribute('opacity', 1); }, null, t + .58).to('#arm', { y: 0, duration: .4 }, t + .75); lamp('#lg', bad ? '#ff5a3c' : '#5fe0a0', t + .58); t += 1.5;
      if (bad) { tl.to(mv, { y: 480, r: 28, duration: .8, ease: 'power2.in', onUpdate: put }, t); lamp('#lg', '#08191d', t + .8); t += 1; }
      else {
        look(890, t); tl.to(mv, { x: 1168, y: 178, s: .5, duration: .9, onUpdate: put }, t).call(() => q('#' + id).setAttribute('opacity', 0), null, t + .9); roll(150, t, .9); t += .9;
        tl.fromTo('#ph', { rotation: 0 }, { rotation: 3, transformOrigin: '50% 100%', duration: .06, repeat: 9, yoyo: true }, t).to('#msg', { scale: 1, duration: .45, ease: 'back.out(2)' }, t).call(say, ['A Telegram bot sends the finished CV to my phone.'], t + .1); lamp('#lg', '#08191d', t); t += .7;
      }
    };
    if (lie) go(true); go(false);
    if (calm) tl.progress(1); return tl;
  }
  const keys = [...$('cvads').children], paint = () => { keys.forEach((b, i) => b.setAttribute('aria-pressed', i === pick)); $('cvlie').setAttribute('aria-pressed', lie); };
  keys.forEach((b, i) => (b.onclick = () => { pick = i; paint(); run().play(); }));
  $('cvlie').onclick = () => { lie = !lie; paint(); run().play(); };
  paint(); run(true); if (!calm) say('Pick a job ad and it goes through the machine.');
  // It runs by itself the first time it is seen, and waits while it is off screen.
  if (!calm) { let begun = false; new IntersectionObserver(([e]) => { if (!e.isIntersecting) tl.pause(); else if (begun || e.intersectionRatio > .5) { begun = true; tl.play(); } }, { threshold: [0, .55] }).observe(box); }
}
}
