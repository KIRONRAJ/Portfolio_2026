// Project one: the car arrives, then the visitor follows one key press from the key to the car and the van.
// In the report a message is <command, nonce, counter>. Here they are three words: UNLOCK, a one-time number, a press count.
{
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- drawn details ---------- */
{
  const roofs = ['#d8321f', '#0b5a63', '#e8a33a', '#7a3b2c', '#355b63'], walls = [0, 1, 2, 3, 4].map((i) => `var(--w${i})`);
  // Depth: higher up the hill means further away, so smaller and hazier. Each house shows a front gable, a side wall and a roof plane.
  const far = (y) => Math.min(1, Math.max(0, (700 - y) / 300));
  const house = ([x, y, s], i) => { const k = far(y), w = walls[i % 5], r = roofs[(i * 3) % 5], sc = (s * (1 - k * .28)).toFixed(3);
    return `<g transform="translate(${x} ${y}) scale(${sc})"><ellipse cx="26" cy="34" rx="30" ry="4" fill="#0000003d"/><path fill="${w}" d="M30 1 48-6V28L30 34z"/><path fill="#00000052" d="M30 1 48-6V28L30 34z"/><path fill="${w}" d="M0 1 15-14 30 1V34H0z"/><rect x="5" y="9" width="8" height="10" fill="var(--win)"/><rect x="17" y="9" width="8" height="10" fill="var(--win)"/><path fill="var(--win)" opacity=".75" d="M36 7 42 5v10l-6 2z"/><path fill="${r}" d="M15-16 34-22 53-5 33 2z"/><path fill="#0000002e" d="M15-16 34-22 53-5 33 2z"/><path fill="${r}" d="M-3 2 15-17 33 2h-4L15-12 1 2z"/><path fill="var(--dusk)" d="M-3 2 15-17 34-22 53-5 33 2z"/><path fill="var(--haze)" opacity="${(k * .55).toFixed(2)}" d="M-3 2 15-17 34-22 53-5 48-4V28L30 34H0V2z"/></g>`; };
  const tree = ([x, y, r]) => { const k = far(y), c = (dx, dy, f) => `<circle cx="${(x + r * dx).toFixed(1)}" cy="${(y + r * dy).toFixed(1)}" r="${(r * f).toFixed(1)}"/>`, blob = c(0, 0, 1) + c(.9, .3, .75) + c(-.8, .35, .7);
    return `<ellipse cx="${x}" cy="${y + r * .95}" rx="${r * 1.5}" ry="${r * .22}" fill="#00000033"/><g fill="var(--tree)">${blob}</g><g fill="var(--hill)" opacity=".35">${c(-.25, -.3, .55)}</g><g fill="var(--haze)" opacity="${(k * .5).toFixed(2)}">${blob}</g>`; };
  const byDepth = (list, off = 0) => list.map((h, i) => [h, i + off]).sort((a, b) => a[0][1] - b[0][1]).map(([h, i]) => house(h, i)).join('');
  $('houses').innerHTML = [[60, 620, 24], [470, 560, 20], [700, 640, 26], [330, 640, 22], [930, 640, 24], [560, 700, 28], [130, 720, 30], [820, 716, 30]].map(tree).join('')
    + byDepth([[70, 470, .9], [150, 500, 1], [240, 452, .85], [300, 520, 1.05], [380, 470, .9], [610, 560, 1.05], [690, 520, .95], [760, 470, .8], [780, 575, 1.1], [860, 520, .9], [880, 588, 1], [180, 580, 1.1], [480, 420, .75], [560, 410, .7], [540, 640, 1.1], [600, 395, .72], [80, 650, 1.2], [250, 670, 1.2], [640, 672, 1.2], [760, 664, 1.15]]);
  $('houses2').innerHTML = [[1230, 650, 26], [1420, 660, 24], [1560, 540, 20], [1130, 700, 26]].map(tree).join('')
    + byDepth([[1180, 585, 1], [1260, 560, .95], [1350, 590, 1.1], [1370, 510, .85], [1450, 545, 1], [1500, 470, .8], [1540, 590, 1.1], [1430, 465, .75], [1300, 672, 1.2], [1490, 680, 1.2], [1080, 660, 1.1]], 2);
  // Far hill: the same houses, tiny. Haze is already full at that distance.
  $('houses0').innerHTML = [[90, 470, 11], [250, 440, 10], [600, 410, 11], [860, 440, 12], [1330, 480, 11], [1480, 430, 10]].map(tree).join('') + byDepth([[60, 420, .5], [130, 440, .5], [200, 405, .48], [300, 400, .46], [360, 425, .5], [520, 392, .46], [590, 372, .44], [660, 360, .44], [720, 352, .42], [800, 350, .42], [850, 385, .46], [900, 420, .5], [1380, 440, .46], [1450, 400, .44], [1520, 372, .42]], 1);

  // Closest to the eye: harakeke bottom left, fern bottom right, a pōhutukawa branch above. Drawn dark, they move the most.
  const R = Math.PI / 180, F = (n) => n.toFixed(1), P = (x, y, a, l) => [x + Math.sin(a * R) * l, y - Math.cos(a * R) * l];
  const leaf = (x, y, a, l, w, bend = 0) => { const m = P(x, y, a, l * .6), t = P(x, y, a + bend, l), n = P(0, 0, a + 90, w / 2); return `M${F(x - n[0] * .5)} ${F(y - n[1] * .5)}Q${F(m[0] - n[0])} ${F(m[1] - n[1])} ${F(t[0])} ${F(t[1])}Q${F(m[0] + n[0])} ${F(m[1] + n[1])} ${F(x + n[0] * .5)} ${F(y + n[1] * .5)}z`; };
  const frond = (x, y, a, l, bend) => { let out = ''; const n = 17; for (let i = 0; i < n; i++) { const t = i / n, w = l * .23 * Math.sin(Math.PI * Math.min(1, .18 + t * .82)) + 5, c = a + bend * t; out += leaf(x, y, c - 58, w, w * .24 + 2, 14) + leaf(x, y, c + 58, w, w * .24 + 2, -14) + leaf(x, y, c, l / n * 1.5, 6); [x, y] = P(x, y, c, l / n); } return out; };
  const paint = (c, d) => `<path fill="var(--${c})" d="${d}"/>`;
  const flax = (x, y, n, l) => { let a = '', c = ''; for (let i = 0; i < n; i++) { const t = i / (n - 1) * 2 - 1, d = leaf(x + t * 46, y, t * 62, l * (.72 + ((i * 7) % 5) * .08), 24, t * 26 + ((i * 3) % 5 - 2) * 3); if (i % 2) a += d; else c += d; } return paint('near2', a) + paint('near', c); };
  const stalk = (x, y, a, l) => { const t = P(x, y, a, l); let o = `<path d="M${x} ${y}L${F(t[0])} ${F(t[1])}" stroke="var(--near)" stroke-width="7" stroke-linecap="round"/>`; for (let i = 0; i < 7; i++) { const q = P(x, y, a, l * (.62 + i * .06)); o += `<path fill="var(--red)" d="${leaf(q[0], q[1], a + (i % 2 ? 48 : -48), 30 - i * 2, 13, i % 2 ? -20 : 20)}"/>`; } return o; };
  $('n-left').innerHTML = stalk(150, 420, -7, 400) + stalk(196, 420, 13, 350) + flax(150, 440, 17, 350);
  $('n-right').innerHTML = paint('near2', frond(420, 440, -8, 420, -58) + frond(430, 440, -58, 330, -30)) + paint('near', frond(420, 450, -30, 440, -52) + frond(430, 450, 10, 330, -30));
  const limb = [[620, 0], [560, 14], [500, 26], [440, 40], [390, 54], [330, 76], [280, 96], [220, 118], [170, 140], [120, 166], [92, 184], [440, 84], [462, 124], [330, 124], [352, 170], [216, 168], [240, 214], [560, 60]];
  const bloom = (x, y, r) => { let d = '', q = ''; for (let i = 0; i < 34; i++) { const a = i * 10.6, e = P(x, y, a, r * (.78 + (i * 5 % 4) * .08)); d += `M${x} ${y}L${F(e[0])} ${F(e[1])}`; if (i % 3 === 0) q += `<circle cx="${F(e[0])}" cy="${F(e[1])}" r="2.200"/>`; } return `<path d="${d}" stroke="var(--red)" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${r * .3}" fill="var(--redsh)"/><g fill="var(--lemon)">${q}</g>`; };
  $('n-top').innerHTML = `<path d="M660-20C520 16 420 40 330 76S150 150 90 186M450 40q0 50 16 90M340 74q-12 50 16 100M226 116q-14 50 18 100M570 12q-10 24-10 50" stroke="var(--near)" stroke-width="11" fill="none" stroke-linecap="round"/>`
    + paint('near2', limb.map(([x, y], i) => leaf(x, y, 200 + (i * 47) % 90, 58, 26) + leaf(x, y, 20 - (i * 31) % 80, 50, 24)).join('')) + paint('near', limb.map(([x, y], i) => leaf(x, y, 240 + (i * 29) % 50, 60, 26) + leaf(x, y, 150 + (i * 17) % 40, 56, 26)).join(''))
    + [[410, 70, 34], [262, 128, 38], [118, 196, 32], [468, 142, 30], [356, 186, 32], [244, 224, 28], [560, 66, 34]].map((b) => bloom(...b)).join('');
  let b = '', d = '';
  for (let i = 0; i < 68; i++) { const x = i * 48 + 24 + (i * 19) % 17, r = 11 + (i * 7) % 8; b += `<circle cx="${x}" cy="${66 - r * .5}" r="${r}" fill="var(--hillsh)" opacity=".7"/>`; }
  for (let i = 0; i < 68; i++) { const x = i * 48 + (i * 37) % 23, r = 17 + (i * 13) % 12; b += `<circle cx="${x}" cy="${84 - r * .55}" r="${r}" fill="var(--${i % 3 ? 'hill' : 'hillsh'})"/>`; if (i % 4 === 1) b += [0, 1, 2, 3, 4].map((k) => `<circle cx="${x - 12 + k * 6}" cy="${72 - ((k * 7) % 12)}" r="3.4" fill="var(--red)"/>`).join(''); }
  for (let x = 2200; x < 3200; x += 240) d += `<rect x="${x}" y="164" width="120" height="6"/>`;
  $('bush').innerHTML = b; $('dash').innerHTML = d;
}

/* ---------- the scene ---------- */
const road = $('road'), auto = $('auto'), van = $('van'), trip = $('home');
const u = () => auto.offsetWidth / 520;                       // px per drawing unit
const offR = (n = auto) => road.clientWidth - n.offsetLeft + 60 * u();  // out of sight, down the road to the right
const X = (n) => gsap.getProperty(n, 'x'), mid = (n) => n.offsetLeft + n.offsetWidth / 2;
const done = (t) => (calm ? (t.progress(1), Promise.resolve()) : new Promise((r) => t.eventCallback('onComplete', r)));
const wait = (s) => done(gsap.delayedCall(s, () => {}));     // on the same clock, so "Skip ahead" speeds it up too

/* The thief is the same figure as you, with a hood and a transmitter. */
$('owner').querySelector('.man').innerHTML = MAN;
$('thief').innerHTML = $('owner').innerHTML.replace('id="otag">You', 'id="ttag">Thief');
{
  const t = $('thief');
  t.querySelector('.man').style.cssText = '--sk:#20282c;--sk2:#20282c;--sl:#60737c;--sl2:#3b4a51;--bd:#52656e;--bd2:#41525a;--tr:#38464d;--tr2:#29343a;--sh:#8f9b9d;--sh2:#6f7c7f;--ac:#5d6b70;--co:#2c383e';
  t.querySelector('.head').innerHTML = THIEF;
  t.querySelector('.prop').innerHTML = '<rect x="50" y="130" width="24" height="34" rx="4" fill="#26343a" stroke="#1d1411" stroke-width="2.400"/><rect x="54" y="135" width="16" height="10" rx="1.500" fill="var(--glow)"/><g fill="var(--lemon)"><circle cx="57" cy="153" r="2.200"/><circle cx="67" cy="153" r="2.200"/></g><path d="M62 164v34M54 176h16M56 186h12" stroke="#dfe7e5" stroke-width="3" stroke-linecap="round"/>';
  // Heads for the driver's seat.
  const seatHead = (n, c, look) => `<g class="${c}" style="${look}" transform="translate(192.500 52) scale(.36)"><path d="M26 92c0-12 12-17 36-17s36 5 36 17z" fill="var(--bd)" stroke="#1d1411" stroke-width="4"/>${n.querySelector('.head').innerHTML}</g>`;
  $('driver').innerHTML = seatHead($('owner'), 'man', '') + seatHead(t, 'hood', '--sl:#60737c;--bd:#52656e');
}

$('owner').querySelector('.face').insertAdjacentHTML('beforeend', TEARS);

// Walking: joint angles come from distance covered, so the feet never skate.
function figure(id) {
  const n = $(id), man = n.querySelector('.man'), { turn, legs } = Rig(n);
  let face = 1; // 1 faces left, -1 faces right
  const pose = (ph, amt = 1) => {
    const s = Math.sin(ph) * amt, c = Math.cos(ph) * amt;
    legs(s, c);
    turn('armF', -24 * s); turn('armB', 24 * s); turn('foreF', 14 * amt); turn('foreB', 14 * amt);
    man.setAttribute('transform', `translate(${face < 0 ? 120 : 0} ${(-2.5 * Math.abs(s) + 2.5 * amt).toFixed(1)}) scale(${face} 1)`);
  };
  const label = n.querySelector('.tag'), size = () => gsap.set(label, { xPercent: -50, x: 0, scale: 1 / at('scale'), transformOrigin: '50% 100%' }); // the name tag stays readable at any distance
  const look = (f) => { face = f; pose(0, 0); };
  const at = (k) => +gsap.getProperty(n, k);
  // to = { x, y, scale }; people further up the road are smaller
  const walk = (to, speed = 250) => {
    const a = { x: at('x'), y: at('y'), scale: at('scale') }, b = { ...a, ...to }, dist = Math.hypot(b.x - a.x, b.y - a.y); if (dist < 2) return Promise.resolve();
    if (Math.abs(b.x - a.x) > 1) face = b.x < a.x ? 1 : -1;
    let foot = 0; // steps taken. A foot lands each time the legs are furthest apart
    return done(gsap.fromTo(n, a, { ...b, duration: dist / (speed * u()), ease: 'none', onUpdate() {
      const p = this.progress(), steps = p * dist / (46 * u()) / 1.4, k = Math.floor(steps + .5); size(); pose(steps * Math.PI, Math.min(1, (1 - p) * 6));
      if (k > foot) { foot = k; calm || gsap.globalTimeline.timeScale() > 1 || Snd('step', road, k % 2, at('scale')); }
    } })).then(() => look(face));
  };
  const aim = (on) => { const o = { a: on ? 0 : 1 }; return done(gsap.to(o, { a: on ? 1 : 0, duration: .24, onUpdate() { turn('armF', 62 * o.a); turn('foreF', 34 * o.a); } })); };
  // Down on the knees, one arm out after the car, in tears. The sobbing itself is in style.css.
  const cry = (on, sec = on ? .5 : .01) => {
    n.classList.toggle('cry', on); window.face(n, on ? 'sleep' : 'left'); const o = { a: on ? 0 : 1 };
    return done(gsap.to(o, { a: on ? 1 : 0, duration: sec, ease: 'power2.in', onUpdate() { const { a } = o; turn('legF', 3 + 9 * a); turn('legB', -4 + 6 * a); turn('shinF', -118 * a); turn('shinB', -112 * a); turn('armF', 66 * a); turn('foreF', 16 * a); turn('armB', 20 * a); turn('foreB', 24 * a); man.setAttribute('transform', `translate(${face < 0 ? 120 : 0} ${(42 * a).toFixed(1)}) scale(${face} 1)`); } }));
  };
  const show = (on) => gsap.set(n, { autoAlpha: on ? 1 : 0 });
  gsap.set(n, { transformOrigin: '50% 100%', autoAlpha: 0 });
  return { n, look, walk, aim, cry, show, set: (v) => { gsap.set(n, v); size(); }, hand: () => { const b = n.getBoundingClientRect(), r = road.getBoundingClientRect(); return [b.left - r.left + b.width * (face < 0 ? .92 : .08), b.top - r.top + b.height * .42]; } };
}
const you = figure('owner'), thief = figure('thief');
const doorX = (p) => auto.offsetLeft + 205 * u() - mid(p.n);

/* ---------- car and van ---------- */
const spin = () => { const a = (X(auto) / (33 * u())) * 57.3; auto.querySelectorAll('.wheel').forEach((w, i) => w.setAttribute('transform', `rotate(${a.toFixed(0)} ${i ? 408 : 118} 150)`)); };
const tag = (t) => ($('tag').textContent = t), vtag = (t, c = '') => { $('vtag').textContent = t; $('vtag').className = 'tag ' + c; };
const look2 = (c) => { auto.className = 'car'; void auto.offsetWidth; auto.className = 'car ' + c; if (c.startsWith('open')) Snd('unlock', road); else if (c === 'flash') Snd('lock', road); };
const seat = (who) => { $('driver').style.display = who ? '' : 'none'; $('driver').setAttribute('class', who || ''); };
const CRANK = .6; // seconds of starter motor before the car moves
const motor = (sec, leaving) => calm || gsap.globalTimeline.timeScale() > 1 || Snd('engine', road, sec, leaving ? CRANK : 0); // no engine while skipping ahead
const away = new Set(); // vehicles parked out of sight
const driveIn = (sec, who = 'you') => {
  away.delete(auto); seat(who); look2(''); tag('Parking'); gsap.set('#beam', { opacity: .28 }); motor(sec);
  return done(gsap.timeline().fromTo(auto, { x: () => offR() }, { x: 0, duration: sec, ease: 'power3.out', onUpdate: spin }, 0)
    .to('#shell', { rotation: -1.3, svgOrigin: '262 170', duration: .28, yoyo: true, repeat: 1, ease: 'sine.inOut' }, sec * .62).to('#beam', { opacity: 0, duration: .3 }, sec * .9));
};
// The driveway opens onto the road on the right, so the car reverses out.
const driveOff = async (sec = 2) => { look2('rev'); gsap.set('#beam', { opacity: .28 }); motor(sec, true); await wait(CRANK); await done(gsap.to(auto, { x: () => offR(), duration: sec, ease: 'power2.in', onUpdate: spin })); gsap.set('#beam', { opacity: 0 }); away.add(auto); };
const turn = (f) => done(gsap.to('#van>svg', { scaleX: f, duration: .4, ease: 'power2.inOut' }));
const vanOff = async () => { vtag('Leaving'); await turn(-1); await done(gsap.to(van, { x: () => offR(van), duration: 1.5, ease: 'power2.in' })); away.add(van); };
const vanBack = async () => { if (!away.has(van)) return; away.delete(van); gsap.set('#van>svg', { scaleX: 1 }); await done(gsap.fromTo(van, { x: () => offR(van) }, { x: 0, duration: 1.9, ease: 'power2.out' })); };
const door = (open) => gsap.to('#door', open ? { scaleX: .24, skewY: 7, svgOrigin: '147 116', duration: .4, ease: 'power2.out' } : { scaleX: 1, skewY: 0, svgOrigin: '147 116', duration: .32, ease: 'power2.in' });
async function getOut(p) {
  await done(door(true)); seat(''); p.look(1); p.set({ x: doorX(p), y: 0, scale: 1 });
  await done(gsap.fromTo(p.n, { y: 18 * u(), scale: .92, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: .4, ease: 'power2.out' })); await done(door(false));
}
async function getIn(p, who) {
  await p.walk({ x: doorX(p), y: 0 }); p.look(-1); await done(door(true));
  await done(gsap.to(p.n, { y: 14 * u(), scale: .92, autoAlpha: 0, duration: .32 })); seat(who); await done(door(false));
}
const slide = (open) => done(gsap.to('#vdoor', { x: open ? 62 : 0, duration: .55, ease: 'power2.inOut' }));
// Your house: the front door is further away than the gate, so you are smaller there.
const home = $('house'), spot = (x, up, scale) => ({ x: home.offsetLeft + x * u() - mid(you.n), y: -up * u(), scale }), DOOR = () => spot(251, 148, .53), GATE = () => spot(256, 98, .68);
const swing = (id, open) => done(gsap.to(id, { scaleX: open ? .16 : 1, svgOrigin: id === '#gate' ? '234 240' : '235 150', duration: .35, ease: 'power2.inOut' }));
const lights = (on) => home.classList.toggle('lit', on);
const leaveHouse = async (hurry = 1) => { await swing('#hdoor', true); you.set(DOOR()); you.show(true); swing('#gate', true); await you.walk(GATE(), 190 * hurry); swing('#hdoor', false); await you.walk({ x: 0, y: 0, scale: 1 }, 260 * hurry); swing('#gate', false); };
const enterHouse = async () => { swing('#gate', true); await you.walk(GATE(), 260); swing('#hdoor', true); await you.walk(DOOR(), 190); swing('#gate', false); you.show(false); await swing('#hdoor', false); lights(true); };
const atVan = () => ({ x: van.offsetLeft + X(van) + 139 * u() - mid(thief.n), y: -118 * u(), scale: .62 }); // the van's side door, across the road

/* ---------- radio in the air ---------- */
const air = $('air'), g = air.getContext('2d'), HUE = ['#ffffff', '#ffe07a', '#8ff0d0'];
let rings = [], drawing = false;
const at = (n, fx, fy) => { const a = air.getBoundingClientRect(), b = n.getBoundingClientRect(); return [b.left - a.left + b.width * fx, b.top - a.top + b.height * fy]; };
const vanAt = () => at(van, .68, .08), carAt = () => at(auto, .4, .4);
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
const words = (m) => [[m.w, m.w === 'LOCK' ? 0x02 : 0x01], ['no. ' + m.n, m.n], ['press ' + m.c, m.c]];
const pulse = (n) => { let d = 'M0 17'; for (let i = 7; i >= 0; i--) d += `V${n >> i & 1 ? 3 : 17}h10`; return d + 'V17'; };
for (const id of ['o-air', 'o-un', 'o-lock']) $(id).innerHTML = HUE.map((c) => `<li style="--c:${c}"><b></b><svg viewBox="0 0 80 20" preserveAspectRatio="none" aria-hidden="true"><path/></svg></li>`).join('');
const slot = (id, i) => $(id).children[i];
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
  wipe('o-air'); if (copy) wipe(copy);
  for (let i = 0; i < 3; i++) {
    ring({ x: from[0], y: from[1], v: speed, max: gap(from, copy ? v : c) * 1.2, c: HUE[i] });
    all.push(fly(from, c, speed, i, words(m)[i][0]).then(() => land('o-air', i, m)));
    if (copy) all.push(fly(from, v, speed, i, words(m)[i][0]).then(() => land(copy, i, m)));
    await wait(.62);
  }
  await Promise.all(all);
}

