// Smooth scrolling, parallax, scroll effects and the loading screen. With reduced motion on, the page is complete without any of it.
{
const $ = (id) => document.getElementById(id);
gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' }); // the loading screen does the refresh after load
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- smooth scrolling ---------- */
// "both" makes a sideways wheel (or a sideways swipe on a trackpad) scroll the page like the normal wheel does.
const lenis = window.lenis = new Lenis({ lerp: calm ? 1 : .075, gestureOrientation: 'both', allowNestedScroll: true, anchors: { lerp: calm ? 1 : .055 } });
lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);

/* ---------- skylines between sections ---------- */
const box = (x, w, h) => `M${x} 220V${160 - h}h${w}V220z`;
const city = [[0, 60, 40], [66, 44, 84], [116, 70, 58], [192, 38, 112], [236, 64, 70], [306, 52, 96], [470, 46, 78], [522, 74, 52], [602, 40, 120], [648, 66, 82], [720, 54, 60], [1010, 60, 92], [1076, 42, 128], [1124, 76, 66], [1206, 48, 104], [1260, 68, 74], [1334, 40, 118], [1380, 70, 56], [1456, 52, 90], [1514, 86, 48]];
const lit = city.map(([x, w, h], i) => [0, 1, 2, 3].map((k) => (i * 7 + k * 5) % 3 && 172 - h + (k >> 1) * 20 < 148 ? `<rect x="${x + 9 + (k % 2) * (w / 2 - 4)}" y="${172 - h + (k >> 1) * 20}" width="7" height="9"/>` : '').join('')).join('');
const beehive = 'M800 220v-54h14l8-22h12l8-20h12l8-16h36l8 16h12l8 20h12l8 22h14v54z';
const wave = (y, a) => { let d = `M-200 ${y}`; for (let x = -200; x < 1800; x += 200) d += `q50 ${-a} 100 0t100 0`; return d + 'V220H-200z'; };
const tree = (x, s) => `M${x} 160l${-15 * s} 0 ${10 * s} ${-24 * s} ${-7 * s} 0 ${12 * s} ${-28 * s} ${12 * s} ${28 * s} ${-7 * s} 0 ${10 * s} ${24 * s}z`;
const hillA = 'M0 220V96C160 30 300 70 460 92S760 20 940 64s300 66 420 26 180-40 240-30v160z', hillB = 'M0 220V130c200-50 360-16 560-6s340-54 560-30 330 40 480 14v112z';
const RIDGE = {
  work: [city.map(([x, w, h]) => box(1600 - x - w, w, h * .8)).join(''), city.map((b) => box(...b)).join('') + beehive + 'M0 150h1600v70H0z'],
  aqua: [wave(100, 34), wave(136, 26)],
  fm: [hillA, hillB, '<path d="M1118 100 1130-20l12 120zM1120 40h20M1116 66h28" stroke="var(--deep)" stroke-width="4" fill="var(--deep)"/><circle cx="1130" cy="-22" r="5" fill="var(--red)"/>'],
  experience: ['M0 220V120L170 40l90 50L430-6l150 104 120-54 190 92 170-116 150 82 130-50 260 96v72z', 'M0 150h1600v70H0z', '<g class="train"><g fill="var(--red)"><rect x="300" y="116" width="120" height="30" rx="6"/><rect x="426" y="116" width="120" height="30" rx="6"/><path d="M552 116h84q30 4 34 30H552z"/></g><g fill="#ffe07a"><rect x="312" y="122" width="96" height="10"/><rect x="438" y="122" width="96" height="10"/><rect x="564" y="122" width="70" height="10"/></g></g>'],
  skills: [hillB, 'M0 150q400-24 800-4t800-6v80H0z' + [60, 150, 210, 430, 520, 700, 980, 1060, 1290, 1370, 1500].map((x, i) => tree(x, .8 + (i % 3) * .3)).join('')],
  hiring: ['M0 220V170L700 60l240-20 660 100v80z', 'M0 220V176L1180 24q120-12 420-4v200z', '<g class="tram"><g transform="translate(330 134) rotate(-7.35)"><rect x="-50" y="-44" width="100" height="38" rx="7" fill="#8f1c0f"/><g fill="#fff6df"><rect x="-41" y="-36" width="22" height="16"/><rect x="-11" y="-36" width="22" height="16"/><rect x="19" y="-36" width="22" height="16"/></g></g></g>'],
  terminal: [city.map(([x, w, h]) => box(1600 - x - w, w, h * .8)).join(''), city.map((b) => box(...b)).join('') + beehive + 'M0 150h1600v70H0z', `<g fill="#ffd45e">${lit}</g>`],
};
// Planting on the edge of each section. It is the closest layer, so it moves the most.
const blade = (x, a, l, w) => { const r = a * Math.PI / 180, p = (d, o = 0) => `${(x + Math.sin(r + o) * d).toFixed(0)} ${(200 - Math.cos(r + o) * d).toFixed(0)}`; return `M${x - w / 2} 200Q${p(l * .6, -.09)} ${p(l, a / 260)}Q${p(l * .6, .09)} ${x + w / 2} 200z`; };
const clump = (x, n, l) => Array.from({ length: n }, (_, i) => blade(x + (i - n / 2) * 5, (i / (n - 1) - .5) * 118, l * (.7 + (i * 7 % 5) * .075), 13)).join('');
const PLANT = `<svg class="nl" viewBox="0 0 360 200"><path d="${clump(70, 13, 176)}${clump(214, 9, 112)}"/></svg><svg class="nr" viewBox="0 0 360 200"><path d="${clump(286, 13, 160)}${clump(150, 9, 104)}"/></svg>`;
for (const [id, [bk, fr, extra = '']] of Object.entries(RIDGE)) soon(() => {
  const s = $(id), c = getComputedStyle(s).getPropertyValue('--ridge') || 'var(--bg)', svg = (cls, inner) => `<svg class="${cls}" viewBox="0 0 1600 160" preserveAspectRatio="xMidYMax slice">${inner}</svg>`;
  s.insertAdjacentHTML('afterbegin', `<div class="ridge" aria-hidden="true">${svg('bk', `<path fill="${c}" d="${bk}"/>`)}${svg('fr', `<path fill="${c}" d="${fr}"/>${extra}`)}<div class="nrow">${PLANT}</div></div><div class="deepbg" aria-hidden="true"><i></i></div>`);
});

