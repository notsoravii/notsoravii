// Every pixel of the scene, with no dependencies. Pictures are arrays of colour numbers; a palette turns them into
// colours, so day, dusk and night are the same drawing. Used by the page (play/index.html) and by scripts/build.mjs.

export const W = 282, SCENE_H = 110, STREET_H = 96, HORIZON = 74;

// name: [day, dusk, night]
const COLORS = {
  sky0: ['#6fb3d9', '#2a2a5e', '#0b1030'], sky1: ['#8cc6e0', '#4b3b7c', '#10173f'], sky2: ['#aed8e4', '#7d4b86', '#18214f'],
  sky3: ['#cfe6e0', '#b8607f', '#222d60'], sky4: ['#f0e8cc', '#ea8468', '#2f3b70'], sky5: ['#fbdcae', '#fbb46c', '#43507f'],
  star: ['#ffffff', '#f3d3dc', '#ffffff'],
  water0: ['#5fa3b8', '#7a5c94', '#1a2552'], water1: ['#4b8ba6', '#54497f', '#111b40'], glint: ['#d6f0ee', '#ffb48c', '#5f70ad'],
  hill: ['#7fa39a', '#4a4277', '#141c42'], city: ['#8aa6b4', '#3c3868', '#0e1534'], lit: ['#b5cdd6', '#ffd27a', '#ffdf8e'],
  bridge: ['#d8452b', '#dd4a32', '#b23a32'], bridgeHi: ['#f2805a', '#ff8a5e', '#dd5f48'], shade: ['#9c2f24', '#8e2c3a', '#64242f'],
  far: ['#d97a62', '#c05e5c', '#74394a'], rope: ['#cf8f7c', '#a4566a', '#54344e'], road: ['#6b5a5a', '#4a2c4a', '#2a1c36'],
  bluff: ['#3f6b4a', '#1f2450', '#080d24'], bluffHi: ['#6b9c5e', '#363d74', '#17214a'],
  fog0: ['#ffffff', '#f1dfea', '#94a0cc'], fog1: ['#dceaf0', '#bfa9cd', '#56649a'],
  face: ['#fff4dc', '#fff4dc', '#fff4dc'], shine: ['#ffffff', '#ffffff', '#ffffff'], side: ['#c23a26', '#c23a26', '#a8352f'], line: ['#17223f', '#17193a', '#050818'],
  sun: ['#ff8a3c', '#ff7a4a', '#fff0b8'], sunHi: ['#ffd15c', '#ffc46a', '#ffffff'],
  h0: ['#7fb0bd', '#56709c', '#2a3a69'], h1: ['#e79a86', '#9a5b78', '#47305e'], h2: ['#a8c48f', '#5f7f86', '#2a475a'],
  h3: ['#9da8d6', '#6a5b9c', '#35316a'], h4: ['#dba7b5', '#8f5f8f', '#4b3768'], h5: ['#8fc0ae', '#4f7a8a', '#264a5e'],
  trim: ['#fffaf0', '#dccbe6', '#7f86b4'], roof: ['#4f6672', '#3b3566', '#1a2150'],
  win0: ['#46606f', '#2f2a56', '#1b2350'], win1: ['#b5622f', '#a5552f', '#8a4a2c'], win2: ['#f0a03c', '#ec9a3e', '#e0913a'], win3: ['#ffd65e', '#ffd25a', '#ffd25a'], win4: ['#fffbd6', '#fff8d0', '#fff8d0'],
  walk: ['#d3d6cf', '#4d4779', '#1d2550'], street: ['#5a6770', '#2d2a4f', '#0d1230'], track: ['#93a2a8', '#7269a0', '#3f4a80'],
  page: ['#e6f1f1', '#14163a', '#070b1e'], label: ['#33454f', '#e9e0f2', '#cdd4f3'],
  tram: ['#b5322b', '#b5322b', '#a02c2c'], cream: ['#f3e3c3', '#f3e3c3', '#e0cfb0'], wood: ['#5a1f22', '#5a1f22', '#401820'], glass: ['#cfeef2', '#ffe09a', '#ffe09a'],
  gold: ['#e8b04a', '#ffc65e', '#ffc65e'], wheel: ['#20282f', '#c9bfe0', '#7f86b4'], head: ['#fffbe6', '#fff0c0', '#fff6d0'], tail: ['#7a1f18', '#ff5a44', '#ff5a44'],
  sail: ['#fffaf0', '#ffdcc4', '#cdd4f3'],
};
export const NAMES = Object.keys(COLORS);
export const C = Object.fromEntries(NAMES.map((n, i) => [n, i + 1])); // 0 is transparent
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const WORDS = new Set(['page', 'label', 'walk']); // these switch at once, so words never fade into what is behind them
const TABLE = NAMES.map(n => COLORS[n].map(rgb));

