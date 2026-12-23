// Work that can wait is done in small pieces, one after the other, so the page never freezes while it starts.
{ let last = Promise.resolve(); window.soon = (f) => (last = last.then(() => new Promise((r) => setTimeout(() => { try { f(); } finally { r(); } })))); }
{
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));

const glide = (id) => (window.lenis ? lenis.scrollTo('#' + id) : $(id).scrollIntoView());
const PHONE = ['+64 22', '131', '9495'].join(' '); // put together here so number collectors do not find it in the page
const copy = async (text) => { try { await navigator.clipboard.writeText(text); return true; } catch { return false; } };

/* ---------- sound ---------- */
// On at half volume, but browsers keep every page silent until the first click, tap or key press. Every sound is made here, so there are no files to load.
{
  const VOLUME = .5, KEEP = 'kr-sound'; // KEEP: a visitor who turns it off stays off next time
  let ctx, out, noise, engine, on = true;
  try { on = localStorage.getItem(KEEP) !== 'off'; } catch { /* storage blocked: stay on */ }
  const env = (v, at, len, fade = .012) => { const g = ctx.createGain(), t = ctx.currentTime + at; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + fade); g.gain.setValueAtTime(v, t + Math.max(fade, len - fade)); g.gain.linearRampToValueAtTime(0, t + len); g.connect(out); return g; };
  const filter = (type, f, to, gain = 0) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.gain.value = gain; n.connect(to); return n; };
  const tone = (type, f, at, len, to, end = f) => { const o = ctx.createOscillator(), t = ctx.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(end, t + len); o.connect(to); o.start(t); o.stop(t + len + .05); };
  const hiss = (at, len, to) => { const n = ctx.createBufferSource(); n.buffer = noise; n.connect(to); n.start(ctx.currentTime + at, Math.random()); n.stop(ctx.currentTime + at + len + .05); };
  const chirp = (at) => tone('triangle', 2100, at, .06, env(.36, at, .06, .005), 2900);
  const bolts = (at, k) => { hiss(at, .05, filter('lowpass', 700 + 900 * (1 - k), env(.26 * k, at, .05, .003))); tone('sine', 190 - 80 * k, at, .12, env(.3 * k, at, .12, .004), 48); }; // the door locks moving, k is how heavy
  const mix = (a, b, x) => a + (b - a) * Math.min(1, Math.max(0, x));
  // A four cylinder engine, one firing at a time: each is a thump and a puff of exhaust, and no two cylinders are quite equal. crank is how long the starter turns first, 0 when the car is arriving.
  const motor = (sec, crank) => {
    const sr = ctx.sampleRate, len = crank + sec + .5, buf = ctx.createBuffer(1, sr * len, sr), d = buf.getChannelData(0);
    let beat = 0, since = 9, hit = 0, k = 0, low = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / sr, run = t - crank, u = run / sec, r = Math.random() * 2 - 1; low += (r - low) * .06; since += 1 / sr;
      if (run < 0) { const turn = .5 + .5 * Math.sin(t * 2 * Math.PI * 8.5); d[i] = Math.min(1, t * 20) * (.25 + .75 * turn) * (.16 * ((t * 172) % 1 - .5) + .1 * ((t * 431) % 1 - .5) + low * .5); continue; }
      const rpm = !crank ? mix(1900, 850, u * 1.25) : run < .3 ? mix(1500, 1050, run / .3) : u < .62 ? mix(1050, 2700, (u - .1) / .52) : u < .7 ? mix(2700, 1750, (u - .62) / .08) : mix(1750, 2500, (u - .7) / .3);
      if ((beat += rpm / 30 / sr) >= 1) { beat += Math.random() * .05 - 1.025; since = 0; hit = [1, .8, .93, .74][k++ % 4] * (.9 + Math.random() * .2); }
      const push = crank && run > .3 ? .8 + .2 * u : .7, far = crank ? mix(1, .25, (u - .45) / .55) : mix(.45, 1, u * 1.6), stop = 1 - mix(0, 1, (run - sec - (crank ? 0 : .2)) / .25);
      d[i] = far * stop * (push * hit * (Math.exp(-since * 170) * Math.cos(since * 700) + r * .42 * Math.exp(-since * 190)) + low * .22 * (rpm / 2700));
    }
    return buf;
  };
  const KIT = {
    unlock: () => { chirp(0); chirp(.13); bolts(.2, .45); }, // two quick chirps going up, then a light click
    lock: () => { bolts(0, 1); const g = filter('lowpass', 1500, env(.17, .17, .13, .008)); tone('square', 415, .17, .13, g); tone('square', 494, .17, .13, g); }, // a heavy clunk, then one short toot of the horn
    engine: (sec, crank) => {
      const g = ctx.createGain(), n = ctx.createBufferSource(); g.gain.value = .09; g.connect(out); engine = g; n.buffer = motor(sec, crank);
      n.connect(filter('highpass', 70, filter('peaking', 340, filter('peaking', 760, filter('lowpass', 1700, g), 7), 8))); n.start(); // the bumps are what small speakers can play
    },
    hush: () => engine?.gain.setTargetAtTime(0, ctx.currentTime, .05),
    // a foot on the driveway: the heel lands, then the sole scuffs. near is 1 in front of you and less up the road
    step: (left, near) => { hiss(0, .05, filter('lowpass', left ? 1500 : 1250, env(.26 * near, 0, .05, .002))); tone('sine', left ? 190 : 168, 0, .05, env(.06 * near, 0, .05, .002), 90); hiss(.045, .07, filter('bandpass', left ? 2500 : 2150, env(.26 * near, .045, .07, .012))); },
    horn: () => { const g = filter('lowpass', 520, env(.095, 0, 1.7, .12)); tone('sawtooth', 98, 0, 1.7, g); tone('sawtooth', 123.5, 0, 1.7, g); },
    printer: () => { for (let i = 0; i < 8; i++) { hiss(i * .17, .12, filter('bandpass', i % 2 ? 1500 : 2100, env(.2, i * .17, .12, .02))); tone('square', i % 2 ? 210 : 260, i * .17, .12, env(.02, i * .17, .12)); } },
  };
  const wake = () => {
    if (!on) return;
    if (!ctx) { ctx = new (window.AudioContext || webkitAudioContext)(); out = ctx.createGain(); out.gain.value = VOLUME; out.connect(ctx.destination); noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (ctx.state !== 'running') ctx.resume();
  };
  for (const e of ['pointerup', 'keydown', 'click']) addEventListener(e, wake, true);
  const seen = (n) => { const b = n.getBoundingClientRect(); return b.bottom > 60 && b.top < innerHeight; };
  window.Snd = (name, where, ...a) => { if (on && ctx?.state === 'running' && !document.hidden && seen(where)) KIT[name](...a); };
  const show = () => { $('ear').setAttribute('aria-pressed', on); $('ear').title = on ? 'Sound is on' : 'Sound is off'; };
  $('ear').onclick = () => {
    on = !on; show(); try { localStorage.setItem(KEEP, on ? 'on' : 'off'); } catch { /* not remembered */ }
    wake(); out?.gain.setTargetAtTime(on ? VOLUME : 0, ctx.currentTime, .02); if (on) KIT[scrollY < innerHeight * .6 ? 'horn' : 'unlock']();
  };
  show();
  document.querySelector('.ferry').addEventListener('animationiteration', () => Snd('horn', $('intro')));
}

