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
// The drawing in person.js, in different clothes. foot is the drawing's height at the sole: 210 standing, 170 sitting down.
const person = (id, x, y, s, { flip, foot = 210 } = {}) => `<g id="${id}" transform="${T(x, y)} scale(${flip ? -s : s} ${s}) translate(-60 ${-foot})"><g class="man">${MAN}</g></g>`;
// c: sleeve, body, trousers, each with its shaded side, then the sleeve colours again if the sleeves are long.
function dress(id, c, look = '') {
  const n = $(id), keys = ['sl', 'sl2', 'bd', 'bd2', 'tr', 'tr2', 'fa', 'fa2'];
  n.querySelector('.man').style.cssText = keys.map((k, i) => (c[i] ? `--${k}:${c[i]};` : '')).join('') + look;
  const drop = (s) => n.querySelectorAll(s).forEach((m) => m.remove()), add = (part, svg) => [...n.querySelectorAll('.' + part)].pop().insertAdjacentHTML('beforeend', svg);
  // over: on the chest, under the near arm. shirt: a collar in place of the hood.
  const over = (svg) => n.querySelector('.head').insertAdjacentHTML('afterend', svg), INK = 'stroke="#1d1411" stroke-width="2.400" stroke-linejoin="round"';
  const shirt = (c = 'var(--bd)') => { drop('.hoodie'); over(P('M46.500 78 60.800 88 54 97.500 42 86z', c, INK) + P('M77 77.500 60.800 88 69.500 98 82 84z', c, INK)); };
  drop('.bag,.prop');
  return Object.assign(Rig(n), { n, drop, add, over, shirt, look: (f) => face(n, f) });
}
const sit = (r) => { r.turn('legF', 88); r.turn('shinF', -88); r.turn('legB', 82); r.turn('shinB', -78); };
const type = (r, a = 0, b = 0) => { r.turn('armF', 45); r.turn('foreF', 62 + a); r.turn('armB', 42); r.turn('foreB', 64 + b); };
// Hands move only while o.on is above 0.
const typing = (r, o) => () => { const t = gsap.ticker.time * 17; type(r, Math.sin(t) * 5 * o.on, Math.cos(t * 1.13) * 5 * o.on); };
// Walk from x a to x b; feet follow the distance covered.
const walk = (tl, r, a, b, sec, at, s, after) => { const o = { x: a }, dir = b > a ? -1 : 1; tl.to(o, { x: b, duration: sec, ease: 'none', onUpdate() { const p = this.progress(), k = Math.min(1, (1 - p) * 8, p * 8 + .2), ph = Math.abs(o.x - a) / (30 * s); r.legs(Math.sin(ph) * k, Math.cos(ph) * k); r.n.setAttribute('transform', `${T(o.x.toFixed(1), r.y - Math.abs(Math.sin(ph)) * 2)} scale(${dir * s} ${s}) translate(-60 -210)`); after?.(o.x, ph, k, dir); } }, at); };