/** t runs from 0 (day) through 0.5 (dusk) to 1 (night). Returns [r, g, b] by colour number. */
export function palette(t) {
  const i = t < .5 ? 0 : 1, k = t < .5 ? t * 2 : t * 2 - 1;
  return [[0, 0, 0], ...TABLE.map((c, n) => WORDS.has(NAMES[n]) ? c[Math.round(t * 2)] : c[i].map((v, j) => Math.round(v + (c[i + 1][j] - v) * k)))];
}

export class Pic {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8Array(w * h); }
  px(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  rect(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.px(i, j, c); }
  line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) this.px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  put(p, x, y) { for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const c = p.d[j * p.w + i]; if (c) this.px(x + i, y + j, c); } }
}

export function random(seed) { // mulberry32
  return () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
export const dither = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

const FONT = Object.fromEntries(`A25755 B65656 C34443 D65556 E74647 F74644 G34553 H55755 I72227 J11152 K55655 L44447 M57755 N65555 O25552 P65644 Q25563 R65655 S34216 T72222 U55557 V55552 W55775 X55255 Y55222 Z71247
025552 126227 261247 361216 455711 574616 634757 771222 875757 975716 :02020 ,00024 .00002 -00700`.split(/\s+/).map(s => [s[0], [...s.slice(1)].map(Number)]));
export const textWidth = s => s.length * 4 - 1;
export function text(p, s, x, y, c) {
  for (const ch of s.toUpperCase()) { (FONT[ch] ?? []).forEach((row, j) => { for (let i = 0; i < 3; i++) if (row & 4 >> i) p.px(x + i, y + j, c); }); x += 4; }
}

// ---------------------------------------------------------------- bridge geometry: the real one, in metres

const K = .235, UX = -565 / 1281, UZ = 1150 / 1281;
function project(s, y, side) { // s metres from the near tower along the bridge, y above the water
  const x = 142 + UX * s - UZ * side * 13.7, z = 330 + UZ * s + UX * side * 13.7;
  return [(600 + 620 * x / z) * K, 4 + (300 - 620 * (y - 90) / z) * K];
}
function cableHeight(s) {
  const side = t => 227 - 160 * t - 36 * t * (1 - t);
  return s < 0 ? side(-s / 343) : s > 1281 ? side((s - 1281) / 343) : 70 + 157 * ((s - 640.5) / 640.5) ** 2;
}
function column(height, side) { // screen y for every screen x
  const out = new Array(W).fill(null);
  for (let s = -236; s < 1600; s += .25) { const [x, y] = project(s, height(s), side), i = Math.round(x); if (i >= 0 && i < W) out[i] = Math.round(y); }
  return out;
}
const DECK = column(() => 67, 1), CABLES = [column(cableHeight, -1), column(cableHeight, 1)];
export const deckAt = x => DECK[Math.max(98, Math.min(W - 1, Math.round(x)))];
export const DECK_FROM = 98;

// ---------------------------------------------------------------- the bay

export const corner = (p, h) => { [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [0, 2], [0, 3]].forEach(([x, y]) => { for (const X of [x, W - 1 - x]) for (const Y of [y, h - 1 - y]) p.px(X, Y, 0); }); return p; };

export function backdrop() {
  const p = new Pic(W, SCENE_H);
  for (let y = 0; y <= HORIZON; y++) for (let x = 0; x < W; x++) p.px(x, y, C.sky0 + Math.min(5, Math.floor(y / HORIZON * 5.4 + dither(x, y) * .9 - .25 < 0 ? 0 : y / HORIZON * 5.4 + dither(x, y) * .9 - .25)));
  for (let y = HORIZON + 1; y < SCENE_H; y++) for (let x = 0; x < W; x++) p.px(x, y, (y - HORIZON) / 34 + dither(x, y) * .5 > .75 ? C.water1 : C.water0);
  return p;
}
export function stars() {
  const r = random(12), list = [];
  for (let i = 0; i < 54; i++) list.push([Math.floor(r() * W), Math.floor(r() * 54), Math.floor(r() * 3)]);
  return list;
}
export function glints(frame) {
  const p = new Pic(W, SCENE_H), r = random(77);
  for (let i = 0; i < 46; i++) { const y = HORIZON + 2 + Math.floor(r() * 32), w = 1 + Math.floor(r() * (1 + (y - HORIZON) / 7)), x = Math.floor(r() * W); if (i % 2 === frame) p.rect(x, y, w, 1, C.glint); }
  return p;
}
export function city() {
  const p = new Pic(W, SCENE_H), r = random(5), hill = x => x > 100 ? 0 : Math.round(3 + 3.4 * Math.sin(x / 19 + .6) ** 2 + (x > 80 ? (80 - x) / 5 : 0));
  for (let x = 0; x < 100; x++) p.rect(x, HORIZON - hill(x), 1, hill(x) + 1, C.hill);
  for (const [x, w, h] of [[22, 3, 3], [26, 3, 5], [30, 2, 4], [33, 3, 7], [37, 2, 5], [44, 3, 8], [48, 3, 6], [52, 2, 10], [61, 3, 9], [65, 2, 6], [68, 3, 7], [72, 3, 4], [76, 2, 3]]) { // offices, with gaps of sky
    p.rect(x, HORIZON - 3 - h, w, h + 3, C.city); for (let k = 1; k < h; k++) if (r() < .5) p.px(x + Math.floor(r() * w), HORIZON - 3 - k, C.lit);
  }
  for (let k = 0; k < 22; k++) { const w = k < 8 ? 0 : k < 16 ? 1 : 2; p.rect(41 - w, HORIZON - 23 + k, w * 2 + 1, 1, C.city); } // Transamerica Pyramid
  p.rect(56, HORIZON - 18, 4, 18, C.city); p.rect(57, HORIZON - 20, 2, 2, C.city);                                                // Salesforce Tower
  for (const [x, y] of [[41, 13], [40, 7], [42, 5], [57, 17], [58, 13], [56, 10], [58, 7]]) p.px(x, HORIZON - y, C.lit);
  p.rect(8, HORIZON - 17, 1, 13, C.city); p.rect(12, HORIZON - 17, 1, 13, C.city); p.rect(10, HORIZON - 19, 1, 14, C.city); p.rect(8, HORIZON - 13, 5, 1, C.city); // Sutro Tower
  return p;
}
/** The bridge's vertical ropes, far side first. */
export function ropes() {
  const out = [];
  CABLES.forEach((cable, side) => { for (let x = 104 - side; x < W; x += x < 125 ? 3 : x < 196 ? 4 : 6) if (cable[x] != null && Math.abs(x - 204) > 6) out.push({ x, y0: cable[x] + 1, y1: DECK[x] }); });
  return out;
}
export function bridge() {
  const p = new Pic(W, SCENE_H), [back, front] = CABLES;
  const cable = (ys, c, fat) => { let last = null; for (let x = 94; x < W; x++) { const y = ys[x]; if (y == null) continue; const a = last == null ? y : Math.min(y, last + (last < y ? 1 : -1)), b = last == null ? y : Math.max(y, last + (last < y ? 1 : -1)); p.rect(x, a, 1, b - a + 1 + (fat && x > 150 ? 1 : 0), c); last = y; } };
  cable(back, C.shade, false);
  for (const x of [98, 101]) p.rect(x, 61, 1, 22, C.far); for (const y of [61, 65, 69, 73]) p.rect(98, y, 4, 1, C.far);                 // far tower
  for (let x = 97; x < W; x++) {
    const y = DECK[x], h = Math.max(1, Math.round((x - 90) / 24)); if (y == null) continue;
    p.rect(x, y, 1, h + 1, C.shade); p.px(x, y, C.bridge); if (h > 2) { p.px(x, y + 1, C.road); p.px(x, y + h, C.bridge); const k = x % (h * 2); p.px(x, y + (k < h ? k : 2 * h - k), C.bridge); }
  }
  cable(front, C.bridge, true);
  return p;
}
export function tower() {
  const p = new Pic(W, SCENE_H), leg = (x, w, c, hi) => { for (let y = 13; y < 104; y++) { const n = w + (y > 31) + (y > 67); p.rect(x - (y > 31) - (y > 67), y, n + (y > 49), 1, c); p.px(x - (y > 31) - (y > 67), y, hi); } };
  p.line(200, 88, 208, 101, C.bridge); p.line(208, 88, 200, 101, C.shade); p.line(201, 88, 209, 101, C.bridge);
  leg(199, 2, C.shade, C.shade); leg(206, 3, C.bridge, C.bridgeHi);
  for (const [y, h] of [[13, 5], [31, 4], [49, 4], [67, 4], [85, 3]]) { p.rect(201, y, 6, h, C.bridge); p.rect(201, y, 6, 1, C.bridgeHi); p.rect(201, y + h - 1, 5, 1, C.shade); }
  p.rect(206, 11, 3, 2, C.bridgeHi); p.rect(199, 12, 2, 1, C.shade);
  return p;
}
export function bluff() {
  const p = new Pic(W, SCENE_H), r = random(3);
  for (let x = 150; x < W; x++) {
    const a = Math.round(109 - 15 * Math.min(1, (x - 150) / 85) ** 1.5 - 4 * Math.sin((x - 180) / 30) * (x > 180 ? 1 : 0));
    p.rect(x, a, 1, SCENE_H, C.bluff); p.px(x, a, C.bluffHi); if (r() < .5) p.px(x, a + 1, C.bluffHi); if (r() < .12) p.px(x, a - 1, C.bluffHi);
    for (let y = a + 3; y < SCENE_H; y++) if (r() < .05) p.px(x, y, C.bluffHi);
  }
  return p;
}
/** An eight-pointed star, which is what "aster" means. */
export function sun(frame) {
  const p = new Pic(21, 21);
  for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) {
    const d = Math.hypot(x, y), ax = Math.abs(x), ay = Math.abs(y), ray = (Math.min(ax, ay) === 0 && Math.max(ax, ay) <= 8 + frame) || (Math.min(ax, ay) === 1 && Math.max(ax, ay) <= 6) || (ax === ay && ax <= 6 - frame);
    if (d < 5.2 || ray) p.px(x + 10, y + 10, d < 3.4 ? C.sunHi : C.sun);
  }
  return p;
}
export const SUN_X = 166, sunY = t => Math.round(20 + 44 * t);

