// The Golden Gate picture as layers that can move: sky.webp drifts behind bay.webp, and water.webp marks the water.
// Every pixel is the original's by day; dusk and night are worked out from it once, when the page loads.

export const BW = 897, BH = 359, SKY_H = 166;
const EDGE = 60, FOOT = 40; // mirrored sky kept beyond each side, for dragging; rows over which a dragged sky fades into the still horizon
/** The bridge's vertical cables: x, top, bottom. */
export const ROPES = [[65,211,241],[80,202,249],[91,195,254],[109,182,263],[123,174,270],[137,162,277],[151,155,280],[167,142,279],[181,130,279],[195,119,278],[283,121,274],[297,133,273],[314,147,272],[330,160,270],[345,172,269],[360,182,268],[375,192,268],[390,201,267],[405,209,266],[421,217,265],[435,223,265],[450,229,264],[464,235,263],[478,241,263],[492,245,262],[506,249,261],[632,242,256],[660,230,255],[672,222,255],[684,178,255],[698,209,255],[708,202,254],[724,192,254],[738,179,254],[752,169,254],[770,151,254],[778,142,254],[836,155,253],[844,166,253],[856,179,253],[868,193,253],[879,203,253],[886,211,253]];
const ROAD = [[150, 281.5], [268, 277], [328, 272], [382, 268.6], [478, 264], [560, 259.5], [710, 255.7], [897, 254.5]];
export const ROAD_FROM = ROAD[0][0];
export function roadAt(x) { const i = Math.max(1, ROAD.findIndex(p => p[0] >= x)), [a, b] = [ROAD[i - 1], ROAD[i]], k = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * k; }

const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d');
const ramp = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
export const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

// ---- dusk and night, one pixel at a time. `sky` is [top, middle, horizon]
const LIGHT = [null,
  { sky: [[64, 58, 122], [164, 92, 146], [250, 160, 112]], cloud: [255, 208, 184], hills: [122, 86, 134], water: [[54, 50, 104], [124, 88, 136], [255, 186, 140]], shade: [1, .74, .72], bridge: [1, .84, .8] },
  { sky: [[9, 14, 40], [18, 27, 66], [38, 50, 98]], cloud: [98, 110, 158], hills: [20, 28, 64], water: [[11, 18, 48], [28, 43, 88], [150, 166, 216]], shade: [.24, .28, .46], bridge: [.72, .62, .7] }];
const skyTone = (L, y) => { const k = Math.min(1, y / SKY_H) * 2; return k < 1 ? mix(L.sky[0], L.sky[1], k) : mix(L.sky[1], L.sky[2], k - 1); };
const cloudy = r => ramp(r, 104, 240);
const isRed = (r, g, b) => r - g > 14 && r > b - 55;
/** `behind` is the sky layer's pixel at the same place, if there is one: cable edges that match it are sky, not bridge. */
function tone(L, r, g, b, y, wet, behind) {
  const light = (r + g + b) / 765, open = mix(skyTone(L, y), L.cloud, cloudy(r) * ramp(y, 200, SKY_H));
  if (wet || y > 213 && b > g && b - r > 60) return light < .5 ? mix(L.water[0], L.water[1], ramp(light, .36, .5)) : mix(L.water[1], L.water[2], ramp(light, .5, .82));
  const shade = isRed(r, g, b) ? mix(L.bridge, L.shade, ramp(light, .48, .62)) : L.shade, near = [r * shade[0], g * shade[1], b * shade[2]];
  if (behind) return mix(open, near, ramp(Math.abs(r - behind[0]) + Math.abs(g - behind[1]) + Math.abs(b - behind[2]), 40, 130));
  return y < 232 && g - r > 28 && b > g ? mix(near, mix(L.hills, open, ramp(light, .54, .74)), ramp(light, .46, .54)) : near; // far hills and haze
}

