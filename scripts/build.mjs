// Draws the README pictures. `node scripts/build.mjs <out>` asks GitHub for the contribution calendar (needs
// GITHUB_TOKEN and GITHUB_REPOSITORY_OWNER); add a saved reply as a second argument to work offline.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
import * as A from '../play/pixels.mjs';

const { W, SCENE_H, STREET_H, C, Pic } = A, [out = 'assets', saved] = process.argv.slice(2);
const LEVELS = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];

async function calendar() {
  if (saved) return JSON.parse(readFileSync(saved, 'utf8'));
  const query = 'query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount contributionLevel}}}}}}';
  const r = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'user-agent': 'contribution-street' }, body: JSON.stringify({ query, variables: { login: process.env.GITHUB_REPOSITORY_OWNER } }) });
  if (!r.ok) throw new Error(`GitHub answered ${r.status}`);
  return r.json();
}
const reply = await calendar(), cal = reply.data?.user?.contributionsCollection.contributionCalendar;
if (!cal?.weeks?.length) throw new Error(`No calendar in the reply: ${JSON.stringify(reply.errors ?? reply)}`);
const weeks = cal.weeks.map(w => w.contributionDays.map(d => ({ date: d.date, count: d.contributionCount, level: Math.max(0, LEVELS.indexOf(d.contributionLevel)) })));