// Fog banks repeat every W pixels, so they can drift for ever without a seam.
const BANKS = [[11, 73, 1, 6, 30, 2.6], [23, 86, 3, 6, 34, 4], [37, 104, 2, 6, 38, 6]];
export function fogBank(i) {
  const [seed, cy, spread, n, rx, ry] = BANKS[i], r = random(seed), d = new Float32Array(W * SCENE_H);
  for (let k = 0; k < n; k++) {
    const x0 = (k + .5) * W / n + (r() - .5) * 16, y0 = cy + (r() - .5) * 2 * spread, a = rx * (.7 + r() * .6), b = ry * (.7 + r() * .55);
    for (let y = Math.max(0, Math.floor(y0 - b)); y < Math.min(SCENE_H, y0 + b); y++) for (let x = 0; x < W; x++) {
      let dx = Math.abs(x - x0); dx = Math.min(dx, W - dx); const q = (dx / a) ** 2 + ((y - y0) / b) ** 2;
      if (q < 1) d[y * W + x] = Math.min(1.2, d[y * W + x] + (1 - q) * .8);
    }
  }
  return d;
}
/** One fog pixel: 0 for none, else a colour number. */
export const fogTone = (density, x, y) => { const v = density + (dither(x, y) - .5) * .34; return v > .66 ? C.fog0 : v > .3 ? C.fog1 : 0; };
export const fogSpeed = [4, 6.3, 9.4]; // pixels a second