/* ---------- the story ---------- */
// Morning: you leave and unlock the car. Evening: you come home and lock it. The van records both. Then the thief plays back the unlock.
let fitted = false, step = 0, busy = false, count = 41, used = [], tape;
const tell = (h, p) => { $('now').textContent = h; $('why').textContent = p; };
const night = (on) => trip.classList.toggle('night', on);
const bag = (on) => $('owner').classList.toggle('shop', on);
const press = (w) => { let n; do n = 16 + Math.floor(Math.random() * 240); while (used.includes(n)); return { w, n, c: ++count }; };
function memory(hit) {
  $('m-t').textContent = fitted ? 'Numbers this car will not take again' : 'This car does not remember what it has heard';
  $('m-n').replaceChildren(...(!fitted ? [] : used.length ? used.map((n) => el('i', { textContent: n, className: n === hit ? 'hit' : '' })) : ['none yet']));
}
const heard = (m) => { if (fitted) used.push(m.n); memory(); };
const START = ['A van stops across the road', 'Your car is locked in the driveway. The person in the van is waiting for you to use your key.'];
const arrive = async () => { tell(...START); vtag('Waiting'); await vanBack(); await done(gsap.to('#ant', { scaleY: 1, duration: .6, ease: 'back.out(2)' })); vtag('Listening'); };