function png(pic, colors) {
  const raw = Buffer.alloc((pic.w + 1) * pic.h); for (let y = 0; y < pic.h; y++) raw.set(pic.d.subarray(y * pic.w, (y + 1) * pic.w), y * (pic.w + 1) + 1);
  const chunk = (type, data) => { const b = Buffer.concat([Buffer.from(type), data]), n = Buffer.alloc(4), c = Buffer.alloc(4); n.writeUInt32BE(data.length); c.writeUInt32BE(crc32(b)); return Buffer.concat([n, b, c]); };
  const head = Buffer.alloc(13); head.writeUInt32BE(pic.w); head.writeUInt32BE(pic.h, 4); head.set([8, 3, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'), chunk('IHDR', head), chunk('PLTE', Buffer.from(colors.flat())), chunk('tRNS', Buffer.from([0])), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]).toString('base64');
}
const image = (pic, colors, x = 0, y = 0, extra = '') => `<image x="${x}" y="${y}" width="${pic.w}" height="${pic.h}" href="data:image/png;base64,${png(pic, colors)}" ${extra}/>`;
const wrap = (h, label, css, body, clip = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W * 3}" height="${h * 3}" role="img" aria-label="${label}">
<style>image{image-rendering:crisp-edges;image-rendering:pixelated}${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}.go{display:none}}</style>
${clip}${body}</svg>\n`;

function scene(t) {
  const colors = A.palette(t), body = [], css = [], back = A.backdrop();
  if (t > .4) for (const [x, y, k] of A.stars()) if (k) back.px(x, y, C.star);
  body.push(image(back, colors));
  if (t > .4) A.stars().filter(s => !s[2]).forEach(([x, y], i) => body.push(`<rect class="tw" style="animation-delay:-${(i * .7 % 3).toFixed(1)}s" x="${x}" y="${y}" width="1" height="1" fill="rgb(${colors[C.star]})"/>`));
  css.push('.tw{animation:tw 3s steps(1) infinite}@keyframes tw{50%{opacity:0}}', '.b{animation:b 1.6s steps(1) infinite}@keyframes b{0%{opacity:0}50%{opacity:1}}');
  body.push(image(A.glints(0), colors), image(A.glints(1), colors, 0, 0, 'class="b"'));
  const sun = [0, 1].map(f => A.sun(f)); body.push(image(sun[0], colors, A.SUN_X - 10, A.sunY(t) - 10), image(sun[1], colors, A.SUN_X - 10, A.sunY(t) - 10, 'class="b"'));
  body.push(image(A.city(), colors));
  const fog = i => {
    const d = A.fogBank(i), p = new Pic(W, SCENE_H); for (let y = 0; y < SCENE_H; y++) for (let x = 0; x < W; x++) p.px(x, y, A.fogTone(d[y * W + x], x, y));
    const id = `f${i}`; css.push(`.${id}{animation:fog ${(W / A.fogSpeed[i]).toFixed(1)}s steps(${W}) infinite}`);
    return `<g class="${id}">${image(p, colors, 0, 0, `id="${id}"`)}<use href="#${id}" x="${W}"/></g>`;
  };
  css.push(`@keyframes fog{to{transform:translateX(-${W}px)}}`);
  body.push(fog(0));
  A.letters().forEach((l, i) => body.push(`<g class="l" style="animation-delay:${(.2 + i * .13).toFixed(2)}s">${image(l.pic, colors, l.x, l.y)}</g>`));
  css.push('.l{animation:l .75s steps(1) backwards}@keyframes l{' + [-52, -44, -30, -12, 3, 1, -4, -5, -3, 0, 1, 0].map((y, i) => `${Math.round(i * 100 / 12)}%{transform:translateY(${y}px)}`).join('') + '}');
  const span = new Pic(W, SCENE_H); for (const { x, y0, y1 } of A.ropes()) span.rect(x, y0, 1, y1 - y0, C.rope); span.put(A.bridge(), 0, 0); body.push(image(span, colors));
  const x0 = A.DECK_FROM, run = W - x0, y0 = A.deckAt(x0), drop = A.deckAt(W - 1) - y0; // cars: whole pixels across, whole pixels down
  css.push(`.cx{animation:cx linear infinite;animation-timing-function:steps(${run})}@keyframes cx{to{transform:translateX(${run}px)}}`, `.cy{animation:cy linear infinite}@keyframes cy{` + Array.from({ length: drop + 1 }, (_, k) => { let i = x0; while (i < W - 1 && A.deckAt(i) < y0 + k) i++; return `${((i - x0) / run * 100).toFixed(2)}%{transform:translateY(${k}px);animation-timing-function:steps(1)}`; }).join('') + '}');
  for (let i = 0; i < 7; i++) { const near = i % 2, dur = near ? 26 : 32, s = `animation-duration:${dur}s;animation-delay:-${(i * dur / 7 + i % 3).toFixed(1)}s;animation-direction:${near ? 'normal' : 'reverse'}`; body.push(`<g class="go cx" style="${s}"><g class="cy" style="${s}"><rect x="${x0}" y="${y0 - 1}" width="2" height="1" fill="rgb(${colors[near ? C.head : C.tail]})"/></g></g>`); }
  body.push(fog(1), image(A.tower(), colors), image(A.bluff(), colors), fog(2));
  const cut = `<clipPath id="c"><path d="M4,0H${W - 4}V1H${W - 2}V2H${W - 1}V4H${W}V${SCENE_H - 4}H${W - 1}V${SCENE_H - 2}H${W - 2}V${SCENE_H - 1}H${W - 4}V${SCENE_H}H4V${SCENE_H - 1}H2V${SCENE_H - 2}H1V${SCENE_H - 4}H0V4H1V2H2V1H4z"/></clipPath>`;
  return wrap(SCENE_H, 'Pixel art of the word Aster above the Golden Gate Bridge, with fog drifting past San Francisco', css.join(''), `<g clip-path="url(#c)">${body.join('')}</g>`, cut);
}
function graph(t) {
  const colors = A.palette(t), n = A.total(weeks), s = A.street(weeks), tram = A.tram(); A.sign(s.walls, `${n.toLocaleString('en-US')} contributions in the last year`);
  if (s.cells.length !== weeks.slice(-53).flat().length || s.cells.some(c => c.x < 0 || c.x + 4 > W)) throw new Error('Some days have no window'); // never publish a broken graph
  const css = `.on{animation:on 1.8s steps(53) backwards}@keyframes on{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}.t{transform:translate(120px,76px);animation:t 34s steps(${W + 40}) infinite}@keyframes t{from{transform:translate(-36px,76px)}to{transform:translate(${W + 4}px,76px)}}`;
  return wrap(STREET_H, `${n.toLocaleString('en-US')} GitHub contributions in the last year, drawn as the lit windows of a San Francisco street: one house a month, one window a day`, css,
    image(s.walls, colors) + image(s.lit, colors, 0, 0, 'class="on"') + `<g class="t">${image(tram, colors)}</g>`);
}
mkdirSync(out, { recursive: true });
const save = (name, data) => { writeFileSync(`${out}/${name}`, data); console.log(name, `${(data.length / 1024).toFixed(0)} KB`); };
for (const [name, t] of [['day', 0], ['dusk', .5]]) { save(`bay-${name}.svg`, scene(t)); save(`street-${name}.svg`, graph(t)); }
save('contributions.json', JSON.stringify(weeks));