/* ================= hats ================= */
// Drawn over the 'left' face, which is turned three-quarters, so the brim comes over the face.
const K = 'stroke="#1d1411" stroke-width="2.600" stroke-linejoin="round"', CR='M16.500 29C12 3 32-12.500 60-12.500 89-12.500 104.500 6 101.500 33 92 38 78 38.500 64 36.500 47 34 31 31.500 16.500 29z', BR='M59 35.800C45 33.600 31 31.300 16.500 28 5 28.500-5 32.500-4.500 38-3.500 40.300 5 39.500 14 39 30 38.300 48 40.500 59 35.800z';
const CAP = `<g transform="translate(1.500 -3)"><path d="M22 37C36 38 50 39 62 35.500L63 40.500C52 44.500 34 42.500 22.500 42.500z" fill="#1d1411" opacity=".3"/><path d="${CR}" fill="#3b4046" ${K}/><path d="${CR}" fill="url(#vol)"/><path d="M58-12.500C40-6 31 10 32 31.300M62-12.500C82-4 88 14 85 37.700" fill="none" stroke="#1d1411" stroke-width="1.500" opacity=".5"/><path d="M19 25.800C34 28.800 48 31 64 33.300 78 35 91 34.800 101 30.300" fill="none" stroke="#6b737b" stroke-width="1.200" stroke-dasharray="3 2.400"/><ellipse cx="60" cy="-13" rx="5" ry="2.400" fill="#4a5057" stroke="#1d1411" stroke-width="2"/><path d="${BR}" fill="#23272b" ${K}/><path d="M50 36.600C36 35 22 32.500 10 32.800 4 33.300 1 35-1 36.600" fill="none" stroke="#6b737b" stroke-width="1.300" stroke-linecap="round" opacity=".8"/></g>`;
const NT = 'M19 33C8 27 9 12 17 6 17-5 30-12 39-11 46-19 62-19 69-14 80-17 92-9 94-1 104 5 107 20 102 30 104 35 103 39 100 42 88 40 76 38 62 34.500 46 31 32 31 19 33z', BD='M17.500 33.200C17 30.500 18 29 20 28.500 34 26.500 48 27 63 30.300 77 33.600 90 36 101 37.300 103.500 38.500 103 42.500 100.500 43.200 88 42 76 39.800 62 36.400 47 33 33 33 20 35.700 18.500 35.700 17.800 34.800 17.500 33.200z';
const NET = `<g transform="translate(0 .8) scale(1 .92)"><path d="${NT}" fill="#d6edf4" ${K}/><path d="${NT}" fill="url(#vol)"/><path d="M27 26C25 16 27 8 32 3M39 25.500C38 12 41 2 47-5M52 26.500C53 12 56 2 60-6M66 30C70 17 71 6 70-3M79 33C86 22 87 12 84 4M91 35C97 28 98 20 96 12" fill="none" stroke="#8fc3d4" stroke-width="2" stroke-linecap="round"/><path d="${BD}" fill="#b9dde8" stroke="#1d1411" stroke-width="2" stroke-linejoin="round"/><path d="M25 29.500l.5 4M32 28.800l.3 3.800M39 28.600v3.900M46 29v4M53 30l-.3 4M60 31.300l-.4 4M67 33l-.6 4M92 37.500l-.4 3.900" stroke="#6fa9bc" stroke-width="1.600" stroke-linecap="round"/></g><path d="M82 42C88 20 84-6 64-17" fill="none" stroke="#1d1411" stroke-width="8.500" stroke-linecap="round"/><path d="M82 42C88 20 84-6 64-17" fill="none" stroke="#39464c" stroke-width="4.500" stroke-linecap="round"/><rect x="71.500" y="38" width="19.500" height="25" rx="8.500" fill="#ffd45e" ${K}/><rect x="71.500" y="38" width="19.500" height="25" rx="8.500" fill="url(#vol)"/><path d="M77 45v11" stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity=".7"/>`;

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
    [['down', 0], ['left', 2.9], ['wow', 6.7], ['down', 7.9], ['happy', 9.6], ['left', 11.4]].forEach(([f, at]) => tl.call(me.look, [f], at));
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
    me.add('head', L('M82 42C92 12 76-5 56-4.500', '#1d1411', 8) + L('M82 42C92 12 76-5 56-4.500', '#4d6a74', 4) + L('M80 60C75 73 60 76 46 70', '#1d1411', 3.4) + '<ellipse cx="44" cy="69.500" rx="5.500" ry="4" fill="#1d1411"/><rect x="72.500" y="37" width="17" height="26" rx="8" fill="#d8321f" stroke="#1d1411" stroke-width="2.600"/><rect x="77" y="43" width="8" height="14" rx="4" fill="#ff8a78"/>');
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
    me.shirt(); me.over(L('M49 84l5.500 22M66 92l-7 14', '#d8321f', 2.8) + R(48, 104, 16, 20, '#fff', 2.5, 'stroke="#1d1411" stroke-width="2"') + R(51.5, 108, 9, 8, '#0d6670', 1) + R(51.5, 118.5, 9, 2, '#9fb0ae', 1));
    const COL = ['#ffd45e', '#ff6a4d', '#5fd3e0'], A = [[127, 105], [127, 167], [127, 229]], B = [[500, 116], [500, 198], [500, 280]], g = $('nc-cables');
    g.innerHTML = COL.map((c, i) => L('', c, 5, `id="nc-c${i}" opacity="0"`) + R(-7, -6, 14, 12, c, 2, `id="nc-e${i}" opacity="0"`)).join('');
    const path = (i, bx, by, y) => { const [ax, ay] = A[i], d = Math.sign(bx - ax) || 1; $('nc-c' + i).setAttribute('d', `M${ax} ${ay}C${ax + 44 + i * 6} ${ay} ${ax + 34 + i * 6} ${y} ${ax + 60 + i * 6} ${y}L${Math.max(ax + 62, bx - 44).toFixed(1)} ${y}C${(bx - 18 * d).toFixed(1)} ${y} ${(bx - 30 * d).toFixed(1)} ${by} ${bx.toFixed(1)} ${by.toFixed(1)}`); $('nc-e' + i).setAttribute('transform', T(bx.toFixed(1), by.toFixed(1))); };
    const hold = (on, up = 0) => { me.turn('armF', on ? 52 + up : 0); me.turn('foreF', on ? 30 : 8); };
    const swing = (ph, k) => { me.turn('armB', 24 * Math.sin(ph) * k); me.turn('foreB', 14 * k); };
    const tl = gsap.timeline({ repeat: -1, repeatDelay: .2 }), N = 4.3;
    COL.forEach((c, i) => {
      const at = .2 + i * N, y = 356 + i * 5, hand = (x, d) => [x - d * 45 * 1.12, 368 - 110 * 1.12], up = { y, bx: 0, by: 0 };
      tl.set([`#nc-c${i}`, `#nc-e${i}`], { opacity: 1 }, at);
      walk(tl, me, 196, 424, 1.75, at, 1.12, (x, ph, k, d) => { hold(1); swing(ph, k); const h = hand(x, d); path(i, h[0], h[1], y); });
      tl.to(up, { y: 0, duration: .35, onUpdate() { const p = this.progress(), h = hand(424, -1); hold(1, (132 - B[i][1] + 100) * .16 * p); path(i, h[0] + (B[i][0] - h[0]) * p, h[1] + (B[i][1] - h[1]) * p, y); } }, at + 1.8)
        .to(`#nc-l${i}`, { attr: { fill: '#5fe0a0' }, duration: .05 }, at + 2.2).fromTo(`#nc-l${i}`, { attr: { r: 15 } }, { attr: { r: 8 }, duration: .4, immediateRender: false }, at + 2.2);
      const lift = { y }; tl.to(lift, { y: 42 - i * 1, duration: .8, ease: 'power2.inOut', onUpdate: () => path(i, ...B[i], lift.y) }, at + 2.3);
      walk(tl, me, 424, 196, 1.6, at + 2.5, 1.12, (x, ph, k) => { me.turn('armF', -24 * Math.sin(ph) * k); me.turn('foreF', 14 * k); swing(ph, k); });
    });
    tl.call(me.look, ['smile'], .2 + 3 * N - .4).call(me.look, ['left'], .2 + 3 * N + 1.3); tl.to('#nc-cables>*', { opacity: 0, duration: .5 }, .2 + 3 * N + .9).to(['#nc-l0', '#nc-l1', '#nc-l2'], { attr: { fill: '#f0a63a' }, duration: .3 }, .2 + 3 * N + 1.1);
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
    const cus = dress('pz-cus', ['#a98bc4', '#6d5188', '#977ab3', '#6d5188', '#4a5257', '#353c40'], '--sk:#f0c3a0;--sk2:#cf9b76;--hr:#b9573a');
    cus.n.querySelector('.head').innerHTML = CUSTOMER;
    cus.turn('armF', 40); cus.turn('foreF', 50); cus.turn('armB', 40); cus.turn('foreB', 50);
    const BOX = (id) => `<g id="${id}">${R(0, 86, 56, 29, '#1d1411', 2, 'stroke="#1d1411" stroke-width="4"')}${R(0, 100, 56, 9, '#0b5fa5', 2)}${R(0, 109, 56, 6, '#d8321f', 2)}${R(0, 86, 56, 9, '#0b5fa5', 2)}${R(0, 94, 56, 6, '#d8321f', 2)}<g class="steam">${L('M14 80q-5-7 0-13t0-12M29 80q-5-7 0-13t0-12M44 80q-5-7 0-13t0-12', '#fff', 3)}</g></g>`;
    const me = dress('pz-man', ['#3b4046', '#23272b', '#33383d', '#23272b', '#2b2f34', '#1b1e22', 'var(--sk)', 'var(--sk2)'], '--sh:#3b4046;--sh2:#23272b;--ac:#3b4046;--so:#8d979b'); me.y = 366; me.shirt('#4a5057'); me.drop('.rib');
    me.add('head', CAP);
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
    me.shirt('#34516e'); me.add('head', NET);
    me.over(['#1d1411', 8.5, '#f4f7d0', 5.5].reduce((o, c, i, a) => (i % 2 ? o : o + L('M40.500 108q20.500 6 42 0M46 88l1 20M76 88l1.500 20', c, a[i + 1])), ''));
    const PIT = 84, X0 = 20, TOP = 290, LAB = ['#0d6670', '#d8321f', '#e8a33a'], N = 7, BAD = 3;
    const can = (id, i) => `<g id="${id}">${R(-14, -48, 28, 48, '#dfe7e6', 5)}${R(-11, -51, 22, 5, '#b4c2c1', 2)}${i < 0 ? L('M-8-34l6 9-5 8', '#9aabaa', 2.5) : R(-14, -38, 28, 25, LAB[i % 3]) + P('M-14-13l9-13 6 7 5-9 8 15z', '#fff', 'opacity=".85"')}${R(-14, -48, 7, 48, '#fff', 4, 'opacity=".35"')}</g>`;
    $('cn-cans').innerHTML = Array.from({ length: N }, (_, i) => can('cn-' + i, i === BAD ? -1 : i)).join(''); $('cn-in').innerHTML = [0, 1, 2, 3, 4, 5].map((i) => `<g transform="${T(578 + (i % 3) * 23, i < 3 ? 344 : 352)} scale(.78)" opacity="0">${can('cn-b' + i, i)}</g>`).join('');
    const ease = gsap.parseEase('power2.inOut'), o = { t: 0 }, inBox = [...$('cn-in').children];
    const draw = () => {
      const beat = Math.floor(o.t) % N, f = o.t % 1, mv = ease(Math.min(1, f / .5)), rest = Math.max(0, (f - .5) / .5);
      let bad = 0;
      for (let i = 0; i < N; i++) { // can i sits at slot s and moves one slot each beat
        const s = (i + beat) % N, at = s + mv, n = $('cn-' + i); let x = X0 - PIT + at * PIT, y = TOP, r = 0, op = 1;
        if (i === BAD && s === 4) { bad = rest; const p = Math.min(1, rest * 1.1); y -= 50 * Math.sin(p * Math.PI * .5); x -= 57 * p; r = -14 * p; }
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
      me.turn('armF', bad ? 30 + 67 * lift : 26 + look); me.turn('foreF', bad ? 34 - 24 * lift : 44 - look); me.turn('armB', 24 - look); me.turn('foreB', 46 + look);
      me.n.querySelector('.head').setAttribute('transform', `rotate(${(-7 - lift * 6 + look * .5).toFixed(1)} 60 66)`);
    };
    const tl = gsap.timeline({ repeat: -1 }).to(o, { t: N, duration: N * 1.25, ease: 'none', onUpdate: draw }); draw();
    return [tl, (((4 - BAD + N) % N) + .85) * 1.25];
  },
};