// ---------------------------------------------------------------- the name

const LETTERS = { A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], s: ['....', '....', '.###', '#...', '.##.', '...#', '###.'], t: ['.#..', '.#..', '####', '.#..', '.#..', '.#..', '..##'], e: ['....', '....', '.##.', '#..#', '####', '#...', '.###'], r: ['....', '....', '#.##', '##..', '#...', '#...', '#...'] };
export function letters(name = 'Aster', x = 13, y = 8, m = 5) {
  return [...name].map(ch => {
    const g = LETTERS[ch], w = g[0].length, p = new Pic(w * m + 5, 7 * m + 5), cells = f => g.forEach((row, j) => [...row].forEach((c, i) => c === '#' && f(1 + i * m, 1 + j * m)));
    cells((i, j) => p.rect(i - 1, j - 1, m + 5, m + 5, C.line)); cells((i, j) => { p.rect(i, j, m + 2, m + 2, C.side); }); cells((i, j) => p.rect(i, j, m, m, C.face));
    g.forEach((row, j) => [...row].forEach((c, i) => { if (c === '#' && g[j - 1]?.[i] !== '#') p.rect(1 + i * m, 1 + j * m, m, 1, C.shine); }));
    const out = { pic: p, x, y }; x += (w + 1) * m; return out;
  });
}