/* ---------- content ---------- */
// say: the one line that is always shown. points: the detail, folded away.
const JOBS = [
  { art: 'dev', role: 'Freelance web developer', org: 'Self-employed, Thrissur, India', when: 'July 2021 to June 2025', say: 'Client websites, from the first conversation to the last bug.', points: ['Built and looked after client websites in HTML, CSS, JavaScript, jQuery, AJAX and JSON.', 'Took requirements straight from clients and turned them into plans, then working responsive sites.', 'Tested and debugged each site before launch, and fixed what clients reported afterwards.'] },
  { art: 'support', role: 'Software engineer, remote server support', org: 'Poornam Infovision (Bobcares), Kochi', when: 'April to July 2021', say: 'Linux and Windows servers for overseas hosting companies, on shifts, around the clock.', points: ['Hardened, patched and tuned servers, and set up VPS and dedicated machines.', 'Moved accounts and whole servers by hand.', 'Found root causes with clients by phone, chat, email and ticket.'] },
  { art: 'noc', role: 'L2 NOC engineer', org: 'Keralavision Broadband, Thrissur', when: 'November 2017 to June 2019', say: 'The tier between L1 support and L3 engineering at a major internet provider, on a 24/7 roster.', points: ['Raised and chased faults with carriers Jio, Airtel, Vodafone and Powertel, and kept service to SLA.', 'Configured VLANs, monitoring and load balancing, and advised operators on Huawei GPON equipment.', 'Trained new starters, ran shift handovers and wrote procedures for repeat faults.'] },
];
const LOCAL = [
  { art: 'pizza', role: 'Delivery driver', org: 'Domino’s Pizza, Upper Hutt, part-time', when: 'November 2026 to now', say: 'Hot orders to the door in my own car, against an under-15-minute out-the-door target.', points: ['Serve customers, take orders, handle cash and help in the kitchen between runs.'] },
  { art: 'cans', role: 'Production labourer', org: 'Tuatara Brewery, Brewtown, Upper Hutt', when: 'February to March 2026', say: 'Packed bottles and cans on the line.', points: ['Checked every batch for labels and fill levels before it left the line.'] },
];
const KNOW = [
  ['Used on the job', [['Linux servers', 'terminal-2'], ['Windows servers', 'brand-windows'], ['Hardening and patching', 'shield-lock'], ['cPanel and WHM', 'layout-dashboard'], ['VPS and dedicated servers', 'server-2'], ['VLANs', 'network'], ['Network monitoring', 'activity-heartbeat'], ['Load balancing', 'arrows-split-2'], ['DNS', 'world'], ['Huawei GPON', 'router'], ['Ticketing and SLAs', 'ticket'], ['Carrier escalation', 'phone-call'], ['Remote support', 'headset'], ['HTML', 'brand-html5'], ['CSS', 'brand-css3'], ['JavaScript, jQuery, AJAX', 'brand-javascript'], ['Basic SQL', 'database']]],
  ['Used in my own builds', [['React', 'brand-react'], ['TypeScript', 'brand-typescript'], ['Node and Express', 'brand-nodejs'], ['Python', 'brand-python'], ['Docker and Pi-hole on a Raspberry Pi', 'brand-docker'], ['Telegram bots', 'brand-telegram'], ['AI coding agents', 'robot'], ['Model Context Protocol', 'plug-connected'], ['Basic PowerShell', 'brand-powershell'], ['Arduino, relays and sensors', 'cpu']]],
  ['Studied', [['Cyber security', 'shield-check'], ['Identity and access', 'id'], ['Routing and switching', 'route'], ['AWS architecture', 'cloud'], ['Django', 'brand-django'], ['UX research and Figma', 'brand-figma']]],
];
const EDU = [
  ['Master of Information Technology (Cyber Security specialisation), with Merit', 'Whitecliffe College, Wellington. A grades in both security papers', '2025 to 2026', 'school'],
  ['Web development, full stack', 'Mashupstack, Thiruvananthapuram', '2021 to 2022', 'code'],
  ['Routing and switching, CCNA training', 'Vidya Engineering College, Thrissur', '2017 to 2018', 'router'],
  ['Bachelor of Technology, Electronics and Communication Engineering', 'Jyothi Engineering College, Thrissur', '2013 to 2017', 'circuit-resistor'],
];
const CERTS = [
  ['Google Cybersecurity Professional Certificate', '5 of 8 courses done', 'In progress', 'brand-google', 5 / 8],
  ['Advent of Cyber 2024 and 2025', 'TryHackMe', '2024, 2025', 'flag'],
  ['Google UX Design Professional Certificate', 'Coursera, all 7 courses', '2024', 'brush'],
  ['Responsive Web Design', 'freeCodeCamp, about 300 hours', '2021', 'device-laptop'],
  ['cPanel and WHM administration', 'cPanel, four certificates', '2021', 'server-cog'],
  ['LiteSpeed web server proficiency', 'cPanel University', '2021', 'bolt'],
  ['AWS Solutions Architect Associate course', 'Udemy course, not the AWS exam', '2020', 'brand-aws'],
  ['Red Hat Certified System Administrator (RHCSA, RHEL 7)', 'Red Hat, three-year certification', 'Earned 2017', 'brand-redhat'],
];

