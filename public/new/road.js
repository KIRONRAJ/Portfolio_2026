// Project one: the car arrives, then the visitor follows one key press from the key to the car and the van.
// In the report a message is <command, nonce, counter>. Here they are three words: UNLOCK, a one-time number, a press count.
{
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));

/* ---------- drawn details ---------- */
{
  const roofs = ['#d8321f', '#0b5a63', '#e8a33a', '#7a3b2c', '#355b63'], walls = [0, 1, 2, 3, 4].map((i) => `var(--w${i})`);
  const house = ([x, y, s], i) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${walls[i % 5]}" d="M0 0h46v34H0z"/><path fill="#0003" d="M32 0h14v34H32z"/><path fill="${roofs[(i * 3) % 5]}" d="M-6 2 23-20 52 2z"/><path fill="var(--dusk)" d="M-6 2 23-20 52 2z"/><rect x="6" y="9" width="9" height="11" fill="var(--win)"/><rect x="20" y="9" width="9" height="11" fill="var(--win)"/></g>`;
  const tree = ([x, y, r]) => `<g fill="var(--tree)"><circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x + r * .9}" cy="${y + r * .3}" r="${r * .75}"/><circle cx="${x - r * .8}" cy="${y + r * .35}" r="${r * .7}"/></g>`;
  $('houses').innerHTML = [[60, 620, 24], [470, 560, 20], [700, 640, 26], [330, 640, 22], [930, 640, 24], [560, 700, 28], [130, 720, 30], [820, 716, 30]].map(tree).join('')
    + [[70, 470, .9], [150, 500, 1], [240, 452, .85], [300, 520, 1.05], [380, 470, .9], [610, 560, 1.05], [690, 520, .95], [760, 470, .8], [780, 575, 1.1], [860, 520, .9], [880, 588, 1], [180, 580, 1.1], [480, 420, .75], [560, 410, .7], [520, 590, 1.1], [640, 440, .75], [80, 650, 1.2], [250, 670, 1.2], [640, 672, 1.2], [760, 664, 1.15]].map(house).join('');
  $('houses2').innerHTML = [[1230, 650, 26], [1420, 660, 24], [1560, 540, 20], [1130, 700, 26]].map(tree).join('')
    + [[1180, 585, 1], [1260, 560, .95], [1350, 590, 1.1], [1370, 510, .85], [1450, 545, 1], [1500, 470, .8], [1540, 590, 1.1], [1430, 465, .75], [1300, 672, 1.2], [1490, 680, 1.2], [1080, 660, 1.1]].map((h, i) => house(h, i + 2)).join('');
  let b = '', d = '';
  for (let i = 0; i < 68; i++) { const x = i * 48 + (i * 37) % 23, r = 17 + (i * 13) % 12; b += `<circle cx="${x}" cy="${84 - r * .55}" r="${r}" fill="var(--${i % 3 ? 'hill' : 'hillsh'})"/>`; if (i % 4 === 1) b += [0, 1, 2, 3, 4].map((k) => `<circle cx="${x - 12 + k * 6}" cy="${72 - ((k * 7) % 12)}" r="3.4" fill="var(--red)"/>`).join(''); }
  for (let x = 40; x < 3200; x += 240) d += `<rect x="${x}" y="164" width="120" height="6"/>`;
  $('bush').innerHTML = b; $('dash').innerHTML = d;
}

/* ---------- the scene ---------- */
const road = $('road'), auto = $('auto'), own = $('owner'), man = $('man'), van = $('van');
const u = () => auto.offsetWidth / 520;                       // px per drawing unit
const offR = () => road.clientWidth / 2 + 420 * u(), offL = () => -road.clientWidth / 2 - 420 * u();
const doorX = () => auto.offsetLeft + 205 * u() - (own.offsetLeft + own.offsetWidth / 2);
const done = (t) => (calm ? (t.progress(1), Promise.resolve()) : new Promise((r) => t.eventCallback('onComplete', r)));