/* ---------- movement ---------- */
// Headings are split into words, so each word can rise out of its own line.
const HEADS = [...document.querySelectorAll('.band h2,.contact h2')];
if (!calm) HEADS.forEach((h) => h.replaceChildren(...h.textContent.split(' ').flatMap((w) => { const o = document.createElement('span'), i = document.createElement('span'); o.className = 'w'; i.textContent = w; o.append(i); return [o, ' ']; })));

// Where an element sits on the page, whatever is moving it at the time.
const yOf = (n) => { let y = 0; for (; n; n = n.offsetParent) y += n.offsetTop; return y; };
const PLATES = '(min-width: 761px) and (min-height: 560px) and (min-aspect-ratio: 1/1)', BAR = 56; // same as in style.css; the header's height

gsap.matchMedia().add({ wide: '(min-width: 761px) and (prefers-reduced-motion: no-preference)', slim: '(max-width: 760px) and (prefers-reduced-motion: no-preference)', dock: PLATES + ' and (prefers-reduced-motion: no-preference)' }, (self) => {
  const { slim, dock } = self.conditions; let off;
  const then = (f) => soon(() => off || self.add(f)); // a piece of the set-up, dropped if the screen has changed size meanwhile
  const m = slim ? .5 : 1, H = () => $('stage').offsetHeight, k = () => $('l-near').clientWidth / 1600, S = () => $('road').offsetHeight;
  // Opening. The eye moves forward and down to the road: each layer has its own speed and its own growth, set by how far away it is.
  // to(c, f) puts height c of the drawing at fraction f of the road scene.
  const to = (c, f) => () => S() * f - H() + (800 - c) * k(), from = (n) => () => n * k();
  const tl = gsap.timeline({ defaults: { ease: 'none', duration: 1 }, scrollTrigger: { trigger: '.trip', start: 'top 56px', end: () => '+=' + H(), scrub: true, invalidateOnRefresh: true } });
  for (const [id, start, c, f, grow] of [['sun', 0, 430, .66, 1], ['far', 20, 470, .52, 1.03], ['mid', 40, 350, .36, 1.09], ['near', 84, 360, .33, 1.2], ['right', 130, 372, .24, 1.32]])
    tl.fromTo('#l-' + id, { y: from(start), scale: 1 }, { y: to(c, f), scale: grow }, 0);
  tl.fromTo('#n-left', { xPercent: 0, y: 0, scale: 1, rotation: 0 }, { xPercent: -95, y: () => H() * .3, scale: 2.1, rotation: -14, duration: .8 }, 0)
    .fromTo('#n-right', { xPercent: 0, y: 0, scale: 1, rotation: 0 }, { xPercent: 95, y: () => H() * .34, scale: 2.3, rotation: 14, duration: .8 }, 0)
    .fromTo('#n-top', { xPercent: 0, y: 0, scale: 1, rotation: 0 }, { xPercent: 70, y: () => -H() * .35, scale: 1.9, rotation: 10, duration: .8 }, 0)
    .fromTo('#intro', { y: 0, opacity: 1 }, { y: () => H() * .2, opacity: 0, duration: .5 }, 0)
    .fromTo('#farroad', { y: -70 }, { y: 0 }, 0).fromTo('#bush', { y: -34 }, { y: 0 }, 0).fromTo('.van', { y: -46 * m }, { y: 0 }, 0)
    .fromTo('.title', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .08 }, .83)
    .fromTo('#down', { autoAlpha: 1 }, { autoAlpha: 0, duration: .2 }, 0);
  // Past that, the heading waits under the header and fades, so it is never cut in half.
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#road', start: () => `top+=${$('car-h').offsetTop - 12} 56px`, end: '+=130', scrub: true, invalidateOnRefresh: true } })
    .fromTo('#car-h', { y: 0 }, { y: 130, duration: 130 }, 0).fromTo('#car-h', { opacity: 1 }, { opacity: 0, duration: 75 }, 55);
  ScrollTrigger.create({ trigger: '#car', start: 'top 45%', once: true, onEnter: Road.arrive });

  // The layers also lean with the mouse.
  let lean;
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const L = [['#l-sun', 5, 3], ['#l-far', 10, 4], ['#l-mid', 20, 6], ['#l-near', 36, 9], ['#l-right', 50, 12], ['#n-left', 95, 26], ['#n-right', 95, 26], ['#n-top', 80, 24]].map(([q, a, b]) => [gsap.quickTo(q, 'x', { duration: 1.1, ease: 'power3' }), gsap.quickTo(q + (q[1] === 'n' ? '>*' : ''), q[1] === 'n' ? 'y' : 'yPercent', { duration: 1.1, ease: 'power3' }), a, q[1] === 'n' ? b : b / 9]);
    lean = (e) => { const x = .5 - e.clientX / innerWidth, y = .5 - e.clientY / innerHeight; for (const [fx, fy, a, b] of L) { fx(x * a); fy(y * b); } };
    $('stage').addEventListener('pointermove', lean);
  }

  const drift = (el, from, to, trigger = el, start = 'top bottom', end = 'bottom top') => gsap.fromTo(el, from, { ...to, ease: 'none', scrollTrigger: { trigger, start, end, scrub: .7 } });
  // A block that fills the screen shows all of its text just before it comes to rest, however low the text sits.
  const when = (t) => Math.max(1, Math.min(yOf(t.trigger) - innerHeight * .94, yOf(t.trigger.closest('.plate:not(:has(.sub)),.sub,section')) - innerHeight * .2));
  for (const id in RIDGE) then(() => { const r = $(id).querySelector('.ridge');
    drift(r.querySelector('.bk'), { y: 130 * m }, { y: -80 * m }, r); drift(r.querySelector('.fr'), { y: 34 * m }, { y: 0 }, r, 'top bottom', 'top 35%');
    drift(r.querySelector('.nl'), { y: 190 * m, x: -60 * m }, { y: -120 * m, x: 0 }, r); drift(r.querySelector('.nr'), { y: 240 * m, x: 70 * m }, { y: -150 * m, x: 0 }, r);
    const t = r.querySelector('.train'), c = r.querySelector('.tram'); if (t) drift(t, { x: -700 }, { x: 900 }, r); if (c) drift(c, { x: -160, y: 20.6 }, { x: 620, y: -80 }, r);
  });
  then(() => {
  drift('#aqua .fr path', { x: -120 }, { x: 120 }, '#aqua .ridge'); drift('#aqua .bk path', { x: 120 }, { x: -120 }, '#aqua .ridge');
  document.querySelectorAll('.deepbg i').forEach((o) => drift(o, { y: 380 * m }, { y: -380 * m }, o.closest('section')));
  });
  for (const [sel, d] of [['.band h2', 22], ['.lap', 44], ['.pho', 130], ['.mach', 26], ['.shift', 26], ['.nums', 34], ['.rig', 56], ['.radio', 56], ['.ticket', 34], ['.term', 40], ['.arch', 46], ['#mform', 46]]) then(() => document.querySelectorAll(sel).forEach((n) => drift(n, { y: d * m }, { y: -d * m }, n.closest('.plate,section'))));
  then(() => {
  if (!slim) document.querySelectorAll('.know>div').forEach((n, i) => drift(n, { y: [10, 40, 70][i] }, { y: [-10, -40, -70][i] }, n.closest('.plate')));
  document.querySelectorAll('.contact [data-y]').forEach((n) => drift(n, { y: 1.8 * n.dataset.y * m }, { y: 0 }, '#contact', 'top bottom', 'bottom bottom'));
  });

  /* scroll effects: big pieces tilt and grow into place, words rise, everything else floats up in turn */
  const flat = { scale: 1, rotation: 0, rotationX: 0 }, tilt = { transformPerspective: 1100, transformOrigin: '50% 100%' };
  for (const [sel, a] of [['.mach', { scale: .9, rotation: -1.6 }], ['.shift', { scale: .9, rotation: 1.6 }], ['.lap', { scale: .7, rotationX: 62, ...tilt }], ['.pho', { scale: .6, rotation: 12 }], ['.rig', { scale: .84, rotation: -3 }], ['.radio', { scale: .84, rotation: 3.5 }], ['.arch', { scale: .8, rotation: -5 }], ['.ticket', { scale: .88, rotation: -2.5 }], ['.term', { scale: .84, rotationX: 20, ...tilt }], ['#mform', { scale: .9, rotation: 2.2 }]])
    then(() => { const n = document.querySelector(sel); dock ? drift(n, { ...flat, ...a }, flat, n.closest('.plate,section'), 'top bottom', 'top 14%') : drift(n, { ...flat, ...a }, flat, n, 'top bottom', 'clamp(top 42%)'); });
  then(() => {
  document.querySelectorAll('.nums dd').forEach((d) => { const o = { n: 0 }, end = +(d.dataset.n ??= d.textContent); // kept, in case the phone is turned while it counts
    gsap.to(o, { n: end, duration: 1.6, ease: 'power3.out', onUpdate: () => (d.textContent = Math.round(o.n)), scrollTrigger: { trigger: d, start: 'clamp(top 88%)', once: true } }); });
  document.querySelectorAll('.seal').forEach((n) => gsap.from(n, { rotationY: -200, scale: .5, transformPerspective: 500, duration: 1.2, ease: 'back.out(1.5)', scrollTrigger: { trigger: n.closest('li'), start: dock ? when : 'clamp(top 88%)', toggleActions: 'play none none reverse' } }));
  });
  HEADS.forEach((h) => then(() => gsap.from(h.querySelectorAll('.w>span'), { yPercent: 118, rotation: 7, transformOrigin: '0 100%', duration: 1.1, ease: 'power4.out', stagger: .055, scrollTrigger: { trigger: h, start: 'clamp(top 90%)', toggleActions: 'play none none reverse' } })));
  then(() => {
  const all = [...document.querySelectorAll('.band h3,.band p,.band li,.tabs,.panels,.jobs article>div,.nums>div,.btns,.contact p,.links li,#mform>*,footer>*,.chips button')].filter((n) => !n.closest('.mach,.shift,.ticket,.rig,.radio,.ridge,.tbody'));
  const rise = all.filter((n) => !all.some((o) => o !== n && o.contains(n))), low = { opacity: 0, y: 54 * m };
  gsap.set(rise, low);
  ScrollTrigger.batch(rise, { start: dock ? when : 'clamp(top 94%)', onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: Math.min(.08, .5 / b.length), overwrite: true }), onLeaveBack: (b) => gsap.to(b, { ...low, duration: .45, ease: 'power2.in', overwrite: true }) });
  });
  then(() => {
  // What you leave falls behind: it moves up more slowly, shrinks and fades as the next thing comes over it.
  document.querySelectorAll('.plate').forEach((w) => gsap.fromTo(w, { scale: 1, opacity: 1, y: 0 }, { scale: .9, opacity: dock ? 0 : .3, y: () => (dock ? innerHeight * .2 : 0), transformOrigin: '50% 100%', ease: 'none', scrollTrigger: { trigger: w, start: dock ? 'bottom 96%' : 'bottom 42%', end: dock ? 'bottom 30%' : 'bottom -10%', scrub: true, invalidateOnRefresh: true } }));
  // The little car in the header shows how far down the page you are.
  const car = document.querySelector('.prog'), way = gsap.quickTo(car, 'scaleX', { duration: .25 });
  gsap.fromTo(car, { x: 0 }, { x: () => car.parentElement.clientWidth - car.clientWidth, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .5, onUpdate: (s) => way(-s.direction) } });
  });
  return () => { off = true; lean && $('stage').removeEventListener('pointermove', lean); };
});