const html = (id, list, f) => ($(id).innerHTML = list.map(f).join(''));
const job = (j) => `<article><div class="sc" data-s="${j.art}"></div><div><h4>${j.role}</h4><p class="org">${j.org}<br>${j.when}</p><p>${j.say}</p><details><summary>More about this job</summary><ul>${j.points.map((p) => `<li>${p}</li>`).join('')}</ul></details></div></article>`;
// No dates on the tabs: each job shows its own.
html('jobtabs', JOBS, (j, i) => `<button type="button" role="tab" id="jt-${i}" aria-controls="job-${i}" aria-selected="${!i}" tabindex="${i ? -1 : 0}"><b>${j.role}</b><span>${j.org.split(',')[0]}</span></button>`);
html('jobs', JOBS, (j, i) => `<div role="tabpanel" id="job-${i}" aria-labelledby="jt-${i}" ${i ? 'hidden' : ''}>${job(j)}</div>`); html('jobs2', LOCAL, job);
html('know', KNOW, ([t, list]) => `<div><h3>${t}</h3><ul class="chipset">${list.map(([n, i]) => `<li>${icon(i)}${n}</li>`).join('')}</ul></div>`);
html('edu', EDU, ([a, b, c, i]) => `<li><span class="em">${icon(i)}</span><b>${a}</b><span>${b}</span><span>${c}</span></li>`);
// A seal for each one. The ring shows how much of it is done.
html('certs', CERTS, ([a, b, c, i, done = 1]) => `<li><span class="seal"><svg class="rib" viewBox="0 0 88 40" aria-hidden="true"><path d="M20 0h20L30 40l-9-9-12 3zM68 0H48l10 40 9-9 12 3z"/></svg><svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="46" pathLength="100" stroke-dasharray="${done * 100} 100"/></svg>${icon(i)}</span><b>${a}</b><span>${b}</span><span>${c}</span></li>`);

/* ---------- harbour lights ---------- */
$('lights').innerHTML = Array.from({ length: 46 }, (_, i) => { const x = (i * 131) % 1590; const y = 494 + (i * 29) % 46 + (x > 860 && x < 1260 ? 34 : 0); return `<rect x="${x}" y="${y}" width="5" height="7" opacity="${.5 + (i % 5) / 10}"/>`; }).join('');

