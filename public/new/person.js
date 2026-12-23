// The person in every scene: the head is the mascot from Job Search HQ, the body is drawn to match it.
// Drawn facing left, 120 wide, feet at 210. Colours are CSS variables on .man, so one drawing wears every outfit.
{
const INK = '#1d1411';
// Every limb is an ink layer under a colour layer, so the outline stays clean where two parts meet at a joint.
const ink = (d, w = 4.4) => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const fill = (d, c) => `<path d="${d}" fill="var(--${c})"/><path d="${d}" fill="url(#vol)"/>`;
const line = (d, w = 1.6, o = .55) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const g = (c, ...s) => `<g class="${c}">${s.join('')}</g>`;

/* ---------- the head ---------- */
const FACES = ['left', 'down', 'up', 'wow', 'sleep', 'happy', 'smile'], CELL = 250;
const HEAD = `<svg class="face" x="11.600" y="-7" width="100" height="98" viewBox="0 0 ${CELL} 245"><image href="/new/kiron-heads.webp" width="${CELL * FACES.length}" height="245"/></svg>`;
window.face = (n, name) => n.querySelectorAll('.face image').forEach((i) => i.setAttribute('x', -CELL * FACES.indexOf(name)));

// Crying: drawn over the 'sleep' face, in that picture's own pixels. Shown by the class "cry".
const stream = (d) => `<path d="${d}" fill="none" stroke="#1f6f9e" stroke-width="17" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#8fdcff" stroke-width="12" stroke-linecap="round"/><path class="flow" d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="7 15"/>`;
const drop = (x, y, c) => `<g transform="translate(${x} ${y})"><path class="dr ${c}" d="M0-11C6-3 8 1 8 5a8 8 0 0 1-16 0c0-4 2-8 8-16z" fill="#8fdcff" stroke="#1f6f9e" stroke-width="2.600"/></g>`;
window.TEARS = g('tears', `<path d="M102 187c-4-19 8-24 22-24s26 5 22 24c-1 7-10 3-22 3s-21 4-22-3z" fill="#4a1512" stroke="${INK}" stroke-width="3.400"/><path d="M109 171c8-4 22-4 30 0l-1 5h-28z" fill="#fff"/><path d="M111 188c3-9 23-9 26 0-8-2-18-2-26 0z" fill="#d9625a"/>`,
  stream('M85 144C80 158 76 172 78 190'), stream('M160 141c5 14 9 28 7 47'), drop(66, 150, 'l'), drop(180, 147, 'r'), drop(62, 166, 'l b'), drop(184, 163, 'r b'));

/* ---------- the body ---------- */
const UP = 'M50.500 87a11.500 11.500 0 0 1 23 0c.4 7-1 12-1.800 17a9.400 9.400 0 0 1-18.700 0c-1.200-5-2.700-10-2.500-17z';
const FORE = 'M53 103a9.300 9.300 0 0 1 18.600 0c.2 8-1.600 14-2.400 21H55.200c-.6-7-2.700-13-2.200-21z';
const HAND = 'M56 124h12.500c3.200 3.500 4.200 9 2 13.200-2.400 4.300-11.400 4.600-14.300.6-2-2.800-2-6-1.200-8.800-2.800 1.200-5.400.6-5-1.800.4-2 3.600-1.600 6-3.200z';
const CUFF = 'M54.500 120.500h15.200a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H54.500a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z';
const THIGH = 'M46.500 118a13.300 13.300 0 0 1 26.600 0c0 14-3.400 28-4 41a9.800 9.800 0 0 1-19.600 0c-.4-13-3-27-3-41z';
const SHIN = 'M49.400 158a9.800 9.800 0 0 1 19.600 0c.6 14-.6 26-1 38.500H50.200c0-12-1.400-24.500-.8-38.500z';
const TURN = 'M48.600 191.500h20.800v6.500H48.600z';
const SHOE = 'M50 196h18.500c1.800 3.600 2.400 6.500 2 10H31.500c-1.800-5.600 1.400-9 6.800-10 4.700-.8 8.700.6 11.700 0z';
const SOLE = 'M30.600 204.500h40.200v2.900a3 3 0 0 1-3 3H34.600a4 4 0 0 1-4-4z';
const BODY = 'M51 79c-8 1.600-12.600 6-13.400 14.500-.8 9 .9 17 .6 25-.1 4-.6 7-.4 9.500 14 5 32 5 46.400 0 .4-3-.4-6-.4-10 0-9 2.200-16 1.200-25-1-8.500-5.400-12.600-13-14z';
const HEM = 'M37.600 124.500c14 5 33 5 46.800 0l.5 6.300c-14 5.200-34 5.200-47.800 0z';
const HOODB = 'M56 74c12-8 34-7 38 4 2.600 9-7 15.500-18 16.500-13 1-28-5-33-14.500 2-3 7-4 13-6z';
const arm = (s, end = '') => { const S = s === 'F' ? '' : '2', a = 'fa' + S, f = 'fore' + s;
  return g('arm' + s, g(f, ink(FORE), ink(HAND), ink(CUFF)), ink(UP), g(f, fill(HAND, 'sk' + S), line('M60.500 138.500v-3.500M64.500 139v-4', 1.3, .4), fill(FORE, a), g('rib', fill(CUFF, a), line('M57.500 122.500v3M61 122.500v3M64.500 122.500v3M68 122.500v3', 1.1, .35)), end), fill(UP, 'sl' + S), g('fold', line('M54.500 103.500q5 1.800 8.500-.3M56 107q3.500 1 6-.4', 1.3, .35))); };
const leg = (s) => { const S = s === 'F' ? '' : '2', t = 'tr' + S, f = 'shin' + s;
  return g('leg' + s, g(f, ink(SHIN), g('shoe', ink(SHOE), ink(SOLE))), ink(THIGH), g(f, g('shoe', fill(SHOE, 'sh' + S), `<path d="M31.200 206c-1.200-4 .4-7 4-8.700 2 2.200 2.600 5.200 2.400 8.700z" fill="var(--ac)"/>`, line('M44.500 197.500l4 3.600M49 196.800l3.600 3.600', 1.6, .6), `<path d="${SOLE}" fill="var(--so,#fff)"/>`, line('M31 206.500h39.500', 1.2, .3)), fill(SHIN, t), fill(TURN, t), line('M49 192h20', 1.4, .5)), fill(THIGH, t), line('M52.500 160q5 1.600 8.500-.6M53.500 164q4 .8 6-.6', 1.3, .35)); };
const PROP = g('prop', `<path d="M57 134h10.500a3 3 0 0 1 3 3v15a5 5 0 0 1-5 5h-6.500a5 5 0 0 1-5-5v-15a3 3 0 0 1 3-3z" fill="#26343a" stroke="${INK}" stroke-width="2"/><circle cx="62.300" cy="142" r="3.300" fill="var(--lemon)"/><path d="M59 149.500h6.500" stroke="#8fa3a6" stroke-width="2" stroke-linecap="round"/>`);
const BAG = g('bag', `<g transform="translate(-20 0)"><path d="M61 134l6 14M61 134l22 14" fill="none" stroke="${INK}" stroke-width="2.600"/><path d="M59 147h34l3 37H56z" fill="#ffd45e" stroke="${INK}" stroke-width="2.600" stroke-linejoin="round"/><path d="M59 147h34l3 37H56z" fill="url(#vol)"/><path d="M69 164h14" stroke="${INK}" stroke-width="2.600" stroke-linecap="round" opacity=".6"/></g>`);
// Three-quarter view: the near limbs sit further back and the far ones show in front of the chest and behind the legs.
const at = (x, y, s) => `<g transform="translate(${x} ${y})">${s}</g>`;
window.MAN = at(-13, 4, arm('B', BAG)) + at(7, 0, leg('B')) + at(-4, 0, leg('F'))
  + g('torso', ink(BODY), ink(HEM), fill(BODY, 'bd'), g('hoodie', `<path d="M40.500 122c.5-7 3-11 7.500-12.500h17c5 1.500 8 6 9 13" fill="none" stroke="${INK}" stroke-width="1.600" opacity=".45"/>`), fill(HEM, 'bd'), line('M38 125.500c14 4.800 32.500 4.800 46 0', 1.4, .5), line('M44 128.800v3M50 130.200v3M56 130.900v3M62 131v3M68 130.600v3M74 129.600v3M80 128v3', 1.1, .3)
    , g('hoodie', ink(HOODB), fill(HOODB, 'bd'), line('M72 91c8-1 15-5 16-11', 1.4, .4)))
  + g('head', HEAD)
  + g('hoodie', `<path d="M47.500 79.500 60.800 88 76.500 78.500" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M47.500 79.500 60.800 88 76.500 78.500" fill="none" stroke="var(--bd)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`, `<path d="M55 87.500l-1.500 15M63 90l-.5 13" stroke="${INK}" stroke-width="3.800" stroke-linecap="round"/><path d="M55 87.500l-1.500 15M63 90l-.5 13" stroke="var(--co,#fff)" stroke-width="1.900" stroke-linecap="round"/>`)
  + at(10, 3, arm('F', PROP));

/* The thief: same body, a hood where the head would be. */
const HOOD = 'M36 84C22 70 14 46 22 24 29 6 50-5 70-1c22 4 34 24 32 48-1 15-7 28-17 37-14 8-35 8-49 0z', HOLE = 'M25 42c0-17 12-26 26-24 15 2 23 15 21 32-2 16-13 26-26 25-13-1-21-15-21-33z';
window.THIEF = ink(HOOD) + fill(HOOD, 'sl') + line('M88 14c8 14 9 38 1 58M76 8c14 12 18 36 12 60', 1.8, .4) + `<path d="${HOLE}" fill="#10171a" stroke="${INK}" stroke-width="2.400"/><path d="M26.200 53c10 5 30 5 45 -2-2 15-12.700 24.700-25.200 23.900-10.500-.8-17.800-9.900-19.800-21.900z" fill="#d8321f"/>${line('M31 60q12 4 26 1M36 67q9 3 18 0', 1.5, .45)}<g class="mad"><path d="M31 37.500l10 4.500a5 5 0 0 1-9.600.8zM51 42.500l13-5a6.500 6.500 0 0 1-12 5.800z" fill="#fff"/><circle cx="36" cy="42.500" r="1.900" fill="${INK}"/><circle cx="56.500" cy="42.500" r="2.100" fill="${INK}"/></g>${g('tears', '<path d="M29 45q6 5 11.500 0M50 44.500q7 5.500 13.500-1M28.500 38.500l10.500-5M64 36.500l-13-4.500" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round"/><g transform="translate(11.600 -7) scale(.4)">' + stream('M58 136C54 158 50 180 54 208') + stream('M114 134c6 20 11 44 8 74') + drop(34, 138, 'l') + drop(142, 134, 'r') + drop(30, 158, 'l b') + drop(146, 154, 'r b') + '</g>')}`;

/* The customer at the door is somebody else, so the head is drawn, in the same style. */
const HAIR = 'M22 34C20 10 42-4 66-1c22 3 34 20 31 42-1 14-6 24-14 30L72 34C56 36 44 30 38 22c-3 6-9 10-16 12z', SKULL = 'M21 34c-1 6-2 10-1 15-2 3-2 6 0 8 0 14 12 22 28 22 20 0 34-12 35-32V26L46 16z';
window.CUSTOMER = ink('M80 12a15 15 0 1 1 22 12z') + fill('M80 12a15 15 0 1 1 22 12z', 'hr') + ink('M60 66l14-4 2 24-16 4z') + fill('M60 66l14-4 2 24-16 4z', 'sk2') + ink(SKULL) + ink(HAIR) + fill(SKULL, 'sk')
  + `<path d="M76 42c7-5 13 0 11 8-1 6-7 9-11 7z" fill="var(--sk)" stroke="${INK}" stroke-width="1.800"/><ellipse cx="29" cy="47" rx="4.500" ry="6" fill="#fff"/><ellipse cx="54" cy="47" rx="6" ry="6.600" fill="#fff"/><circle cx="28.500" cy="47.500" r="3.600" fill="#3a2418"/><circle cx="53" cy="47.500" r="4.400" fill="#3a2418"/><circle cx="29.500" cy="45.800" r="1.300" fill="#fff"/><circle cx="54.500" cy="45.600" r="1.600" fill="#fff"/><path d="M24 41q4-3.500 9-.8M47 41q7-4.500 13.500 0M24 35.500q4-2.500 8-.8M46 34.500q7-3 13 .3" fill="none" stroke="${INK}" stroke-width="2.200" stroke-linecap="round"/><path d="M30 63q9 8 21-1-3 11-11 11-7 0-10-10z" fill="#fff" stroke="${INK}" stroke-width="1.800" stroke-linejoin="round"/><circle cx="64" cy="60" r="5" fill="#e8745a" opacity=".35"/>` + fill(HAIR, 'hr');

/* One soft light for every shape, whatever its colour. */
document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><linearGradient id="vol" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".55" stop-color="#2a1408" stop-opacity="0"/><stop offset="1" stop-color="#2a1408" stop-opacity=".34"/></linearGradient></svg>');

/* ---------- joints ---------- */
// Each limb is there twice, ink and colour, so a joint turns every copy.
const J = { legF: [59, 118], legB: [61, 118], shinF: [59, 158], shinB: [61, 158], armF: [62, 76], armB: [61, 74], foreF: [62, 103], foreB: [61, 101] };
window.Rig = (n) => {
  const part = Object.fromEntries(Object.keys(J).map((k) => [k, [...n.querySelectorAll('.' + k)]]));
  const turn = (k, a) => { const v = `rotate(${a.toFixed(1)} ${J[k][0]} ${J[k][1]})`; part[k].forEach((e) => e.setAttribute('transform', v)); };
  const legs = (s, c) => { turn('legF', 25 * s + 3); turn('legB', -25 * s - 4); turn('shinF', -44 * Math.max(0, c)); turn('shinB', -44 * Math.max(0, -c)); };
  return { part, turn, legs };
};
}