// GSAP stays silent about anything that comes into view because the window changed size, so turning a phone would leave text hidden. Tell it here.
ScrollTrigger.addEventListener('refresh', () => ScrollTrigger.getAll().forEach((t) => {
  if (t.vars.scrub || !t.progress) return;
  t.animation?.play(); t.vars.onEnter?.(t); if (t.vars.once) t.kill(false, true);
}));

/* ---------- one thing at a time ---------- */
// A stop is a scroll position where whole blocks sit under the header. On a wide screen one push of the wheel, or one key, glides to the next stop.
// Whatever else moves the page (a finger, the scrollbar, the Tab key) comes to rest on the nearest stop.
const idle = gsap.delayedCall(.18, () => settle()).pause();
let stops = [], at = 0, goal = 0, began = -1e4, ends = 0, finger = false, seek = null;
const near = (y, list = stops) => list.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a), list[0]);
const plates = () => !calm && matchMedia(PLATES).matches;
function plan() {
  if (calm) return;
  const room = innerHeight - BAR, dock = plates(), max = document.documentElement.scrollHeight - innerHeight, all = [0];
  // a plate made of two parts is one stop if it fits, and one stop for each part if it does not
  const list = [...document.querySelectorAll('#car,.plate,#contact')].flatMap((n) => (n.offsetHeight > room + 2 && n.querySelector('.sub') ? [...n.querySelectorAll('.sub')] : [n]));
  for (const n of list) {
    const y = yOf(n) - BAR, h = n.id === 'car' ? yOf($('lab').querySelector('.paper')) + $('lab').querySelector('.paper').offsetHeight + 18 - yOf(n) : n.offsetHeight;
    if (!dock) { all.push(n.id === 'car' ? y : y - 20); continue; }
    const k = Math.max(1, Math.ceil((h - 24) / room)); // too tall for this screen: stop at its top, then again at its end
    for (let i = 0; i < k; i++) all.push(y + (k > 1 ? (h - room) * i / (k - 1) : 0));
  }
  stops = [...new Set(all.map((y) => Math.round(Math.min(max, Math.max(0, y)))))].sort((a, b) => a - b);
}
window.STOPS = () => stops;
const travelling = () => performance.now() < ends;
const to = (y, sec) => { goal = y; began = performance.now(); ends = began + sec * 1000; lenis.scrollTo(y, { duration: sec, easing: gsap.parseEase('power2.inOut'), force: true }); };
const step = (dir) => {
  seek = null; // a control reached a moment ago must not pull the page back
  const y = travelling() ? goal : lenis.scroll, next = dir > 0 ? stops.find((s) => s > y + 4) : stops.filter((s) => s < y - 4).pop();
  if (next !== undefined) to(next, Math.min(y, next) < stops[1] ? 1.7 : 1.05); // the flight down to the road is the longest
};
function settle() {
  if (!stops.length || finger || travelling() || lenis.isStopped || lenis.isScrolling === 'smooth' || $('sv').open) return;
  const y = lenis.scroll, dock = plates(), fits = (n) => { const a = yOf(n); return stops.filter((s) => a >= s + BAR && a + n.offsetHeight <= s + innerHeight); };
  const shown = seek ? fits(seek) : []; seek = null;
  const s = near(y, shown.length ? shown : stops), gap = s - y, dir = lenis.direction || 1;
  at = stops.indexOf(s);
  if (Math.abs(gap) < 1.5) return;
  // On a phone the text is taller than the screen, so only help when a block has almost arrived.
  if (!dock && (gap * dir < -30 || gap * dir > innerHeight * .2 || document.activeElement.matches('input,textarea'))) return;
  to(s, dock ? .7 : .45);
}
if (!calm) {
  lenis.on('scroll', () => { if (lenis.isScrolling === 'smooth' && stops.length) at = stops.indexOf(near(lenis.scroll)); idle.restart(true); });
  let last = 0, seen = -1e4, ready = true, sum = 0, speed = 0, low = 0;
  addEventListener('wheel', (e) => {
    if (!plates() || e.ctrlKey || lenis.isStopped || $('sv').open) return;
    let d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX; if (e.deltaMode) d *= 40;
    if (!d) return;
    // A trackpad keeps sending smaller and smaller pushes after the fingers lift. Only a pause, a turn, a clear speeding up or a steady wheel counts as a new one.
    // It is the speed that is compared, smoothed, because a busy computer sends its pushes late and several rolled into one.
    const now = performance.now(), size = Math.abs(d), gap = e.timeStamp - seen, same = size === last && size >= 40 && gap > 40, pause = gap > 450 || (gap > 160 && (size < 8 || same)) || d * sum < 0;
    seen = e.timeStamp; last = size;
    if (pause) speed = low = sum = 0;
    if (gap < 70) { speed += (size / Math.max(1, gap / 16) - speed) * .35; low = Math.min(low, speed); }
    const more = same || speed > low * 1.5 + 6;
    for (let n = e.target; n && n !== document.body; n = n.parentElement) // the terminal scrolls by itself until it reaches its end
      if (n.scrollHeight > n.clientHeight + 1 && (d > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0) && /auto|scroll/.test(getComputedStyle(n).overflowY)) { ready = false; return; }
    e.preventDefault(); e.stopPropagation();
    if (now - began < 700) { ready = false; low = speed; sum = d; return; }
    if (pause) ready = true; else if (more && !travelling()) ready = true;
    sum += d;
    if (ready && Math.abs(sum) >= 10) { ready = false; step(Math.sign(d)); }
  }, { capture: true, passive: false });
  addEventListener('keydown', (e) => {
    const dir = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key];
    if (!dir || !plates() || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || lenis.isStopped || $('sv').open) return;
    if (e.target.closest(e.key === ' ' ? 'input,textarea,button,a,summary,[tabindex]' : 'input,textarea,[tabindex]:not([role=tab]),[popover]')) return;
    e.preventDefault(); if (performance.now() - began > 500) step(dir);
  });
  addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) { seek = e.target; idle.restart(true); } });
  addEventListener('touchstart', () => { finger = true; }, { passive: true });
  for (const n of ['touchend', 'touchcancel']) addEventListener(n, (e) => { finger = e.touches.length > 0; idle.restart(true); }, { passive: true });
}
// After the window changes size the same thing is still in front of you.
ScrollTrigger.addEventListener('refresh', () => {
  const was = stops.length; plan();
  if (was === stops.length && plates() && !travelling() && !finger && !lenis.isStopped) lenis.scrollTo(stops[at], { immediate: true, force: true }); else idle.restart(true);
});