/* ---------- aquaponics rig ---------- */
{
  // bed: water around the roots, 0 to 1. Roots need a soak, then air. Times are seconds of page time.
  const A = { bed: .1, lost: 0, auto: true, hold: false, phase: 'fill', t: 0, dry: 0, wet: 0, health: 1, leak: false, leakT: 0, off: false, mains: true, hand: 0, dead: false, told: '' };
  const SOAK = .7, AIR = .25, LIMIT = 5.5, trace = [];
  const tank = () => Math.max(0, .92 - A.bed * .34 - A.lost);
  const tell = (key, text) => { if (A.told !== key) { A.told = key; $('aqsay').textContent = text; } };
  const tom = (x, y) => `<g transform="translate(${x} ${y})"><circle r="9" fill="var(--red)"/><path d="M-6-7 0-4 6-7 2-11h-4z" fill="#2f7d55"/><circle cx="-3" cy="-2" r="2.4" fill="#fff" opacity=".45"/></g>`;
  const chi = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M-3 0c-3 12 0 26 6 34 1-12 2-24 2-34z" fill="${c}"/><path d="M-4 0h8l-2-6h-4z" fill="#2f7d55"/></g>`;
  const n = (v) => +v.toFixed(1);
  const lfl = (y, k, L) => `M0 ${n(-y)}Q${n(k * L * .45)} ${n(-y - L * .5)} ${n(k * L)} ${n(-y - L * .6)}Q${n(k * L * .6)} ${n(-y + L * .1)} 0 ${n(-y)}Z`;
  const pinnate = (h, from, gap, L, both) => { let d = '', s = 1; for (let y = from; y <= h - L * .6; y += gap, s = -s) for (const k of both ? [1, -1] : [s]) d += lfl(y, k, L); return d + `M0 ${-h}Q${n(-L * .4)} ${n(-h - L * .5)} 0 ${n(-h - L)}Q${n(L * .4)} ${n(-h - L * .5)} 0 ${-h}Z`; };
  const hang = (y, a, svg) => `<g transform="translate(0 ${-y}) rotate(${-a})">${svg}</g>`;
  const truss = '<path d="M0 0q5 8 2 16" stroke="#3d7a3a" stroke-width="2.5" fill="none"/>' + tom(-6, 22) + tom(8, 20) + tom(1, 34);
  const stem = (c, w, h) => `<path d="M0 0V${-h}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const RUFF = 'M0 0C-26-8-34-34-24-52Q-18-46-14-56Q-6-50 0-60Q6-50 14-56Q18-46 24-52C34-34 26-8 0 0Z';
  const GROW = [
    { x: 170, hue: -28, l: 12, parts: [[-58, .78], [-32, .92], [-10, 1], [12, .98], [34, .9], [58, .76]].map(([a, s]) => ({ a, s, d: RUFF, more: '<path fill="#0000001a" d="M0 0C26-8 34-34 24-52Q18-46 14-56Q6-50 0-60Z"/><path d="M0-4V-50" stroke="#ffffff73" stroke-width="3" fill="none"/>' })) },
    { x: 262, hue: 0, l: 0, parts: [[-64, 56], [-36, 92, 58], [0, 140, 98], [34, 96, 66], [62, 58]].map(([a, h, f]) => ({ a, s: 1, d: pinnate(h, 18, 17, 15, true), more: stem('#3d7a3a', 4, h) + (f ? hang(f, a, truss) : '') })) },
    { x: 352, hue: -6, l: 4, parts: [[-54, 64, 44, 'var(--red)'], [-22, 96, 66, '#3f9a3a'], [6, 106, 0], [32, 88, 58, 'var(--red)'], [58, 60, 0]].map(([a, h, f, c]) => ({ a, s: 1, d: pinnate(h, 22, 22, 26, false), more: stem('#2c6a3f', 4, h) + (f ? hang(f, a, chi(6, 0, c)) : '') })) },
    { x: 420, hue: -4, l: 4, parts: [[-34, 72], [-16, 86], [2, 90], [16, 76]].map(([a, h]) => ({ a, s: 1, d: pinnate(h, 34, 8, 9, true), more: stem('#4f8f3a', 2.2, h) })) },
  ];
  const PLANTS = [
    { x: 186, hue: 8, l: -5, d: 'M0 0C-44-18-44-86 0-96 44-86 44-18 0 0Z', half: 'M0 0C44-18 44-86 0-96Z', h: 96, leaves: [[-70, .7], [-38, .8], [-8, .86], [22, .82], [52, .74], [78, .62]] },
    { x: 290, hue: 0, l: 0, d: 'M0 0C-26-28-30-92 0-138 30-92 26-28 0 0Z', half: 'M0 0C30-28 26-92 0-138Z', h: 138, leaves: [[-58, .8], [-34, .95], [-12, 1.05], [12, 1.08], [34, .96], [58, .82]], fruit: [[-34, -62], [-22, -76], [30, -86], [40, -70], [4, -110]].map(([x, y]) => tom(x, y)).join('') },
    { x: 392, hue: -12, l: 3, d: 'M0 0C-14-30-16-70 0-100 16-70 14-30 0 0Z', half: 'M0 0C16-30 14-70 0-100Z', h: 100, leaves: [[-44, .7], [-24, .82], [-6, .9], [14, .86], [32, .78], [48, .66]], fruit: chi(-22, -54, 'var(--red)') + chi(18, -62, 'var(--red)') + chi(2, -80, '#f08a3c') },
  ];
  const leaves = GROW.flatMap((p) => p.parts.map((q) => ({ ...q, x: p.x, hue: p.hue, l: p.l })));
  const fruits = [];
  $('plant').innerHTML = leaves.map(({ d, more }) => `<g><path class="lf" d="${d}"/>${more}</g>`).join('');
  const FISH = [[196, .6, 1, ''], [392, .4, -1, ' scale(-1 1)'], [338, .85, 1, ' scale(.7)']], fishG = [...document.querySelectorAll('#rig .fish>g')], fy = [446, 432, 460]; let mood = 1;
  const lf = [...$('plant').children].slice(0, leaves.length), fr = [...$('plant').children].slice(leaves.length);
  $('peb').innerHTML = Array.from({ length: 60 }, (_, i) => `<circle cx="${124 + (i * 61) % 336}" cy="${210 + (i * 37) % 106}" r="${3 + (i * 5) % 5}" fill="var(--grain)" opacity=".55"/>`).join('');

  function step(dt) {
    let open = false;
    if (A.auto && !A.off) {
      A.t += dt;
      if (A.phase === 'fill') { open = true; if (A.bed >= .9) { A.phase = 'soak'; A.t = 0; } }
      else if (A.phase === 'soak') { if (A.t > .9) A.phase = 'drain'; }
      else if (A.phase === 'drain') { if (A.bed <= .06) { A.phase = 'air'; A.t = 0; } }
      else if (A.t > 1.1) A.phase = 'fill';
    } else open = A.hold && !A.off;
    if (open && tank() > .04) A.bed += dt / 2.6; else if (!(A.auto && A.phase === 'soak' && !A.off)) A.bed -= dt / 3.6;
    const over = A.bed > 1; if (over) A.lost += dt * .06;
    A.bed = Math.min(1.03, Math.max(0, A.bed)); A.open = open;
    if (A.leak && !A.off) { A.leakT += dt; A.lost += dt * .1; if (A.auto && A.leakT > 1.7) { A.off = true; tell('trip', 'The level fell with no reason to, so the controller called it a leak and cut the main relay. Nothing floods while nobody is home.'); } }
    A.dry = A.bed > SOAK ? 0 : A.dry + dt; A.wet = A.bed < AIR ? 0 : A.wet + dt;
    if (!A.off) A.health += dt * (over ? -.16 : A.dry > LIMIT || A.wet > LIMIT ? -.12 : .13);
    A.health = Math.min(1, Math.max(0, A.health));
    if (!A.auto && !A.dead) {
      A.hand += dt;
      if (A.health <= 0) { A.dead = true; tell('dead', `You lost it after ${Math.round(A.hand)} seconds. The Arduino does this all night. Switch it back on.`); }
      else if (A.off) tell('dark', 'The main relay is off. Fix the leak first.');
      else if (tank() < .05) tell('empty', 'The tank ran dry, because nobody was watching the level.');
      else if (over) tell('over', 'Too much. It is spilling over the side. Let go.');
      else if (A.dry > LIMIT) tell('dry', 'The roots are drying out. Run the pump.');
      else if (A.wet > LIMIT) tell('wet', 'The roots are drowning. Let it drain right down.');
      else if (A.bed > SOAK) tell('good', 'Good soak. Now let go so they can breathe.');
      else if (A.bed < AIR && A.hand > 1) tell('air', 'Breathing. Fill it again before they dry out.');
    }
    trace.push([Math.min(A.bed, 1), A.auto]); if (trace.length > 1300) trace.shift();
  }
  function draw() {
    const w = 1 - A.health, L = tank();
    leaves.forEach(({ a, s, x, hue, l }, i) => { const dir = a < 0 ? -1 : 1, ang = a + dir * w * (a ? 52 : 74); lf[i].setAttribute('transform', `translate(${x} 200) rotate(${ang.toFixed(1)}) scale(${(s * (1 - w * .18)).toFixed(3)} ${(s * (1 - w * .22)).toFixed(3)})`); lf[i].firstChild.setAttribute('fill', `hsl(${(142 + hue - w * 100).toFixed(0)} ${(46 - w * 8).toFixed(0)}% ${(i % 2 ? 40 : 33) + l + w * 4}%)`); });
    fr.forEach((g, k) => g.setAttribute('transform', `translate(${fruits[k].x} ${(200 + w * 22).toFixed(1)}) scale(${(1 - w * .2).toFixed(3)})`));
    $('bedw').setAttribute('y', 318 - A.bed * 112); $('tankw').setAttribute('y', 474 - L * 108);
    const top = 474 - L * 108, want = Math.max(-1, Math.min(1, 1 - (1 - A.health) * 1.8 - (A.leak && !A.off ? .8 : 0) - (A.off ? .4 : 0) - Math.max(0, .35 - L) * 5));
    mood += (want - mood) * .06;
    fishG.forEach((g, i) => { const [x, f, dir, s] = FISH[i], k = Math.min(1, Math.max(0, f - mood * .3)), y = Math.min(462, top + 14 + k * Math.max(0, 462 - top - 14)); fy[i] += (y - fy[i]) * .08; g.setAttribute('transform', `translate(${x} ${fy[i].toFixed(1)}) rotate(${(-mood * 9 * dir).toFixed(1)})${s}`); g.querySelector('.mouth')?.setAttribute('d', `M8 4q3 ${(mood * 3).toFixed(2)} 6 0`); });
    $('ping').setAttribute('d', `M290 376V${(474 - L * 108).toFixed(0)}`);
    $('up').classList.toggle('on', !!A.open && L > .04); $('upw').classList.toggle('on', !!A.open && L > .04); $('drip').classList.toggle('on', !A.open && A.bed > .03 && !(A.auto && A.phase === 'soak')); $('seep').classList.toggle('on', A.bed > .08);
    A.spin = ((A.spin || 0) + (A.open && L > .04 ? 14 : 0)) % 360; $('wheel').setAttribute('transform', `rotate(${A.spin} 524 262)`); $('pled').setAttribute('fill', A.open && L > .04 ? '#7dffa9' : '#06343a');
    const spill = A.leak && !A.off && L > .02; $('spray').style.display = spill ? '' : 'none';
    if (spill && !calm) $('spray').setAttribute('transform', `translate(${Math.random() * 6} ${Math.random() * 8})`);
    $('puddle').setAttribute('rx', Math.min(74, A.leak ? 20 + A.leakT * 16 : 0));
    [A.open ? 'on' : '', A.mains && !A.off ? 'on' : '', !A.mains && !A.off ? 'on' : '', A.off ? 'hot' : 'on'].forEach((c, i) => ($('lamps').children[i].className = c));
    const cv = $('paper'), c = cv.getContext('2d'), r = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight; if (!W) return;
    if (cv.width !== Math.round(W * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
    c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, W, H);
    const Y = (v) => H - 12 - v * (H - 24);
    c.fillStyle = '#0d667026'; c.fillRect(0, 0, W, Y(SOAK)); c.fillRect(0, Y(AIR), W, H);
    c.fillStyle = '#062f36'; c.font = '600 14px "Instrument Sans",sans-serif'; c.fillText('soak', 10, 18); c.fillText('air', 10, H - 8);
    c.lineWidth = 3; c.lineJoin = 'round'; const x0 = W - 14, n = trace.length, px = (W - 66) / 1300;
    for (let i = n - 1, prev; i > 0; i--) { const x = x0 - (n - 1 - i) * px; if (x < 52) break; const [v, au] = trace[i]; if (au !== prev) { if (prev !== undefined) { c.lineTo(x, Y(v)); c.stroke(); } c.beginPath(); c.moveTo(x, Y(v)); c.strokeStyle = au ? '#0d6670' : '#d8321f'; prev = au; } else c.lineTo(x, Y(v)); if (i === 1 || x - px < 52) c.stroke(); }
    const y = Y(trace[n - 1][0]); c.fillStyle = '#d8321f'; c.beginPath(); c.moveTo(x0, y); c.lineTo(W, y - 8); c.lineTo(W, y + 8); c.fill();
  }
  let running = !calm, seen = false, live = false, last = 0;
  const loop = (t) => { if (!seen || !running) { live = false; return; } let dt = Math.min((t - last) / 1000, .1); last = t; for (; dt > 0; dt -= 1 / 60) step(Math.min(dt, 1 / 60)); draw(); requestAnimationFrame(loop); };
  const wake = () => { running = true; if (seen && !live) { live = true; last = performance.now(); requestAnimationFrame(loop); } };
  const labels = () => { $('ard').setAttribute('aria-pressed', A.auto); $('ard').textContent = A.auto ? 'Arduino on' : 'Arduino off'; $('leak').setAttribute('aria-pressed', A.leak); $('leak').textContent = A.leak ? 'Fix the leak' : 'Spring a leak'; $('mains').setAttribute('aria-pressed', !A.mains); $('mains').textContent = A.mains ? 'Cut the mains' : 'Restore the mains'; };
  const manual = () => { if (!A.auto) return; A.auto = false; A.hand = A.dry = A.wet = 0; A.dead = false; tell('take', 'You have the pump. Fill to soak the roots, then let go.'); labels(); };
  const press = (on) => { if (on) manual(); A.hold = on; $('valve').classList.toggle('down', on); wake(); };
  $('valve').onpointerdown = (e) => { if (e.button) return; try { $('valve').setPointerCapture(e.pointerId); } catch {} press(true); };
  $('valve').onpointerup = $('valve').onpointercancel = $('valve').onblur = () => A.hold && press(false);
  $('valve').oncontextmenu = (e) => e.preventDefault();
  $('valve').onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) press(true); } };
  $('valve').onkeyup = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(false); } };
  $('ard').onclick = () => {
    if (A.auto) manual();
    else { const s = Math.round(A.hand); A.auto = true; A.phase = A.bed > .5 ? 'drain' : 'fill'; A.dry = A.wet = 0; if (!A.leak) A.lost = 0; A.health = Math.max(.12, A.health); tell('back' + s, A.leak ? 'The Arduino is back, and checking the level.' : `The Arduino has it again. You ran it for ${s} seconds. Watch the plant come back.`); labels(); }
    wake();
  };
  $('leak').onclick = () => { A.leak = !A.leak; A.leakT = 0; if (A.leak) tell('leak', A.auto ? 'A hose has split. Watch the level sensor.' : 'A hose has split, and you are the only one watching.'); else { A.off = false; A.lost = 0; A.dry = A.wet = 0; tell('fixed', 'Hose fixed, tank topped up, relay back on.'); } labels(); wake(); };
  $('mains').onclick = () => { A.mains = !A.mains; tell('mains' + A.mains, A.mains ? 'Mains back.' : 'Mains off. Solar keeps the motors and sensors running, so the plant never notices.'); labels(); wake(); };
  for (let i = 0; i < 1300; i++) step(1 / 60);
  tell('start', 'The Arduino is running it: soak, drain, breathe, repeat.'); labels(); draw();
  const ao = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && running) wake(); if (!seen && !A.auto) { A.hold = false; $('ard').click(); } }); ao.observe($('rig'));
  const so = new ResizeObserver(draw); so.observe($('paper'));
}

/* ---------- FM radio ---------- */
{
  const STATION = 98.3, cv = $('scope'), c = cv.getContext('2d'); let audio, on = false, ph = 0;
  const signal = () => { const off = Math.abs($('mhz').value - STATION), d = +$('dist').value; return Math.max(0, 1 - (off / 1.1) ** 2) * (d <= 30 ? 1 : Math.max(0, 1 - (d - 30) / 70)); };
  function draw() {
    const r = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
    if (cv.width !== Math.round(w * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
    c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h);
    const s = signal(), f = +$('mhz').value, X = (m) => 18 + ((m - 88) / 20) * (w - 36);
    c.strokeStyle = c.fillStyle = '#062f36'; c.lineWidth = 1.5; c.font = '600 14px "Instrument Sans",sans-serif'; c.textAlign = 'center';
    for (let m = 88; m <= 108; m++) { c.beginPath(); c.moveTo(X(m), h - 12); c.lineTo(X(m), h - (m % 4 ? 20 : 27)); c.stroke(); if (m % 4 === 0) c.fillText(m, X(m), h - 33); }
    c.fillStyle = '#d8321f'; c.fillRect(X(f) - 2, h - 60, 4, 54);
    c.beginPath(); c.lineWidth = 2.5; const mid = (h - 56) / 2, amp = mid - 14;
    for (let x = 0; x <= w; x += 2) { const env = .62 + .38 * Math.sin(x / 46 + ph * .7), y = mid + amp * (s * env * Math.sin(x / 9 + ph * 3) + (1 - s) * (Math.random() * 1.5 - .75)); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  }
  function sound() { if (!audio) return; const s = signal(), t = audio.ctx.currentTime; audio.noise.gain.setTargetAtTime(on ? (1 - s) * .035 : 0, t, .05); audio.tone.gain.setTargetAtTime(on ? s * .055 : 0, t, .05); }
  function change() {
    const s = signal(), d = +$('dist').value, off = STATION - $('mhz').value;
    $('mhz-o').textContent = (+$('mhz').value).toFixed(1); $('dist-o').textContent = d;
    $('fmsay').textContent = s > .85 ? 'Clear. That is the transmitter.' : Math.abs(off) < .6 && d > 30 ? (d >= 100 ? 'Gone. You are past its 100 m range.' : 'Fading. Speech is clear to about 30 m and gone by about 100.') : s > .15 ? `Close. Nudge ${off > 0 ? 'up' : 'down'} a little.` : `Just static. Try ${off > 0 ? 'higher' : 'lower'}.`;
    sound(); draw();
  }
  $('mhz').oninput = $('dist').oninput = change;
  $('snd').onclick = () => {
    try {
      if (!audio) {
        const ctx = new (window.AudioContext || webkitAudioContext)(), buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), dt = buf.getChannelData(0);
        for (let i = 0; i < dt.length; i++) dt[i] = Math.random() * 2 - 1;
        const n = ctx.createBufferSource(), ng = ctx.createGain(), o = ctx.createOscillator(), og = ctx.createGain(); n.buffer = buf; n.loop = true; o.type = 'triangle'; ng.gain.value = og.gain.value = 0;
        n.connect(ng).connect(ctx.destination); o.connect(og).connect(ctx.destination); n.start(); o.start();
        const tune = [392, 440, 523, 659, 587, 523, 440, 523]; let k = 0; setInterval(() => o.frequency.setTargetAtTime(tune[k++ % 8], ctx.currentTime, .012), 270);
        audio = { ctx, noise: ng, tone: og };
      }
      audio.ctx.resume(); on = !on; $('snd').setAttribute('aria-pressed', on); $('snd').textContent = on ? 'Turn the sound off' : 'Turn the sound on'; sound();
    } catch { $('fmsay').textContent = 'This browser will not play sound here.'; }
  };
  change();
  const ro = new ResizeObserver(draw); ro.observe(cv);
  let vis = false; const loop = () => { if (!vis) return; ph += .05; draw(); requestAnimationFrame(loop); };
  if (!calm) { const vo = new IntersectionObserver(([e]) => { const was = vis; vis = e.isIntersecting; if (vis && !was) loop(); if (!vis && on) $('snd').click(); }); vo.observe(cv); }
}

/* ---------- tabs ---------- */
{
  const pick = (tab) => {
    const all = [...tab.parentNode.children], from = all.findIndex((t) => t.getAttribute('aria-selected') === 'true'), to = all.indexOf(tab); if (from === to) return;
    all.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $(t.getAttribute('aria-controls')).hidden = !on; });
    if (!calm) gsap.fromTo($(tab.getAttribute('aria-controls')), { opacity: 0, x: to > from ? 60 : -60 }, { opacity: 1, x: 0, duration: .5, ease: 'power3.out', clearProps: 'transform,opacity' });
    dispatchEvent(new Event('tab')); // motion.js measures the page again
  };
  document.querySelectorAll('[role=tablist]').forEach((l) => {
    l.onclick = (e) => { const t = e.target.closest('[role=tab]'); if (t) pick(t); };
    l.onkeydown = (e) => {
      const all = [...l.children], i = all.indexOf(e.target), n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: all.length - 1 }[e.key]; if (n === undefined || i < 0) return;
      e.preventDefault(); const t = all[(n + all.length) % all.length]; pick(t); t.focus();
    };
  });
  // A link can name the tab it is about.
  document.addEventListener('click', (e) => { const t = e.target.closest('a[data-tab]')?.dataset.tab; if (t) pick($(t)); });
  // Pictures on a closed tab would only start to load when it opens.
  addEventListener('load', () => $('p-app').querySelectorAll('img').forEach((i) => (i.loading = 'eager')));
}

/* ---------- hiring ticket ---------- */
{
  const ROLES = [
    ['support', 'IT support', 'an IT support role', [
      ['Remote support, around the clock', 'Phone, chat, email and tickets for overseas hosting clients at Poornam (Bobcares), on Linux and Windows.'],
      ['Second line, not just first', 'Fixed what L1 could not at Keralavision, over AnyDesk and TeamViewer and to agreed SLAs, then wrote it up for the knowledge base.'],
      ['Face to face too', 'Trained new starters at Keralavision, and serves customers at Domino’s in Upper Hutt now.']], '#it', 'See both support jobs', 'jt-1'],
    ['network', 'Networks', 'a network or NOC role', [
      ['L2 NOC engineer on a live ISP', 'November 2017 to June 2019 at Keralavision Broadband, on a 24/7 roster.'],
      ['Carrier faults, start to finish', 'Raised and chased leased-line tickets with Jio, Airtel, Vodafone and Powertel to SLA.'],
      ['Hands on the kit', 'VLANs, monitoring, load balancing, DNS servers, and Huawei GPON OLTs and ONTs.']], '#it', 'See the NOC job', 'jt-2'],
    ['servers', 'Servers', 'a systems or server role', [
      ['Linux and Windows servers for clients', 'Hardened, patched and tuned them at Poornam, and traced each fault to its cause with the client.'],
      ['Builds and migrations', 'Set up VPS and dedicated servers, and moved whole accounts and servers by hand with cPanel and WHM.'],
      ['Runs his own', 'JobFinder is live on a Linux server he looks after, with Docker on a Raspberry Pi beside it.']], '#work', 'See JobFinder'],
    ['security', 'Security', 'a cyber security role', [
      ['Master’s with Merit', 'Master of Information Technology (Cyber Security specialisation), Whitecliffe College, Wellington. A grades in both security papers.'],
      ['Original testing', 'Compared four car-key defences across seven attacks, and reported where his own design still fails.'],
      ['Has done the operations side', 'Server hardening and 24/7 fault handling before the degree.']], '#car', 'Try to beat the car demo'],
    ['web', 'Web', 'a web developer role', [
      ['Four years of client sites', 'Freelance from 2021 to 2025: scoped with the client, built, tested, launched and looked after.'],
      ['A full application of his own', 'JobFinder: React, TypeScript and Express, with 72 API routes and 226 automated tests.'],
      ['Knows design too', 'Google UX Design Professional Certificate, all seven courses.']], '#work', 'See JobFinder'],
  ];
  $('punch').append(...ROLES.map(([id, name], i) => el('label', {}, el('input', { type: 'radio', name: 'role', id: 'role-' + id, value: id, checked: !i }), el('i'), el('span', { textContent: name }))));
  const role = () => ROLES.find((r) => $('role-' + r[0]).checked);
  const show = () => {
    const [, , , list, href, link, tab = ''] = role(), what = role()[2];
    $('b-role').textContent = `Kironraj Odatt, for ${what}`;
    $('b-list').replaceChildren(...list.map(([a, b]) => el('li', {}, el('b', { textContent: a }), b)));
    Object.assign($('b-link'), { href, textContent: link }); $('b-link').dataset.tab = tab; $('fwdsay').textContent = '';
  };
  $('punch').onchange = show; show();
  $('fwd').onclick = async () => {
    const [, , what, list] = role();
    const text = [`Kironraj Odatt, for ${what}`, '', ...list.map(([a, b]) => `- ${a}. ${b}`), '', 'Open work visa, no sponsorship needed. One week’s notice. Lives in Upper Hutt, with a car and a full NZ licence. Happy with shifts and on call.', '', `contact@kironraj.com, ${PHONE}`, 'Résumé: https://kironraj.com/resume.pdf'].join('\n');
    $('fwdsay').textContent = (await copy(text)) ? 'Copied. Paste it into an email or a chat.' : 'Your browser blocked copying. The résumé link has the same details.';
  };
}

/* ---------- terminal ---------- */
{
  const out = $('tbody'), inp = $('cmd'), past = []; let at = 0;
  const p = (t = '', c = '') => { out.append(el('div', { className: c, textContent: t || ' ' })); };
  const link = (t, u) => out.append(el('div', {}, el('a', { href: u, textContent: t })));
  const jobs = (l) => l.forEach((j) => { p(j.role, 'c'); p('  ' + j.org + ', ' + j.when, 'd'); });
  const go = (id, t) => { p(t, 'd'); glide(id); };
  const C = {
    help: () => { p('whoami  about  experience  education  certs  projects  skills', 'c'); p('contact  resume  hire  traceroute  date  echo  clear', 'c'); p('Tab completes, up and down arrows recall.', 'd'); },
    whoami: () => { p('Kironraj Odatt Peringode'); p('Cyber security graduate, network and Linux support engineer, web developer', 'd'); },
    about: () => p('Master of Information Technology (Cyber Security specialisation), with Merit, Whitecliffe College, Wellington. Before that: a NOC, a hosting support floor and four years of client websites. Open work visa, one week’s notice.'),
    experience: () => { jobs(JOBS); jobs(LOCAL); },
    education: () => EDU.forEach(([a, b, c]) => { p(a, 'c'); p('  ' + b + ', ' + c, 'd'); }),
    certs: () => CERTS.forEach(([a, b, c]) => { p(a, 'c'); p('  ' + b + ', ' + c, 'd'); }),
    projects: () => { link('Replay Attack Prevention in Smart Car IoT Systems', '#car'); link('JobFinder', 'https://github.com/KIRONRAJ/JobFinder'); link('Intelligent Aqua Farms', '/Projects/INTELLIGENT%20AQUA%20FARMS.pdf'); link('Wireless hearing assistance', '/Projects/WIRELESS%20HEARING%20ASSISTANCE.pdf'); },
    skills: () => document.querySelectorAll('.know>div').forEach((d) => { p(d.children[0].textContent, 'c'); p('  ' + [...d.querySelectorAll('li')].map((l) => l.textContent.trim()).join(', '), 'd'); }),
    contact: () => { link('contact@kironraj.com', 'mailto:contact@kironraj.com'); link('linkedin.com/in/kironrajop', 'https://linkedin.com/in/kironrajop'); link('github.com/KIRONRAJ', 'https://github.com/KIRONRAJ'); },
    resume: () => link('Open resume.pdf', '/resume.pdf'),
    hire: () => go('hiring', 'Opening the short version.'),
    traceroute: async () => { p('traceroute to kironraj, 5 hops max', 'd'); for (const h of ['1  thrissur.in      electronics degree', '2  keralavision     L2 NOC, 24/7', '3  poornam.kochi    Linux and Windows servers', '4  freelance        client websites', '5  wellington.nz    Master’s with Merit. Reached.']) { await wait(320); p(h); out.scrollTop = 1e6; } },
    date: () => p(new Date().toString()), ls: () => p('about  certs  contact  education  experience  projects  resume.pdf  skills'), pwd: () => p('/home/visitor'),
    sudo: () => p('visitor is not in the sudoers file. Good try.', 'e'), clear: () => out.replaceChildren(),
  };
  const run = async (line) => {
    const t = line.trim(); p('visitor@kironraj:~$ ' + t, 'd'); if (!t) return; past.push(t); at = past.length;
    const [k, ...a] = t.split(/\s+/), key = { cv: 'resume', exp: 'experience', edu: 'education', socials: 'contact', neofetch: 'whoami', cls: 'clear' }[k.toLowerCase()] || k.toLowerCase();
    if (key === 'echo') p(a.join(' ')); else if (Object.hasOwn(C, key)) await C[key](); else p(`${k}: command not found. Try help.`, 'e');
    out.scrollTop = 1e6;
  };
  $('tform').onsubmit = (e) => { e.preventDefault(); const v = inp.value; inp.value = ''; run(v); };
  inp.onkeydown = (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); at = Math.max(0, Math.min(past.length, at + (e.key === 'ArrowUp' ? -1 : 1))); inp.value = past[at] || ''; }
    if (e.key === 'Tab' && inp.value) { const m = Object.keys(C).find((c) => c.startsWith(inp.value.toLowerCase())); if (m && m !== inp.value) { e.preventDefault(); inp.value = m; } }
  };
  $('chips').append(...['whoami', 'experience', 'projects', 'traceroute', 'resume', 'help', 'clear'].map((c) => el('button', { type: 'button', textContent: c, onclick: () => run(c) })));
  p('Same person, fewer pictures. Type help, or tap a command.'); p(); run('whoami'); out.scrollTop = 0; past.length = at = 0;
}

/* ---------- short version ---------- */
{
  const box = $('sv'), want = ['Linux servers', 'Windows servers', 'VLANs', 'Network monitoring', 'Hardening and patching', 'cPanel and WHM', 'Ticketing and SLAs', 'JavaScript, jQuery, AJAX', 'React', 'TypeScript', 'Python', 'AI coding agents'];
  $('sv-skills').append(...want.map((t) => [...document.querySelectorAll('#know li')].find((l) => l.textContent.trim() === t).cloneNode(true)));
  $('sv-facts').append(...[...document.querySelectorAll('.stub>div')].map((n) => n.cloneNode(true)));
  const open = () => { box.showModal(); box.scrollTop = 0; window.lenis?.stop(); };
  $('short').onclick = open; box.onclose = () => window.lenis?.start();
  box.onclick = (e) => { if (e.target === box) box.close(); }; // a click outside it. Never return false here: that cancels the Close button and every link inside
  if (location.hash === '#short') addEventListener('load', open); // so the link can be sent to someone
}

/* ---------- contact ---------- */
document.querySelectorAll('.ph').forEach((b) => (b.onclick = () => { const a = el('a', { href: 'tel:' + PHONE.replaceAll(' ', ''), className: b.className, innerHTML: b.innerHTML }); a.querySelector('.n').textContent = PHONE; b.replaceWith(a); a.focus(); }));
$('copy').onclick = async () => { $('copy').textContent = (await copy('contact@kironraj.com')) ? 'Copied' : 'Select it to copy'; setTimeout(() => ($('copy').textContent = 'Copy'), 2200); };
// Netlify form "contact", the same one the previous version uses, so both arrive in one inbox.
$('mform').onsubmit = async (e) => {
  e.preventDefault();
  const f = e.target, b = f.querySelector('button'), say = (t) => ($('fsay').textContent = t);
  b.disabled = true; say('Sending.');
  try {
    const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(f)).toString() });
    if (!r.ok) throw 0;
    f.reset(); say('Sent. I will reply by email.');
  } catch { say('That did not send. Please email contact@kironraj.com.'); }
  b.disabled = false;
};

/* ---------- extras ---------- */
// Right click and the view-source keys get a polite refusal. It is a joke about the project above: nothing sent to a browser can be hidden.
{
  const menu = $('ctx'), LINES = ['That number is already crossed off. Try one of these instead.', 'Same request, same answer. This page keeps a list too.', 'Third time. The good parts are on my GitHub.'];
  let tries = 0;
  const refuse = (x, y) => {
    $('ctx-say').textContent = LINES[Math.min(tries++, 2)]; menu.showPopover();
    menu.style.left = Math.max(8, Math.min(x, innerWidth - menu.offsetWidth - 8)) + 'px'; menu.style.top = Math.max(8, Math.min(y, innerHeight - menu.offsetHeight - 8)) + 'px';
    menu.querySelector('button').focus({ preventScroll: true, focusVisible: false });
  };
  if (menu.showPopover) {
    addEventListener('contextmenu', (e) => {
      if (e.shiftKey || e.pointerType === 'touch' || e.pointerType === 'pen' || String(getSelection()) || e.target.closest('a,input,textarea')) return; // normal menu where people need it
      e.preventDefault(); refuse(e.clientX, e.clientY);
    });
    addEventListener('keydown', (e) => { const k = e.key.toLowerCase(), c = e.ctrlKey || e.metaKey; if (k === 'f12' || (c && k === 'u' && !e.shiftKey) || (c && (e.shiftKey || e.altKey) && 'ijc'.includes(k))) { e.preventDefault(); refuse(innerWidth / 2 - 118, innerHeight / 2 - 120); } });
    addEventListener('wheel', () => menu.matches(':popover-open') && menu.hidePopover(), { passive: true });
    menu.onclick = async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.do === 'mail') { b.textContent = (await copy('contact@kironraj.com')) ? 'Copied' : 'contact@kironraj.com'; setTimeout(() => { menu.hidePopover(); b.textContent = 'Copy my email'; }, 1100); return; }
      menu.hidePopover(); glide(b.dataset.do);
    };
    menu.onkeydown = (e) => { const l = [...menu.querySelectorAll('button')], i = l.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); l[(i + d + l.length) % l.length].focus(); } };
  }
}
// The browser tab notices when you leave.
{ const name = document.title; document.addEventListener('visibilitychange', () => { document.title = document.hidden ? 'You left the car unlocked' : name; }); }
}