/* put the scenes in, and only run the ones on screen */
const watch = (node, tl, still) => {
  if (calm) { tl.pause().time(still); return; }
  tl.pause(0);
  new IntersectionObserver(([e]) => { tl.paused(!e.isIntersecting); node.classList.toggle('off', !e.isIntersecting); }, { rootMargin: '40px' }).observe(node);
};
document.querySelectorAll('.sc').forEach((n) => soon(() => { const s = SCENES[n.dataset.s]; n.innerHTML = `<svg viewBox="0 0 640 400" role="img" aria-label="${s.label}">${s.svg()}</svg>`; watch(n, ...s.play()); }));

// Words must stay readable, so a narrow screen shows part of a wide scene and the view follows the story.
const follow = (box, X, W, H) => {
  const cam = { c: X }; let vw = W - X, was;
  const view = () => { const v = `${Math.max(X, Math.min(W - vw, cam.c - vw / 2)).toFixed(1)} 0 ${vw} ${H}`; if (v !== was) box.setAttribute('viewBox', was = v); };
  new ResizeObserver(() => { vw = Math.round(Math.min(W - X, box.clientWidth / (box.clientWidth > 700 ? .68 : .77) || W)); view(); }).observe(box.parentNode);
  return [cam, view];
};

/* ================= the CV machine ================= */
// The ads are made up. The facts are real, and so is the rule: a claim with no fact behind it stops the CV.
soon(() => {
  const ADS = [
    { t: 'Network engineer', need: [['VLANs', 0, 'Keralavision'], ['Linux servers', 3, 'RHCSA, 2017'], ['Security', 1, 'Master’s degree'], ['Fluent French']] },
    { t: 'IT support', need: [['Remote support', 0, 'Bobcares'], ['Customer service', 0, 'Domino’s Pizza'], ['Home lab', 2, 'Docker, Pi-hole'], ['Forklift licence']] },
    { t: 'Web developer', need: [['JavaScript', 0, 'Freelance work'], ['TypeScript', 2, 'JobFinder'], ['UX design', 3, 'Google UX, 2024'], ['40 years of CSS']] },
  ], DRAWERS = ['Jobs', 'Degrees', 'Projects', 'Courses'];
  const box = $('cvm'), W = 1320, H = 440, FLOOR = 370, [cam, view] = follow(box, 0, W, H);
  let pick = 0, lie = false, tl;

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
    tl?.kill(); const ad = ADS[pick], gap = ad.need[3][0]; box.innerHTML = draw(ad); cam.c = 0; view();
    const q = (s) => box.querySelector(s), belt = { x: 0 };
    tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, paused: true, onUpdate: view });
    const look = (c, at, d = .9) => tl.to(cam, { c, duration: d }, at), roll = (px, at, d) => tl.to(belt, { x: '-=' + px, duration: d, onUpdate: () => q('#belt2').setAttribute('stroke-dashoffset', belt.x) }, at), lamp = (id, c, at) => tl.set(id, { attr: { fill: c } }, at);
    gsap.set('#ad', { x: first ? 34 : -210, y: 170 }); gsap.set('#msg', { scale: 0, transformOrigin: '50% 100%' }); gsap.set('#ad .hl', { scaleX: 0, transformOrigin: '0 50%' });
    let t = .1;
    tl.call(say, ['The full text of the ad is saved first, so nothing is lost when the ad is taken down.'], t);
    if (!first) { tl.to('#ad', { x: 34, duration: .6 }, t); roll(244, t, .6); t += .7; }
    // reader
    tl.to('#ad', { x: 264, duration: .9 }, t); roll(230, t, .9); look(345, t); t += 1;
    lamp('#lr', '#5fe0a0', t); tl.set('#beam2', { opacity: .9 }, t).fromTo('#beam2', { y: 172 }, { y: 362, duration: 1.3, ease: 'none', immediateRender: false }, t);
    ad.need.forEach((_, i) => tl.to('#hl' + i, { scaleX: 1, duration: .25, ease: 'power2.out' }, t + .35 + i * .25)); t += 1.35; tl.set('#beam2', { opacity: 0 }, t); lamp('#lr', '#08191d', t);
    // evidence
    tl.call(say, ['Each requirement has to find a recorded fact about me.'], t); look(615, t + .1, 1); t += .5;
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
      look(875, t); tl.call(say, [bad || !lie ? 'A Python script writes the CV from those facts.' : 'The CV is written again, without the false claim.'], t).call(() => { q('#cvs').insertAdjacentHTML('beforeend', page(ad, bad, id)); gsap.set('#' + id, { x: 776, y: 194 }); Snd('printer', box); }, null, t)
        .to('#gear', { rotation: '+=360', svgOrigin: '830 249', duration: 1.5, ease: 'none' }, t).to('#gear2', { rotation: '-=360', svgOrigin: '870 249', duration: 1.5, ease: 'none' }, t); t += 1;
      const mv = { x: 776, y: 194, r: 0, s: 1 }, put = () => gsap.set('#' + id, { x: mv.x, y: mv.y, rotation: mv.r, scale: mv.s, transformOrigin: '50% 50%' });
      tl.to(mv, { x: 972, duration: 1.1, onUpdate: put }, t); roll(196, t, 1.1); look(1045, t, 1.1); t += 1.15;
      tl.call(say, [bad ? `“${gap}” is not on file, so the gate stops the whole CV.` : 'Two pages, no private data, every claim on file. The gate lets it through.'], t).to('#arm', { y: 138, duration: .28, ease: 'power3.in' }, t + .3).call(() => { q(`#${id} .stamp`).setAttribute('opacity', 1); }, null, t + .58).to('#arm', { y: 0, duration: .4 }, t + .75); lamp('#lg', bad ? '#ff5a3c' : '#5fe0a0', t + .58); t += 1.5;
      if (bad) { tl.to(mv, { y: 480, r: 28, duration: .8, ease: 'power2.in', onUpdate: put }, t); lamp('#lg', '#08191d', t + .8); t += 1; }
      else {
        look(1160, t); tl.to(mv, { x: 1168, y: 178, s: .5, duration: .9, onUpdate: put }, t).call(() => q('#' + id).setAttribute('opacity', 0), null, t + .9); roll(150, t, .9); t += .9;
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
});

