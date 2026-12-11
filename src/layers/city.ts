import { dot, glow, line, poly, random, rect, sky, type Ctx } from "./draw";
const rand = random(23);
const stars = Array.from({ length: 123 }, () => [
  rand() * 1680 - 100,
  rand() * 290,
  0.35 + rand() * 0.85,
  rand() * 6,
]);
// Batch window panes by ink. Paths stay vector-sharp at every magnification.
function panes(
  facades: Map<string, Path2D>,
  x: number,
  y: number,
  w: number,
  h: number,
  ink: string,
) {
  let p = facades.get(ink);
  if (!p) {
    p = new Path2D();
    facades.set(ink, p);
  }
  p.rect(x, y, w, h);
}
type Block = {
  x: number;
  top: number;
  w: number;
  side: number;
  ink: string;
  shade: string;
  texture: number;
  facades: Map<string, Path2D>;
};
const blocks: Block[] = [];
function block(
  x: number,
  top: number,
  w: number,
  side: number,
  ink: string,
  shade: string,
  texture = 0,
) {
  const facades = new Map<string, Path2D>();
  blocks.push({ x, top, w, side, ink, shade, texture, facades });
  const gap = texture === 1 ? 10 : 16;
  for (let y = top + 10; y < 610; y += 17)
    for (let xx = x + 6; xx < x + w - 5; xx += gap) {
      const n = rand();
      panes(
        facades,
        xx,
        y,
        texture === 1 ? 3 : 7,
        texture === 1 ? 9 : 5,
        n > 0.91
          ? "#dba887"
          : n > 0.72
            ? "#997c80"
            : n > 0.38
              ? "#51495e"
              : "#353347",
      );
    }
}
// Middle-distance silhouette and sawtooth rooflines.
for (let x = -140; x < 1630; ) {
  const w = 24 + rand() * 60;
  block(x, 335 + rand() * 113, w, 7, "#65566c", "#544a61");
  x += w + 7 + rand() * 12;
}
block(-30, 244, 116, 28, "#424054", "#302e43", 1);
block(115, 345, 106, 24, "#434053", "#332f43");
block(258, 266, 78, 22, "#484155", "#383447", 1);
block(367, 303, 110, 28, "#504659", "#393447");
block(490, 378, 74, 13, "#51465a", "#373246");
block(585, 276, 69, 18, "#514659", "#383347", 1);
block(699, 214, 153, 34, "#494052", "#302d40");
block(912, 335, 91, 20, "#494054", "#342f43");
block(1056, 261, 68, 19, "#484154", "#342f43", 1);
block(1180, 308, 122, 26, "#413c52", "#322e42");
block(1352, 235, 104, 29, "#424052", "#2d293e", 1);
const distant = new Path2D();
for (let x = -200; x < 1750; ) {
  const w = 13 + rand() * 35;
  const y = 310 + rand() * 96;
  distant.rect(x, y, w, 580 - y);
  x += w + rand() * 9;
}
const clouds = Array.from({ length: 29 }, () => [
  rand() * 1650 - 90,
  90 + rand() * 240,
  30 + rand() * 138,
  1 + rand() * 4,
]);
export function city(c: Ctx, t: number) {
  sky(c, ["#333348", "#62536b", "#ab7d87", "#e8a78e", "#f6c39a", "#a47e8a"]);
  for (const [x, y, r, p] of stars) {
    c.globalAlpha = 0.45 + 0.25 * Math.sin(t * 0.4 + p);
    dot(c, x, y, r, "#fff4dc");
  }
  c.globalAlpha = 1;
  glow(c, 1082, 241, 133, "#ffd5a22a");
  dot(c, 1082, 241, 40, "#ffdbac");
  for (const [x, y, w, h] of clouds)
    poly(
      c,
      [
        x + Math.sin(t * 0.03) * 4,
        y,
        x + w * 0.76,
        y - 2,
        x + w,
        y + h,
        x - 10,
        y + h,
      ],
      "#d4a1a23d",
    );
  poly(
    c,
    [
      -400, 465, 80, 348, 210, 360, 401, 307, 558, 354, 711, 316, 850, 359,
      1030, 300, 1180, 335, 1390, 287, 1790, 354, 1790, 680, -400, 680,
    ],
    "#aa8594",
  );
  c.fillStyle = "#93788a";
  c.fill(distant);
  for (const {
    x,
    top: y,
    w,
    side: s,
    ink,
    shade,
    texture,
    facades,
  } of blocks) {
    rect(c, x, y, w, 620 - y, ink);
    poly(c, [x + w, y, x + w + s, y + 8, x + w + s, 620, x + w, 620], shade);
    poly(c, [x, y, x + s, y - 6, x + w + s, y + 2, x + w, y + 2], "#8d7380");
    rect(c, x + w * 0.18, y - 7, w * 0.4, 7, shade);
    if (texture) {
      rect(c, x + w * 0.37, y - 14, w * 0.26, 7, ink);
      line(c, x + w * 0.48, y - 14, x + w * 0.48, y - 43, "#534658", 1.4);
    }
    if (w > 100)
      for (let yy = y + 23; yy < 620; yy += 34) rect(c, x, yy, w, 1, "#736174");
    for (let xx = x + w + 5; xx < x + w + s - 2; xx += 6)
      line(c, xx, y + 9, xx, 619, "#494052", 1);
    facades.forEach((path, ink) => {
      c.fillStyle = ink;
      c.fill(path);
    });
  }
  // Rooftop plant, aerial and red aircraft beacon.
  rect(c, 728, 197, 71, 17, "#4c4357");
  rect(c, 737, 189, 39, 9, "#5c5062");
  line(c, 757, 188, 757, 158, "#4f4459", 2);
  dot(c, 757, 158, 1.7, "#ed9a82");
  rect(c, 768, 335, 24, 14, "#2c2a39");
  rect(c, 769, 336, 22, 12, "#ffd694");
  glow(c, 780, 342, 32, "#ffb15345");
  line(c, 778, 336, 778, 348, "#a87555", 1.2);
  // River, retaining walls and an elevated suspension bridge.
  poly(
    c,
    [
      -180, 538, 76, 504, 225, 508, 330, 474, 441, 486, 556, 452, 672, 466, 770,
      438, 925, 465, 1022, 453, 1100, 476, 1255, 459, 1580, 495, 1600, 700,
      -180, 700,
    ],
    "#302e42",
  );
  rect(c, -150, 552, 1800, 160, "#353447");
  for (let i = 0; i < 52; i++) {
    const x = ((i * 103.6) % 1550) - 50;
    line(
      c,
      x,
      561 + ((i * 13) % 65),
      x + 8 + (i % 31),
      561 + ((i * 13) % 65),
      "#71627855",
      1.5,
    );
  }
  const deck = (x: number) => 519 + x * 0.038;
  for (const [x, h] of [
    [124, 121],
    [489, 111],
    [1278, 78],
  ]) {
    const y = deck(x) - h;
    rect(c, x, y, 9, 650 - y, "#252535");
    rect(c, x + 19, y + 3, 6, 647 - y, "#302b3a");
    rect(c, x - 4, y, 34, 5, "#312e3d");
    for (let k = 1; k < 5; k++)
      line(c, x + 4, y + 13 * k, x + 22, y + 13 * k + 10, "#262433", 3);
  }
  for (const [a, b, ha, hb] of [
    [-180, 128, 56, 121],
    [128, 493, 121, 111],
    [493, 1282, 111, 78],
    [1282, 1610, 78, 72],
  ]) {
    let px = a,
      py = deck(a) - ha;
    for (let i = 1; i <= 30; i++) {
      const f = i / 30,
        x = a + (b - a) * f,
        y = deck(x) - (ha * (1 - f) + hb * f) * (1 - 3.35 * f * (1 - f));
      line(c, px, py, x, y, "#302b39", 2);
      if (i % 2 === 0) line(c, x, y, x, deck(x), "#34303f", 1.5);
      px = x;
      py = y;
    }
  }
  poly(
    c,
    [
      -200,
      deck(-200),
      1700,
      deck(1700),
      1700,
      deck(1700) + 12,
      -200,
      deck(-200) + 12,
    ],
    "#201f2d",
  );
  for (let i = 0; i < 16; i++) {
    const x = ((i * 117 + t * (i % 2 ? 7 : -6) + 1800) % 1800) - 170;
    rect(c, x, deck(x) - 2, 4, 1.6, "#ffce99");
  }
}