// Walking: joint angles come from distance covered, so the feet never skate.
const J = { legF: [59, 118], legB: [61, 118], shinF: [59, 158], shinB: [61, 158], armF: [62, 76], armB: [61, 74], foreF: [62, 103], foreB: [61, 101] };
const turn = (id, a) => $(id).setAttribute('transform', `rotate(${a.toFixed(1)} ${J[id][0]} ${J[id][1]})`);
let face = 1; // 1 faces left, -1 faces right
function pose(ph, amt = 1) {
  const s = Math.sin(ph) * amt, c = Math.cos(ph) * amt;
  turn('legF', 25 * s); turn('legB', -25 * s); turn('shinF', -44 * Math.max(0, c)); turn('shinB', -44 * Math.max(0, -c));
  turn('armF', -24 * s); turn('armB', 24 * s); turn('foreF', 14 * amt); turn('foreB', 14 * amt);
  man.setAttribute('transform', `translate(${face < 0 ? 120 : 0} ${(-2.5 * Math.abs(s) + 2.5 * amt).toFixed(1)}) scale(${face} 1)`);
}
const look = (f) => { face = f; pose(0, 0); };
function walk(to, from = gsap.getProperty(own, 'x')) {
  const dist = Math.abs(to - from); if (dist < 2) return Promise.resolve();
  face = to < from ? 1 : -1;
  return done(gsap.fromTo(own, { x: from }, { x: to, duration: dist / (250 * u()), ease: 'none', onUpdate() { const x = gsap.getProperty(own, 'x'); pose((Math.abs(x - from) / (46 * u())) * Math.PI / 1.4, Math.min(1, (1 - this.progress()) * 6)); } })).then(() => look(face));
}
const aim = (on) => { const o = { a: on ? 0 : 1 }; gsap.to(o, { a: on ? 1 : 0, duration: calm ? 0 : .22, onUpdate() { turn('armF', 62 * o.a); turn('foreF', 34 * o.a); } }); };

const spin = () => { const a = (gsap.getProperty(auto, 'x') / (33 * u())) * 57.3; auto.querySelectorAll('.wheel').forEach((w, i) => w.setAttribute('transform', `rotate(${a.toFixed(0)} ${i ? 408 : 118} 150)`)); };
let carGone = false, ownGone = false;
function driveIn(tl, sec) {
  return tl.set('#beam', { opacity: .28 }, 0).fromTo(auto, { x: offR }, { x: 0, duration: sec, ease: 'power3.out', onUpdate: spin }, 0)
    .to('#shell', { rotation: -1.3, svgOrigin: '262 170', duration: .28, yoyo: true, repeat: 1, ease: 'sine.inOut' }, sec * .62).to('#beam', { opacity: 0, duration: .3 }, sec * .9);
}
const tag = (t) => ($('tag').textContent = t), vtag = (t, c = '') => { $('vtag').textContent = t; $('vtag').className = 'tag ' + c; };
const look2 = (c) => { auto.className = 'car'; void auto.offsetWidth; auto.className = 'car ' + c; };
const locked = () => { look2(''); tag('Locked'); };
const carBack = async () => { if (!carGone) return; carGone = false; locked(); await done(driveIn(gsap.timeline(), 1.5)); };
const carOff = async () => { carGone = true; gsap.set('#beam', { opacity: .28 }); await done(gsap.to(auto, { x: offL, duration: 1.5, ease: 'power2.in', onUpdate: spin })); };
const ownBack = async () => { if (!ownGone) return; ownGone = false; await walk(0); look(-1); };
const ownOff = () => { if (ownGone) return; ownGone = true; walk(offL() + 200 * u()); };

/* ---------- radio in the air ---------- */
const air = $('air'), g = air.getContext('2d'), HUE = ['#ffffff', '#ffe07a', '#8ff0d0'];
let rings = [], drawing = false;
const at = (n, fx, fy) => { const a = air.getBoundingClientRect(), b = n.getBoundingClientRect(); return [b.left - a.left + b.width * fx, b.top - a.top + b.height * fy]; };
const keyAt = () => at(own, .92, .42), vanAt = () => at(van, .68, .08), carAt = () => at(auto, .4, .4);
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function paintAir() {
  const d = Math.min(devicePixelRatio || 1, 2), w = air.clientWidth, h = air.clientHeight, now = performance.now();
  if (air.width !== Math.round(w * d)) { air.width = Math.round(w * d); air.height = Math.round(h * d); }
  g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
  rings = rings.filter((r) => (now - r.t) * r.v < r.max);
  for (const r of rings) {
    const R = (now - r.t) * r.v; if (R < 4) continue;
    g.strokeStyle = r.c; g.globalAlpha = Math.max(0, 1 - R / r.max) ** .7;
    for (const [o, lw] of [[0, 6], [11, 3], [20, 1.5]]) if (R > o) { g.lineWidth = lw; g.beginPath(); g.arc(r.x, r.y, R - o, 0, 6.283); g.stroke(); }
  }
  g.globalAlpha = 1;
  if (rings.length) requestAnimationFrame(paintAir); else { g.clearRect(0, 0, w, h); drawing = false; }
}
const ring = (r) => { if (calm) return; rings.push({ t: performance.now(), ...r }); if (!drawing) { drawing = true; requestAnimationFrame(paintAir); } };