/* ================= the night shift ================= */
// The app reads the ads; my agents only text me. Plays once when it is first seen, then again on the button.
soon(() => {
  const box = $('nt'), X = 110, W = 1320, H = 400, say = (t) => ($('ntsay').textContent = t);
  const [cam, view] = follow(box, X, W, H); let tl;
  const row = (y, a, b) => R(194, y, 160, 28, '#fff', 4) + R(203, y + 7, a, 6, '#0c2529', 3) + R(203, y + 17, b, 5, '#a9bfbb', 2);
  const card = (id) => `<g id="${id}">${R(-60, -25, 120, 50, '#ffe07a', 5)}${TX(0, 6, 'New job', '', 'text-anchor="middle"')}</g>`;
  const plane = (id) => `<g id="${id}" opacity="0">${P('M-22-13 24 0-22 13-13 0z', '#fff')}${P('M-13 0 24 0-22 13z', '#8fd0f2')}</g>`;
  const mark = (n, x, y, s, more = '') => `<g transform="${T(x, y)} scale(${s})" ${more}>${logo(n)}</g>`;

  const eye = (x) => C(x, -157, 7.5, '#8ff0d0', 'class="ey"');
  // An agent: a small robot whose one job is to text me. sign is the badge on its chest.
  const bot = (k, x, c, d, sign) => `<g transform="${T(x, 372)} scale(.86)">${R(-42, 0, 84, 8, '#03141a', 4, 'opacity=".5"')}${[-25, 25].map((x) => C(x, -11, 13, '#061c24') + C(x, -11, 4.5, '#8fb9b8')).join('')}${R(-42, -36, 84, 18, d, 9)}<g id="nt-u${k}">${L('M-34-88l-15 24', d, 11)}${R(-37, -104, 74, 72, c, 14)}${sign}${R(-9, -114, 18, 12, d)}${L('M0-196v-15', '#8fb9b8', 4)}${C(0, -214, 6, '#ffe07a', 'class="tw"')}${R(-55, -166, 12, 28, '#ffe07a', 5)}${R(43, -166, 12, 28, '#ffe07a', 5)}${R(-47, -198, 94, 88, '#dfeae6', 22)}${R(-36, -183, 72, 56, '#0c2529', 14)}${eye(-15)}${eye(15)}${L('M-9-141q9 7 18 0', '#8ff0d0', 3.5)}<g id="nt-r${k}">${L('M34-88l26 12', d, 11)}${L('M60-76l13-9M60-76l14 6', '#ffe07a', 6)}</g></g></g>`;

  const draw = () => R(0, 0, W, H, '#17434f', 0, 'id="nt-w"') + R(0, 338, W, 62, '#0a2730') + R(0, 332, W, 8, '#0f3641')
    // window over the bed
    + `<defs><clipPath id="nt-c"><rect x="925" y="40" width="146" height="132" rx="6"/></clipPath><clipPath id="nt-s"><rect x="186" y="136" width="176" height="100"/></clipPath></defs><g clip-path="url(#nt-c)">${R(925, 40, 146, 132, '#0a1f33', 0, 'id="nt-sky"')}<g id="nt-st">${[[944, 60], [968, 88], [1000, 56], [1052, 104], [1018, 96], [940, 112]].map(([x, y]) => C(x, y, 1.8, '#fff2c2')).join('')}</g><g id="nt-mo">${C(1040, 74, 14, '#fff2c2')}</g><g id="nt-su">${C(984, 196, 22, '#ffd45e')}</g>${P('M918 180v-34q40-32 76-12 38-24 84 4v42z', '#0f4a43', 'id="nt-hl"')}</g>${R(925, 40, 146, 132, 'none', 6, 'stroke="#fff6df" stroke-width="7"')}${L('M998 42v128M927 106h142', '#fff6df', 5)}`
    + P('M930 176h136l110 162H880z', '#ffe9a8', 'id="nt-ry" opacity="0"')
    // clock
    + `<g transform="${T(872, 82)}">${C(0, 0, 30, '#fff6df')}${C(0, 0, 30, 'none', 'stroke="#d8321f" stroke-width="6"')}<g id="nt-h">${L('M0 0v-13', '#0c2529', 5)}</g><g id="nt-m">${L('M0 0v-20', '#0c2529', 3.5)}</g></g>`
    // job ads on a screen
    + R(176, 96, 196, 150, '#061c24', 10) + R(186, 106, 176, 130, '#dfeae6', 3) + `<g clip-path="url(#nt-s)"><g id="nt-ad">${Array.from({ length: 34 }, (_, i) => row(140 + i * 34, 60 + (i * 37) % 70, 50 + (i * 23) % 80)).join('')}</g></g>` + R(186, 106, 176, 30, '#0d6670', 3) + TX(196, 127, 'Job ads', 'w')
    + R(262, 246, 24, 26, '#061c24') + R(150, 270, 250, 12, '#a86b3c', 3) + L('M170 282v66M380 282v66', '#7d4d28', 9)
    // JobFinder on the wall, plugged into that screen
    + R(368, 164, 76, 14, '#061c24') + R(186, 0, 176, 4, '#ffe07a', 2, 'id="nt-scan"') + R(440, 42, 300, 216, '#061c24', 12) + R(450, 52, 280, 196, '#f6f3ec', 5) + P('M455 52h270a5 5 0 0 1 5 5v35H450V57a5 5 0 0 1 5-5z', '#3b6a00') + TX(464, 79, 'JobFinder', 'hd') + TX(716, 79, '', 'w', 'text-anchor="end" id="nt-n"')
    + [[462, 104], [598, 104]].map(([x, y]) => R(x, y, 120, 60, 'none', 6, 'stroke="#a9b59a" stroke-width="2.500" stroke-dasharray="6 6"')).join('') + [[462, 176], [598, 176]].map(([x, y]) => R(x, y, 120, 60, '#fff', 6) + R(x + 12, y + 14, 74, 8, '#0c2529', 4) + R(x + 12, y + 32, 94, 7, '#a9bfbb', 3)).join('')
    // bed
    + R(1230, 176, 16, 174, '#7d4d28', 7) + R(946, 298, 290, 24, '#7d4d28', 6) + L('M960 320v32M1222 320v32', '#7d4d28', 9) + R(950, 270, 282, 32, '#dfeae6', 10) + `<g transform="rotate(-4 1186 258)">${R(1136, 240, 94, 34, '#fff', 15)}</g>`
    + `<g id="nt-me" transform="translate(1085 228) rotate(90) scale(1.200) translate(-60 -118)"><g class="man">${MAN}</g></g>` + P('', '#d8321f', 'id="nt-bl"') + L('', '#ffb3a6', 6, 'id="nt-be"')
    + `<g id="nt-z">${[0, 1, 2].map((i) => TX(1112 - i * 14, 184 - i * 14, 'z', 'z', `style="font-size:${17 + i * 3}px"`)).join('')}</g>`
    // bedside table and phone
    + R(1254, 278, 60, 72, '#8a5a32', 4) + R(1250, 272, 68, 10, '#a86b3c', 3) + C(1284, 306, 4, '#fff6df')
    + `<g id="nt-ph">${R(1265, 200, 38, 72, '#04090b', 7)}${R(1269, 206, 30, 60, '#153c47', 4, 'id="nt-sc"')}<g id="nt-tg" opacity="0" color="#26a5e4">${C(1284, 236, 12, '#fff')}${mark('telegram', 1272, 224, 1, 'fill="currentColor"')}</g></g>`
    + `<g id="nt-b">${R(1130, 130, 182, 48, '#fff', 10)}${P('M1270 176h28l-12 16z', '#fff')}<g color="#26a5e4">${mark('telegram', 1139, 139, 1.25, 'fill="currentColor"')}</g>${TX(1178, 160, '')}</g>`
    + bot(1, 790, '#1f6fc4', '#12427a', `<circle cy="-68" r="20" fill="#fff"/><g color="#12427a">${mark('hermes', -16, -84.500, 1.340, 'fill="currentColor"')}</g>`) + bot(2, 890, '#d8321f', '#8f1c0f', `<g color="#fff">${mark('telegram', -21, -89, 1.750, 'fill="currentColor"')}</g>`)
    + card('nt-a') + card('nt-d') + plane('nt-p1') + plane('nt-p2') + plane('nt-p3');

  function run() {
    tl?.kill(); box.innerHTML = draw(); cam.c = 0; view();
    const q = (s) => box.querySelector(s), me = dress('nt-me', ['#5f7fa8', '#46648a', '#6c8db8', '#4d6d95', '#46648a', '#35506f', '#5f7fa8', '#46648a']);
    me.drop('.shoe'); me.shirt(); // no shoes in bed
    me.look('sleep');
    const bed = { k: 0, a: 0, f: 0, b: 0 }, lie = () => {
      const { k } = bed, th = 90 - 87 * k;
      me.n.setAttribute('transform', `translate(1085 ${228 + 20 * k}) rotate(${th.toFixed(1)}) scale(1.200) translate(-60 -118)`);
      me.turn('legF', 88 * k); me.turn('legB', 88 * k); me.turn('armF', 10 * k - 6 + bed.a); me.turn('armB', 10 * k - 6 + bed.a * .8); me.turn('foreF', bed.f); me.turn('foreB', bed.f * .8);
      const r = 1138 - 14 * k, top = 194 + 36 * k, foot = 201 + 28 * k; q('#nt-bl').setAttribute('d', `M946 304V${foot + 23}q4-22 40-23L${r - 10} ${top}q12 0 12 14V304z`); q('#nt-be').setAttribute('d', `M${r - 8} ${top + 3}q7 2 7 12V300`);
    }; lie();
    gsap.set(['#nt-a', '#nt-d'], { x: 274, y: 190, scale: 0, transformOrigin: '50% 50%' }); gsap.set('#nt-b', { scale: 0, transformOrigin: '85% 100%' }); gsap.set('#nt-h', { rotation: 330, svgOrigin: '0 0' }); gsap.set('#nt-m', { rotation: 0, svgOrigin: '0 0' });
    tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' }, onUpdate: view });
    const look = (c, at, d = 1) => tl.to(cam, { c, duration: d }, at), tell = (t, at) => tl.call(say, [t], at);
    // The app spots a good ad and pulls it into JobFinder by itself.
    const file = (id, slot, n, at) => { tl.to(id, { scale: 1, duration: .35, ease: 'back.out(2)' }, at).to(id, { x: slot, y: 134, duration: .9 }, at + .5).call(() => { q('#nt-n').textContent = n + ' new'; }, null, at + 1.4).fromTo(id, { scale: 1 }, { scale: 1.1, duration: .12, yoyo: true, repeat: 1, immediateRender: false }, at + 1.4); return at + 1.6; };
    // An agent throws a paper plane, and it lands on the phone as a text.
    const fly = (id, k, text, at, d) => {
      const x = k > 1 ? 954 : 854, y = 300; tl.to('#nt-r' + k, { rotation: 38, svgOrigin: '34 -88', duration: .25 }, at - .45).to('#nt-r' + k, { rotation: -58, svgOrigin: '34 -88', duration: .2, ease: 'power3.in' }, at - .2).to('#nt-r' + k, { rotation: 0, svgOrigin: '34 -88', duration: .5 }, at + .15);
      const o = { t: 0 }, bz = (a, b, c, t) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c, sl = (a, b, c, t) => 2 * (1 - t) * (b - a) + 2 * t * (c - b), cx = (x + 1284) / 2, cy = -70;
      tl.set(id, { opacity: 1 }, at).to(o, { t: 1, duration: d, ease: 'power1.inOut', onUpdate() { const t = o.t; q(id).setAttribute('transform', `${T(bz(x, cx, 1284, t).toFixed(1), bz(y, cy, 206, t).toFixed(1))} rotate(${(Math.atan2(sl(y, cy, 206, t), sl(x, cx, 1284, t)) * 57.3).toFixed(1)}) scale(${(1 - .35 * t).toFixed(2)})`); } }, at).set(id, { opacity: 0 }, at + d)
        .call(() => { q('#nt-b text').textContent = text; }, null, at + d).set('#nt-tg', { opacity: 1 }, at + d).set('#nt-sc', { attr: { fill: '#dff1fa' } }, at + d).fromTo('#nt-b', { scale: .6 }, { scale: 1, duration: .4, ease: 'back.out(2.4)', immediateRender: false }, at + d).fromTo('#nt-ph', { rotation: -3 }, { rotation: 3, transformOrigin: '50% 100%', duration: .06, repeat: 7, yoyo: true, immediateRender: false }, at + d).set('#nt-ph', { rotation: 0 }, at + d + .5);
      return at + d;
    };
    tl.to('#nt-ad', { y: -34 * 28, duration: 14, ease: 'none' }, 0).to('#nt-h', { rotation: 570, duration: 13, ease: 'none', svgOrigin: '0 0' }, 0).to('#nt-m', { rotation: 2880, duration: 13, ease: 'none', svgOrigin: '0 0' }, 0)
      .fromTo('#nt-z text', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .7, stagger: .35, repeat: 5, repeatDelay: .8, ease: 'power1.out' }, 0).set('#nt-z', { opacity: 0 }, 11.9)
      .fromTo('#nt-scan', { y: 140 }, { y: 230, duration: .9, yoyo: true, repeat: 14, ease: 'sine.inOut' }, 0)
      .to('#nt-u1', { y: -5, duration: .5, yoyo: true, repeat: 27, ease: 'sine.inOut' }, 0).to('#nt-u2', { y: -5, duration: .58, yoyo: true, repeat: 23, ease: 'sine.inOut' }, .2).to('#nt .ey', { keyframes: { scaleY: [1, .1, 1] }, transformOrigin: '50% 50%', duration: .2, repeat: 6, repeatDelay: 1.7 }, 1);
    tell('It is 11 at night. The app is reading new job ads.', 0); look(215, 0, .1);
    look(540, 1.9, 1); tell('It puts the good ones in JobFinder.', 2.3); let t = file('#nt-a', 522, 1, 1.3);
    tell('My agents text me on Telegram.', t + .3); look(850, t + .2, .8); look(1105, t + 1.3, 1.2); t = fly('#nt-p1', 1, 'New job found', t + 1.2, 1.4);
    look(560, t + .5, .9); const u = file('#nt-d', 658, 2, t + .5); tell('They only text. The app does the rest.', t + 1); look(890, u - .1, .7); look(1105, u + .7, 1.1); t = fly('#nt-p2', 2, '2 new jobs', u + .6, 1.3);
    t = fly('#nt-p3', 1, 'Good morning', t + .7, 1.2) + .1;
    // morning
    tl.to('#nt-sky', { fill: '#f2b38e', duration: .9, ease: 'none' }, t).to('#nt-sky', { fill: '#8fd0d6', duration: 1.1, ease: 'none' }, t + .9).to('#nt-st', { opacity: 0, duration: .6 }, t).to('#nt-mo', { y: 130, duration: 1.4, ease: 'power1.in' }, t - .4).to('#nt-su', { y: -112, duration: 2 }, t).to('#nt-hl', { fill: '#2f7d55', duration: 1.6 }, t).to('#nt-w', { fill: '#2b6b74', duration: 1.8 }, t).to('#nt-ry', { opacity: .2, duration: 1.8 }, t + .2);
    tell('I wake up to a short list, and I decide where to apply.', t + .7);
    tl.to('#nt-b', { scale: 0, duration: .25, ease: 'back.in(2)' }, t + 1).to(bed, { k: 1, duration: .9, ease: 'power2.inOut', onUpdate: lie }, t + 1.1).call(me.look, ['smile'], t + 1.9).to(bed, { a: 150, f: 24, duration: .5, onUpdate: lie }, t + 1.9).call(me.look, ['down'], t + 2.9).to(bed, { a: 38, f: 74, duration: .5, onUpdate: lie }, t + 2.7).to('#nt-ph', { x: -246, y: -36, scale: .72, rotation: -8, transformOrigin: '50% 50%', duration: .6, ease: 'power2.inOut' }, t + 2.8);
    if (calm) tl.progress(1); return tl;
  }
  $('ntgo').hidden = calm; $('ntgo').onclick = () => run().play();
  run(); if (!calm) say('The app and my agents keep going after I go to bed.');
  if (!calm) { let begun = false; new IntersectionObserver(([e]) => { box.classList.toggle('off', !e.isIntersecting); if (!e.isIntersecting) tl.pause(); else if (begun || e.intersectionRatio > .5) { begun = true; tl.play(); } }, { threshold: [0, .55] }).observe(box); }
});

document.querySelectorAll('[data-logo]').forEach((n) => (n.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true">${logo(n.dataset.logo)}</svg>`));
}