const leave = async () => {
  bag(false); lights(false); tell('You come out and press unlock', 'Your key says three words: unlock, a one-time number, and a press count. Radio spreads in every direction, so the van hears them too.');
  await leaveHouse(); you.look(-1); tape = press('UNLOCK'); await you.aim(true); vtag('Recording', 'hot'); await send(you.hand(), tape, 'o-un'); await you.aim(false);
  heard(tape); look2('open flash'); tag('Unlocked'); vtag('Got the unlock', 'hot');
  if (fitted) tell(`${tape.n} is new, so the car opens`, `The press count went up too. The car opens, then crosses ${tape.n} off for good.`);
  else tell('You drive to the shops. The van keeps a copy', 'The thief cannot read what was said, and does not need to. The same sounds should work again.');
  await wait(.4); await getIn(you, 'you'); tag('Driving off'); await driveOff();
};
const comeHome = async () => {
  night(true); vtag('Listening'); if (!fitted) tell('You come home and lock the car', 'The van is still there, and it records the lock as well.');
  await wait(.5); bag(true); await driveIn(2); tag('Parked'); await getOut(you); await you.walk({ x: 0, y: 0 }); you.look(-1);
  const m = press('LOCK'); await you.aim(true); vtag('Recording', 'hot'); await send(you.hand(), m, 'o-lock'); heard(m); look2('flash'); tag('Locked'); vtag('Got both', 'hot'); await you.aim(false);
  await enterHouse(); vtag('Got both');
  if (fitted) tell('Home again, car locked', 'The van has fresh copies of both signals. The car has crossed off both numbers.');
  else tell('You are inside, and the car is locked', 'The van now has both signals. A lock is no use to a thief. This morning’s unlock is.');
};
const day = async () => { await leave(); await wait(.8); await comeHome(); };