/* ---------- the three words ---------- */
const words = (m) => [['UNLOCK', 0x01], ['no. ' + m.n, m.n], ['press ' + m.c, m.c]];
const pulse = (n) => { let d = 'M0 17'; for (let i = 7; i >= 0; i--) d += `V${n >> i & 1 ? 3 : 17}h10`; return d + 'V17'; };
for (const id of ['s-air', 's-tape']) $(id).lastElementChild.innerHTML = HUE.map((c) => `<li style="--c:${c}"><b></b><svg viewBox="0 0 80 20" preserveAspectRatio="none" aria-hidden="true"><path/></svg></li>`).join('');
const slot = (id, i) => $(id).lastElementChild.children[i];
function land(id, i, m) { const li = slot(id, i), [t, n] = words(m)[i]; li.className = 'on'; li.firstChild.textContent = t; li.querySelector('path').setAttribute('d', pulse(n)); }
const wipe = (id) => HUE.forEach((_, i) => { slot(id, i).className = ''; slot(id, i).firstChild.textContent = ''; });

// One word leaves the sender as a wave and a label, and lands wherever it is heard.
function fly(from, to, speed, i, text) {
  if (calm) return Promise.resolve();
  const p = el('span', { className: 'pkt', textContent: text }); p.style.setProperty('--c', HUE[i]); road.append(p);
  return done(gsap.fromTo(p, { x: from[0], y: from[1], xPercent: -50, yPercent: -50, scale: .5 }, { x: to[0], y: to[1], scale: 1, duration: gap(from, to) / speed / 1000, ease: 'none' })).then(() => p.remove());
}
async function send(from, m, copy) {
  const c = carAt(), v = vanAt(), speed = Math.max(.3, gap(from, c) / 800), all = [];
  wipe('s-air'); if (copy) wipe('s-tape');
  for (let i = 0; i < 3; i++) {
    ring({ x: from[0], y: from[1], v: speed, max: gap(from, copy ? v : c) * 1.2, c: HUE[i] });
    all.push(fly(from, c, speed, i, words(m)[i][0]).then(() => land('s-air', i, m)));
    if (copy) all.push(fly(from, v, speed, i, words(m)[i][0]).then(() => land('s-tape', i, m)));
    await wait(620);
  }
  await Promise.all(all);
}

