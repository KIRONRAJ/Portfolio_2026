// Parallax. Everything here is decoration: with reduced motion on, none of it runs and the page is complete without it.
{
const $ = (id) => document.getElementById(id);
gsap.registerPlugin(ScrollTrigger);

/* ---------- skylines between sections ---------- */
const box = (x, w, h) => `M${x} 220V${160 - h}h${w}V220z`;
const city = [[0, 60, 40], [66, 44, 84], [116, 70, 58], [192, 38, 112], [236, 64, 70], [306, 52, 96], [470, 46, 78], [522, 74, 52], [602, 40, 120], [648, 66, 82], [720, 54, 60], [1010, 60, 92], [1076, 42, 128], [1124, 76, 66], [1206, 48, 104], [1260, 68, 74], [1334, 40, 118], [1380, 70, 56], [1456, 52, 90], [1514, 86, 48]];
const lit = city.map(([x, w, h], i) => [0, 1, 2, 3].map((k) => (i * 7 + k * 5) % 3 ? `<rect x="${x + 9 + (k % 2) * (w / 2 - 4)}" y="${172 - h + (k >> 1) * 20}" width="7" height="9"/>` : '').join('')).join('');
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
  hiring: ['M0 220V170L700 60l240-20 660 100v80z', 'M0 220V176L1180 24q120-12 420-4v200z', '<g class="tram"><g transform="translate(330 134) rotate(-7.35)"><rect x="-50" y="-44" width="100" height="38" rx="7" fill="#ffe07a"/><g fill="#5a1208"><rect x="-41" y="-36" width="22" height="16"/><rect x="-11" y="-36" width="22" height="16"/><rect x="19" y="-36" width="22" height="16"/></g></g></g>'],
  terminal: [city.map(([x, w, h]) => box(1600 - x - w, w, h * .8)).join(''), city.map((b) => box(...b)).join('') + beehive + 'M0 150h1600v70H0z', `<g fill="#ffd45e">${lit}</g>`],
};
for (const [id, [bk, fr, extra = '']] of Object.entries(RIDGE)) {
  const s = $(id), c = getComputedStyle(s).getPropertyValue('--ridge') || 'var(--bg)', svg = (cls, inner) => `<svg class="${cls}" viewBox="0 0 1600 160" preserveAspectRatio="xMidYMax slice">${inner}</svg>`;
  s.insertAdjacentHTML('afterbegin', `<div class="ridge" aria-hidden="true">${svg('bk', `<path fill="${c}" d="${bk}"/>`)}${svg('fr', `<path fill="${c}" d="${fr}"/>${extra}`)}</div><div class="deepbg" aria-hidden="true"><i></i></div>`);
}

/* ---------- movement ---------- */
gsap.matchMedia().add({ wide: '(min-width: 761px) and (prefers-reduced-motion: no-preference)', slim: '(max-width: 760px) and (prefers-reduced-motion: no-preference)' }, ({ conditions: { slim } }) => {
  const m = slim ? .4 : 1, stage = $('stage'), H = () => stage.offsetHeight, k = () => $('l-near').clientWidth / 1600, S = () => $('road').offsetHeight;
  // Opening: the camera drops from the hills to the road, so near things move furthest.
  gsap.timeline({ defaults: { ease: 'none', duration: 1 }, scrollTrigger: { trigger: '.trip', start: 'top 56px', end: () => '+=' + H(), scrub: true, invalidateOnRefresh: true } })
    .fromTo('#l-sun', { y: 0 }, { y: () => S() * .3 - H() + 370 * k() }, 0)
    .fromTo('#l-far', { y: () => 26 * k() }, { y: () => S() * .5 - H() + 330 * k() }, 0)
    .fromTo('#l-near', { y: () => 60 * k() }, { y: () => S() * .34 - H() + 440 * k() }, 0)
    .fromTo('#intro', { y: 0, opacity: 1 }, { y: 160, opacity: 0, duration: .55 }, 0)
    .fromTo('.title', { opacity: 0 }, { opacity: 1, duration: .3 }, .62)
    .fromTo('#down', { autoAlpha: 1 }, { autoAlpha: 0, duration: .2 }, 0);
  ScrollTrigger.create({ trigger: '#car', start: 'top 45%', once: true, onEnter: Road.arrive });

  const drift = (el, from, to, trigger = el, start = 'top bottom', end = 'bottom top') => gsap.fromTo(el, from, { ...to, ease: 'none', scrollTrigger: { trigger, start, end, scrub: true } });
  document.querySelectorAll('.ridge').forEach((r) => {
    drift(r.querySelector('.bk'), { y: 70 * m }, { y: -34 * m }, r); drift(r.querySelector('.fr'), { y: 26 * m }, { y: 0 }, r, 'top bottom', 'top 35%');
    const t = r.querySelector('.train'), c = r.querySelector('.tram'); if (t) drift(t, { x: -700 }, { x: 900 }, r); if (c) drift(c, { x: -160, y: 20.6 }, { x: 620, y: -80 }, r);
  });
  drift('#aqua .fr path', { x: -120 }, { x: 120 }, '#aqua .ridge'); drift('#aqua .bk path', { x: 120 }, { x: -120 }, '#aqua .ridge');
  document.querySelectorAll('.deepbg i').forEach((o) => drift(o, { y: 260 * m }, { y: -260 * m }, o.closest('section')));
  for (const [sel, d] of [['.band h2', 14], ['.lap', 34], ['.pho', 96], ['.nums', 24], ['.rig', 44], ['.radio', 44], ['.ticket', 30], ['.term', 34], ['#mform', 40]]) document.querySelectorAll(sel).forEach((n) => drift(n, { y: d * m }, { y: -d * m }, n.closest('section')));
  drift('.arch img', { yPercent: -7, scale: 1.16 }, { yPercent: 7, scale: 1.16 }, '.arch');
  if (!slim) document.querySelectorAll('.know>div').forEach((n, i) => drift(n, { y: [8, 28, 48][i] }, { y: [-8, -28, -48][i] }, '.know'));
  document.querySelectorAll('.contact [data-y]').forEach((n) => drift(n, { y: +n.dataset.y * m }, { y: 0 }, '#contact', 'top bottom', 'bottom bottom'));
});

/* ---------- loading screen ---------- */
const veil = $('veil'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ready = Promise.race([Promise.all([document.fonts.ready, new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r)))]), new Promise((r) => setTimeout(r, 2500))]);
if (calm || location.hash) { veil.remove(); ready.then(() => ScrollTrigger.refresh()); }
else {
  // Coming from the main site, its curtain already showed the sunrise, so this one opens with the sun up.
  let handed; try { handed = sessionStorage.getItem('curtain'); sessionStorage.removeItem('curtain'); } catch { /* storage blocked */ }
  const rise = gsap.fromTo('#vsun', { y: handed ? 0 : 110 }, { y: 0, duration: handed ? .1 : .9, ease: 'power2.out' });
  Promise.all([ready, new Promise((r) => rise.eventCallback('onComplete', r))]).then(() => {
    ScrollTrigger.refresh();
    gsap.timeline({ onComplete: () => veil.remove() }).to(veil, { yPercent: -100, duration: .85, ease: 'power3.inOut' })
      .from('#intro>*', { y: 60, opacity: 0, duration: .8, stagger: .1, ease: 'power3.out' }, .35);
  });
}
}