// ---------------------------------------------------------------- vehicles

export function car(front) { const p = new Pic(3, 2); p.rect(0, 0, 2, 2, front ? C.head : C.tail); return p; }
export function tram() {
  const p = new Pic(34, 18);
  p.rect(6, 0, 20, 2, C.cream); p.rect(2, 2, 29, 2, C.cream); p.rect(1, 3, 31, 1, C.gold);
  for (const x of [2, 7, 12]) p.rect(x, 4, 1, 9, C.wood);
  p.rect(13, 4, 18, 9, C.tram); for (let i = 0; i < 4; i++) p.rect(14 + i * 4, 5, 3, 4, C.glass);
  p.rect(2, 9, 12, 4, C.tram); p.rect(2, 10, 29, 1, C.gold); p.rect(0, 13, 33, 1, C.wood); p.rect(31, 9, 1, 2, C.head);
  for (const x of [6, 23]) { p.rect(x, 14, 4, 3, C.wheel); p.rect(x + 1, 13, 2, 5, C.wheel); }
  return p;
}
export function boat() {
  const p = new Pic(13, 14);
  for (let i = 0; i < 9; i++) { p.rect(6 - Math.floor(i * .6), 1 + i, Math.floor(i * .6) + 1, 1, C.sail); p.rect(8, 2 + i, Math.floor(i * .45) + 1, 1, C.sail); }
  p.rect(7, 0, 1, 11, C.wood); p.rect(1, 11, 12, 1, C.tram); p.rect(2, 12, 10, 1, C.tram); p.rect(3, 13, 8, 1, C.wood);
  return p;
}

// ---------------------------------------------------------------- the contribution street