// Clouds, birds, the ferry and the water stop while their section is out of view, so a phone is not drawing them for nothing.
const eye = new IntersectionObserver((l) => l.forEach((e) => e.target.classList.toggle('away', !e.isIntersecting)), { rootMargin: '10%' });
document.querySelectorAll('main>*').forEach((n) => eye.observe(n));

// Every trigger is a stored position, so measure again whenever the page gets taller or shorter (a turned phone, the short version opening).
let tall = 0; const again = gsap.delayedCall(.25, () => ScrollTrigger.refresh(true)).pause();
new ResizeObserver(() => { const h = document.body.offsetHeight; if (tall && h !== tall) again.restart(true); tall = h; }).observe(document.body);
addEventListener('tab', () => again.restart(true));

/* ---------- loading screen ---------- */
// A car on a night road drives to the hills, the lights come on, the sun rises, and the page opens out of the sun.
const veil = $('veil');
const ready = Promise.race([Promise.all([document.fonts.ready, new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r)))]), new Promise((r) => setTimeout(r, 4000))]).then(() => soon(() => {}));
if (calm || location.hash) { veil.remove(); ready.then(() => { ScrollTrigger.refresh(); location.hash === '#short' ? scrollTo(0, 0) : $(location.hash.slice(1))?.scrollIntoView(); }); }
else {
  lenis.stop();
  // same road as the drawing: t is 1 next to you and 0 at the horizon
  const rx = (t) => 800 + 185 * t ** .6 * Math.sin(5.6 * Math.max(0, 1 - t) ** 1.25 + .35), lamps = [...veil.querySelectorAll('[data-t]')], o = { z: 1.25 };
  const place = () => { const t = 1 / o.z, x = rx(t) - (330 * t + 5) * .24, b = (rx(Math.max(.01, t - .02)) - rx(t)) * .22; $('v-car').setAttribute('transform', `translate(${x.toFixed(1)} ${(470 + 430 * t).toFixed(1)}) scale(${t.toFixed(4)}) rotate(${Math.max(-7, Math.min(7, b)).toFixed(1)})`); for (const l of lamps) if (t < +l.dataset.t * 1.25) l.setAttribute('opacity', 1); };
  const trip = gsap.timeline().to(o, { z: 30, duration: 4, ease: 'power2.in', onUpdate: place }, .2)
    .to('#v-night', { opacity: 0, duration: 1.7, ease: 'power1.inOut' }, 2.4).to('#v-stars,#veil>p', { opacity: 0, duration: .9 }, 2.4).to('#v-sun', { attr: { transform: 'translate(0 0)' }, duration: 2.1, ease: 'power2.out' }, 2.2);
  const skip = () => trip.timeScale(5); ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((e) => addEventListener(e, skip, { once: true, passive: true }));
  Promise.all([ready, new Promise((r) => trip.eventCallback('onComplete', r))]).then(() => {
    ScrollTrigger.refresh(); lenis.start(); veil.style.pointerEvents = 'none';
    const s = Math.max(innerWidth / 1600, innerHeight / 900), hole = `radial-gradient(circle at 50% ${(innerHeight / 2 - 50 * s).toFixed(0)}px,#0000 calc(var(--r) - 1px),#000 var(--r))`;
    veil.style.setProperty('--r', '0px'); veil.style.maskImage = veil.style.webkitMaskImage = hole;
    gsap.timeline({ onComplete: () => veil.remove() })
      .to(veil, { '--r': Math.ceil(Math.hypot(innerWidth, innerHeight)) + 'px', duration: 1.25, ease: 'power2.in' })
      .from(['#l-far', '#l-mid', '#l-near', '#l-right'], { yPercent: (i) => [3, 8, 15, 22][i], duration: 1.9, ease: 'power3.out' }, .25)
      .from(['#n-left>*', '#n-right>*', '#n-top>*'], { y: (i, n) => (n.closest('#n-top') ? -190 : 260), duration: 1.9, ease: 'power3.out', clearProps: 'transform' }, .35)
      .from('#intro>*', { yPercent: 60, opacity: 0, duration: 1.1, stagger: .12, ease: 'power3.out' }, .55)
      .from('#down', { yPercent: 150, duration: .8, ease: 'back.out(1.6)' }, 1.1);
  });
}
}