// The thief crosses the road and plays the unlock. What the car does next depends on whether the check is fitted.
const crossing = async () => {
  tell('The thief gets out with a transmitter', 'It is loaded with the unlock the van recorded this morning.');
  $('vman').style.display = 'none'; await slide(true); thief.set(atVan()); thief.look(-1); thief.show(true); await wait(.35); vtag('Waiting');
  await thief.walk({ x: 0, y: 0, scale: 1 }, 210); thief.look(1); await wait(.2); await thief.aim(true);
  $('ttag').className = 'tag hot'; await send(thief.hand(), tape); $('ttag').className = 'tag';
};
const steal = async () => {
  await crossing(); look2('open flash stolen'); tag('Unlocked');
  tell('It opens for a stranger', 'That sounded just like your key, and this car never asks whether it has heard those words before.');
  await thief.aim(false); await wait(.5); await getIn(thief, 'thief'); slide(false); tag('Stolen'); await wait(.3);
  await Promise.all([driveOff(1.7), wait(.9).then(vanOff), runOut()]); await you.cry(true);
};
// You hear it go, run out, and there is only the empty driveway.
const runOut = async () => {
  await wait(.5); bag(false); window.face($('owner'), 'wow'); await leaveHouse(1.35); you.look(-1);
  tell('You run out, but the car is gone', 'No alarm went off. As far as the car knows, that was your key.'); await wait(.5);
};
const refused = async () => {
  await crossing(); memory(tape.n); slot('o-air', 1).className = 'on bad'; look2('no flash'); tag('Refused');
  tell('The same trick fails', `The copy is perfect, but ${tape.n} is already crossed off. The doors stay shut.`);
  await wait(1.1); await thief.aim(false); await thief.cry(true); await wait(2.8); await thief.cry(false, .4); thief.n.classList.add('weep');
  thief.look(-1); await wait(.35); await thief.walk(atVan(), 260); thief.show(false); thief.n.classList.remove('weep'); $('vman').style.display = ''; await slide(false);
  look2(''); tag('Locked'); await vanOff();
};
// Back to the first morning: car locked in the driveway, you indoors, van across the road.
async function morning() {
  ['o-air', 'o-un', 'o-lock'].forEach(wipe); memory(); night(false); lights(false); you.show(false); you.cry(false); thief.show(false); $('vman').style.display = ''; seat('');
  await Promise.all([vanBack(), away.has(auto) ? driveIn(1.6, '') : 0]); look2(''); tag('Locked'); vtag('Listening');
}
const fit = async () => { fitted = true; used = []; tell('The same day again, with the hybrid check added', 'Hybrid means two checks at once. The car keeps a list of the numbers it has used, and it remembers the last press count.'); await morning(); look2('flash'); tag('Hybrid check on'); };
const again = async () => { fitted = false; used = []; tell(...START); await morning(); };
const PLAN = [[day, 'Go shopping'], [steal, 'Send in the thief'], [fit, 'Add the hybrid check'], [day, 'Live the day again'], [refused, 'Send in the thief'], [again, 'Start again']];

// One click plays one scene: the first is the whole trip, out to the shops, home, locked and indoors. A click while it plays runs it at four times the speed.
let arrived = false;
const go = $('go');
async function play(scene) {
  busy = true; go.textContent = 'Skip ahead'; go.classList.add('busy');
  try { await scene(); } finally { gsap.globalTimeline.timeScale(1); busy = false; go.classList.remove('busy'); go.textContent = PLAN[step][1]; }
}
const start = () => { if (!arrived) { arrived = true; play(arrive); } };
go.onclick = () => {
  if (busy) { Snd('hush', road); return gsap.globalTimeline.timeScale(4); }
  if (!arrived) return start();
  const [scene] = PLAN[step]; step = (step + 1) % PLAN.length; play(scene);
};
gsap.set(van, { x: () => offR(van) }); gsap.set('#ant', { scaleY: .12, svgOrigin: '176 46' });
away.add(van); seat(''); memory(); tell(...START); go.textContent = 'Skip ahead';
if (calm) start();
window.Road = { arrive: start };
addEventListener('resize', () => away.forEach((n) => gsap.set(n, { x: offR(n) })));
}