const picture = async name => { const r = await fetch(new URL(name, import.meta.url)); if (!r.ok) throw new Error(`${name}: ${r.status}`); return createImageBitmap(await r.blob()); };
export async function load(random) {
  const [skyPic, bayPic, waterPic] = await Promise.all(['sky.webp', 'bay.webp', 'water.webp'].map(picture));
  const pixels = (pic, h) => { const c = canvas(BW, h); c.drawImage(pic, 0, 0); return c.getImageData(0, 0, BW, h); };
  const sky = pixels(skyPic, SKY_H), bay = pixels(bayPic, BH), mask = pixels(waterPic, BH).data, wet = i => mask[i * 4] > 127;
  const at = (x, y) => (y | 0) * BW + (x | 0);

  // each layer three times: day, dusk, night
  const layers = (image, isSky) => LIGHT.map((L, time) => {
    const c = canvas(BW, image.height), out = new ImageData(new Uint8ClampedArray(image.data), BW), d = out.data;
    if (L) for (let i = 0; i < d.length; i += 4) if (d[i + 3]) {
      const x = i / 4 % BW, y = Math.floor(i / 4 / BW), [r, g, b] = [d[i], d[i + 1], d[i + 2]]; let v = isSky ? mix(skyTone(L, y), L.cloud, cloudy(r)) : tone(L, r, g, b, y, wet(i / 4), y < SKY_H && sky.data.subarray(i, i + 3));
      // lit windows: some 3 by 3 blocks of the city, chosen by where they are
      if (!isSky && x > 436 && y > 96 && y < 236 && !isRed(r, g, b) && (r > b - 12 || b < 168) && g < b + 8) { const n = Math.sin((x / 3 | 0) * 127.1 + (y / 4 | 0) * 311.7) * 43758.5; if (n - Math.floor(n) < (time === 2 ? .2 : .09) && x % 3 < 2 && y % 4 < 2) v = [255, 212, 122]; }
      [d[i], d[i + 1], d[i + 2]] = v;
    }
    c.putImageData(out, 0, 0);
    if (!isSky && time === 2) for (const [x, y0, y1] of ROPES) { c.fillStyle = '#7a3438'; c.fillRect(x, y0, 1, y1 - y0); c.fillStyle = '#ffe2a0'; c.fillRect(x, roadAt(x) - 7, 2, 2); c.fillStyle = '#ffb27a'; c.fillRect(x, y0 - 4, 2, 2); }
    return c.canvas;
  });
  const skies = layers(sky, true), bays = layers(bay, false);

  // what cars and boats pass behind: towers and cables on the road; the near tower, the hill and the bushes on the water
  const over = canvas(BW, BH), o = over.createImageData(BW, BH), strings = new Set(ROPES.map(r => r[0]).filter(x => x < 480));
  for (let y = 240; y < BH; y++) for (let x = 0; x < BW; x++) {
    const i = at(x, y), k = i * 4, d = bay.data, tower = x > 211 && x < 269 || x > 783 && x < 829;
    if (y < 300 ? tower && isRed(d[k], d[k + 1], d[k + 2]) || strings.has(x) && y < roadAt(x) - 1 || x < 178 && y > 281 + (x - 151) * .66 : x < 440 && !wet(i)) o.data[k + 3] = 255;
  }
  over.putImageData(o, 0, 0);
  const water = canvas(BW, BH), w = water.createImageData(BW, BH); for (let i = 0; i < BW * BH; i++) if (wet(i)) w.data[i * 4 + 3] = 255; water.putImageData(w, 0, 0);

  const spots = []; // glints, mostly under the sun
  while (spots.length < 210) { const x = 275 + random() * (BW - 280), y = 289 + random() * (BH - 290); if (wet(at(x, y)) && random() < Math.exp(-(((x - 690) / 170) ** 2)) + .12) spots.push([x | 0, y | 0, 2 + (random() * 3 | 0), random(), 2 + (random() * 3 | 0)]); }

  const wide = canvas(BW + EDGE * 2, SKY_H), foot = canvas(BW, FOOT), now = canvas(BW, BH), front = canvas(BW, BH), still = canvas(BW, BH), moving = canvas(BW, BH); let step = null, glint = '';
  const blend = (c, set, t) => { const i = t < .5 ? 0 : 1; c.globalAlpha = 1; c.drawImage(set[i], 0, 0); c.globalAlpha = t * 2 - i; c.drawImage(set[i + 1], 0, 0); c.globalAlpha = 1; };
  return {
    isWater: (x, y) => x >= 0 && y >= 0 && x < BW && y < BH && wet(at(x, y)),
    isSky: (x, y) => x >= 0 && y >= 0 && x < BW && y < SKY_H && bay.data[at(x, y) * 4 + 3] === 0,
    isClear: (x, y) => x >= 0 && x < BW && cloudy(sky.data[at(x, y) * 4]) < .03,
    /** Mixes the layers for a time of day; call it only when that changes. */
    light(t) {
      const plain = canvas(BW, SKY_H); blend(plain, skies, t);
      wide.setTransform(-1, 0, 0, 1, EDGE, 0); wide.drawImage(plain.canvas, 0, 0); wide.setTransform(-1, 0, 0, 1, EDGE + BW * 2, 0); wide.drawImage(plain.canvas, 0, 0); wide.setTransform(1, 0, 0, 1, EDGE, 0); wide.drawImage(plain.canvas, 0, 0);
      const fade = foot.createLinearGradient(0, 0, 0, FOOT); fade.addColorStop(0, 'transparent'); fade.addColorStop(1, '#000');
      foot.globalCompositeOperation = 'copy'; foot.drawImage(plain.canvas, 0, FOOT - SKY_H); foot.globalCompositeOperation = 'destination-in'; foot.fillStyle = fade; foot.fillRect(0, 0, BW, FOOT);
      now.clearRect(0, 0, BW, BH); blend(now, bays, t);
      for (const [c, shape] of [[front, over], [still, water]]) { c.globalCompositeOperation = 'copy'; c.drawImage(shape.canvas, 0, 0); c.globalCompositeOperation = 'source-in'; c.drawImage(now.canvas, 0, 0); }
      step = null; glint = `rgb(${(t < .5 ? mix([176, 220, 238], [255, 200, 160], t * 2) : mix([255, 200, 160], [140, 158, 214], t * 2 - 1)).map(Math.round)})`;
    },
    sky(ctx, drift, drag) { // drifting, near clouds slide furthest and those on the horizon stay put; a drag takes them all
      drag = Math.round(drag); ctx.drawImage(wide.canvas, EDGE - Math.round(drift) - drag, 0, BW, 106, 0, 0, BW, 106);
      for (let y = 106; y < SKY_H; y++) ctx.drawImage(wide.canvas, EDGE - Math.round(drift * (SKY_H - y) / 60) - drag, y, BW, 1, 0, y, BW, 1);
      if (drag) ctx.drawImage(foot.canvas, 0, SKY_H - FOOT);
    },
    bay(ctx, clock) {
      ctx.drawImage(now.canvas, 0, 0);
      const q = Math.floor(clock / .75) / 16;
      if (q !== step) { // each row of water slides a pixel or two, never past the shore
        step = q; moving.globalCompositeOperation = 'copy'; moving.drawImage(still.canvas, 0, 0); moving.globalCompositeOperation = 'source-atop';
        for (let y = 214; y < BH; y++) moving.drawImage(still.canvas, 0, y, BW, 1, -Math.round((y > 285 ? 1.6 : 1) * Math.sin(2 * Math.PI * (4 * q + y / 9))), y, BW, 1);
      }
      ctx.drawImage(moving.canvas, 0, 0); ctx.fillStyle = glint;
      for (const [x, y, w, phase, k] of spots) { const a = Math.sin(2 * Math.PI * (k * q + phase)); if (a > .55) { ctx.globalAlpha = a > .85 ? 1 : .5; ctx.fillRect(x, y, w, 1); } } ctx.globalAlpha = 1;
    },
    front(ctx) { ctx.drawImage(front.canvas, 0, 0); },
  };
}