/* ---------- the story: an ordinary car, then the same car with the check fitted ---------- */
let fitted = false, step = 0, busy = false, count = 41, used = [], tape;
const tell = (h, p) => { $('now').textContent = h; $('why').textContent = p; };
function memory(hit) {
  $('m-t').textContent = fitted ? 'Numbers this car will not take again' : 'This car does not remember what it has heard';
  $('m-n').replaceChildren(...(!fitted ? [] : used.length ? used.map((n) => el('i', { textContent: n, className: n === hit ? 'hit' : '' })) : ['none yet']));
}
const press = async () => {
  let n; do n = 16 + Math.floor(Math.random() * 240); while (used.includes(n)); tape = { n, c: ++count };
  tell('Your key says three words', `Unlock, a one-time number, and a press count. Radio spreads in every direction, so the van hears them too.`);
  aim(true); vtag('Recording', 'hot'); await send(keyAt(), tape, true); aim(false);
  if (fitted) used.push(n); memory(); look2('open flash'); tag('Unlocked'); vtag('Got a copy', 'hot');
  tell(fitted ? 'New number, so the car opens' : 'The car opens, and the van has a copy', fitted ? `It has never heard ${n}, and the press count went up. It opens, then crosses ${n} off for good.` : 'The thief cannot read what was said, and does not need to. The same sounds should work again.');
};
const play = async () => {
  ownOff(); locked(); tell('The van plays its copy', 'You have walked away. The van sends the same three words, exactly as your key said them.');
  await wait(900); vtag('Playing', 'hot'); await send(vanAt(), tape); vtag('Listening');
  if (fitted) {
    memory(tape.n); slot('s-air', 1).className = 'on bad'; look2('no flash'); tag('Refused');
    tell('The same trick fails', `The copy is perfect, but ${tape.n} is already crossed off. The doors stay shut.`);
  } else {
    look2('open flash stolen'); tag('Stolen'); tell('The car is gone', 'It sounded just like your key, and this car never asks whether it has heard those words before.');
    await wait(1200); await carOff();
  }
};
const fit = async () => {
  fitted = true; wipe('s-air'); wipe('s-tape'); memory(); tell('Same car, with my check fitted', 'It now keeps a list of the numbers it has used and the last press count. Press the key again.');
  await Promise.all([carBack(), ownBack()]);
};
const again = async () => { fitted = false; used = []; wipe('s-air'); wipe('s-tape'); memory(); locked(); tell(...START); await Promise.all([carBack(), ownBack()]); };
const START = ['Press the key', 'Watch where the signal goes. The van across the road is listening.'];
const PLAN = [[press, 'Press the key'], [play, 'Play the van’s copy'], [fit, 'Fit my check'], [press, 'Press the key'], [play, 'Play the van’s copy'], [again, 'Start again']];
$('go').onclick = async () => {
  if (busy) return; settle(); busy = true; $('go').setAttribute('aria-busy', true);
  await PLAN[step][0](); step = (step + 1) % PLAN.length;
  busy = false; $('go').removeAttribute('aria-busy'); $('go').textContent = PLAN[step][1];
};

/* ---------- arrival ---------- */
let settled = calm, tl;
memory(); tell(...START); look(-1);
if (calm) $('driver').style.display = 'none';
if (!calm) { gsap.set(auto, { x: offR }); gsap.set(own, { autoAlpha: 0 }); gsap.set('#ant', { scaleY: .12, svgOrigin: '176 46' }); tag('Parking'); }
function settle() { if (settled) return; settled = true; if (tl) tl.progress(1); else { gsap.set(auto, { x: 0 }); gsap.set(own, { autoAlpha: 1, x: 0 }); gsap.set('#ant', { scaleY: 1 }); $('driver').style.display = 'none'; } look(-1); locked(); }
function arrive() {
  if (settled || tl) return;
  const x0 = doorX(); let from;
  tl = gsap.timeline({ onComplete: () => { if (!settled) { settled = true; look(-1); locked(); } } });
  driveIn(tl, 2.6);
  tl.to('#door', { scaleX: .24, skewY: 7, svgOrigin: '147 116', duration: .42, ease: 'power2.out' }, 2.75)
    .set('#driver', { display: 'none' }, 2.8)
    .add(() => look(1), 2.9)
    .fromTo(own, { x: x0, y: () => 20 * u(), scale: .9, transformOrigin: '50% 100%' }, { y: 0, scale: 1, duration: .45, ease: 'power2.out' }, 3)
    .to(own, { autoAlpha: 1, duration: .18 }, 3)
    .to('#door', { scaleX: 1, skewY: 0, duration: .34, ease: 'power2.in' }, 3.6)
    .to(own, { x: 0, duration: Math.abs(x0) / (230 * u()), ease: 'none', onUpdate() { const x = gsap.getProperty(own, 'x'); from ??= x; face = 1; pose((Math.abs(x - from) / (46 * u())) * Math.PI / 1.4, Math.min(1, (1 - this.progress()) * 6)); } }, 3.9)
    .add(() => look(-1)).add(() => aim(true), '+=.15').add(() => { look2('flash'); tag('Locked'); aim(false); }, '+=.35')
    .to('#ant', { scaleY: 1, duration: .6, ease: 'back.out(2)' }, '+=.1');
}
window.Road = { arrive };
addEventListener('resize', () => { if (carGone) gsap.set(auto, { x: offL }); if (ownGone) gsap.set(own, { x: offL() + 200 * u() }); });
}