export const TOP = 30, ROW = 5;
/** Turns GitHub's calendar into [{ month, weeks: [[{ date, count, level }]] }]. A month with one leading week joins the next. */
export function months(weeks) {
  const out = [];
  for (const w of weeks.slice(-53)) { const m = w[0].date.slice(0, 7); if (out.at(-1)?.month !== m) out.push({ month: m, weeks: [] }); out.at(-1).weeks.push(w); }
  if (out.length > 1 && out[0].weeks.length < 2) out[1].weeks.unshift(...out.shift().weeks);
  return out;
}
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
/** One house a month, one window a day. Returns the walls, the lit windows and where each day is. */
export function street(weeks, ground = 0) {
  const walls = new Pic(W, STREET_H), lit = new Pic(W, STREET_H), cells = [], list = months(weeks), r = random(8);
  let x = Math.floor((W - list.reduce((n, m) => n + m.weeks.length * 5 + 1, 1)) / 2);
  walls.rect(0, 74, W, 9, C.walk); walls.rect(0, 83, W, 13, C.street); walls.rect(0, 83, W, 1, ground || C.track);
  for (let i = 0; i < W; i++) { if (i % 9 < 5) walls.px(i, 88, C.track); walls.px(i, 93, C.track); }
  list.forEach((m, k) => {
    const w = m.weeks.length * 5 + 1, wall = C.h0 + k % 6, mid = x + w / 2, gable = Math.min(9, Math.floor(w / 2) - 1);
    walls.rect(x, TOP - 2, w, 76 - TOP, wall);
    for (let j = 0; j <= gable; j++) { const half = Math.round((j + 1) * w / 2 / (gable + 1)); walls.rect(Math.round(mid - half), TOP - 3 - gable + j, half * 2, 1, wall); walls.rect(Math.round(mid - half) - 1, TOP - 3 - gable + j, 2, 1, C.roof); walls.rect(Math.round(mid + half) - 1, TOP - 3 - gable + j, 2, 1, C.roof); }
    if (gable > 5) { walls.rect(Math.floor(mid) - 1, TOP - 7, 3, 3, C.trim); walls.px(Math.floor(mid), TOP - 6, C.win0); }
    walls.rect(x, TOP - 2, w, 1, C.trim); walls.rect(x, TOP + 35, w, 1, C.trim);
    const door = k % 2 ? x + w - 6 : x + 2; walls.rect(door - 1, 67, 6, 8, C.trim); walls.rect(door, 68, 4, 7, C.roof); walls.px(door + 2, 71, C.gold);
    for (let i = k % 2 ? x + 2 : x + 8; i + 4 < (k % 2 ? x + w - 7 : x + w); i += 6) { walls.rect(i, 68, 4, 3, r() < .5 ? C.win3 : C.win0); walls.rect(i - 0, 71, 4, 1, C.trim); }
    m.weeks.forEach((week, i) => week.forEach(day => {
      const cx = x + 1 + i * 5, row = new Date(day.date + 'T00:00:00Z').getUTCDay(), cy = TOP + row * ROW;
      walls.rect(cx, cy, 4, 4, C.win0); if (day.level) lit.rect(cx, cy, 4, 4, C.win0 + day.level); cells.push({ ...day, x: cx, y: cy });
    }));
    const name = MONTHS[+m.month.slice(5) - 1]; if (w >= textWidth(name)) text(walls, name, Math.round(mid - textWidth(name) / 2), 76, C.label);
    x += w;
  });
  return { walls, lit, cells };
}
export const total = weeks => weeks.flat().reduce((n, d) => n + d.count, 0);
/** A line of words and the colour key, above the roofs. */
export function sign(p, words) {
  text(p, words, 2, 2, C.label);
  const x = W - 67; text(p, 'Less', x, 2, C.label); for (let i = 0; i < 5; i++) p.rect(x + 18 + i * 6, 2, 5, 5, C.win0 + i); text(p, 'More', x + 50, 2, C.label);
}
