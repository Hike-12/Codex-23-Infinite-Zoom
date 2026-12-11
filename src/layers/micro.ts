import { dot, glow, poly, rect, sky, type Ctx } from "./draw";
export function matrix(c: Ctx, t: number) {
  sky(c, ["#100f19", "#151222", "#0d1015"]);
  const inks = ["#df625e", "#65c596", "#588bdc"];
  for (let row = -1; row < 7; row++)
    for (let col = -2; col < 16; col++)
      for (let ch = 0; ch < 3; ch++) {
        const x = col * 106 + ch * 32,
          y = row * 116;
        c.fillStyle = inks[ch];
        c.globalAlpha =
          0.72 + 0.14 * Math.sin(col * 0.51 + row * 0.38 + t * 0.22);
        c.beginPath();
        c.roundRect(x, y, 26, 103, 7);
        c.fill();
        rect(c, x + 4, y + 7, 2, 87, "#ffffff32");
        rect(c, x + 20, y + 7, 3, 90, "#00000028");
        for (let b = 1; b < 6; b++)
          rect(c, x + 3, y + b * 16, 20, 0.9, "#11121833");
      }
  c.globalAlpha = 1;
}
export function silicon(c: Ctx, t: number) {
  sky(c, ["#1e3337", "#244643", "#162f31"]);
  for (let i = 0; i < 31; i++) {
    const x = i * 53 - 75,
      y = 51 + (i % 4) * 12;
    rect(c, x, y, 32, 59, "#355552");
    rect(c, x + 4, y + 5, 23, 41, "#263f40");
    for (let k = 0; k < 5; k++)
      rect(c, x + 2 + k * 6, y + 61, 3, 10, "#c19366");
    const dx = ((i % 7) - 3) * 14;
    const stop = 158 + (i % 5) * 22;
    for (const flip of [false, true]) {
      c.save();
      if (flip) {
        c.translate(0, 640);
        c.scale(1, -1);
      }
      c.beginPath();
      c.moveTo(x + 15, y + 71);
      c.lineTo(x + 15, stop);
      c.lineTo(x + 15 + dx, stop + Math.abs(dx));
      c.lineTo(x + 15 + dx, 273);
      c.strokeStyle = i % 3 ? "#a6825b" : "#d1a36a";
      c.lineWidth = 2.4;
      c.stroke();
      dot(c, x + 15 + dx, 273, 3.8, "#dda975");
      dot(c, x + 15, stop - 20 + Math.sin(t * 0.8 + i) * 15, 2, "#ffe0a0");
      c.restore();
    }
  }
  for (let i = -1; i < 10; i++) {
    const x = i * 163 + 24;
    poly(c, [x, 321, x + 43, 292, x + 138, 292, x + 95, 321], "#669088");
    poly(c, [x, 321, x + 95, 321, x + 95, 348, x, 348], "#42645f");
    for (let k = 0; k < 4; k++) {
      const a = x + 12 + k * 19;
      poly(c, [a, 319, a + 43, 290, a + 43, 281, a, 310], "#be9670");
      poly(c, [a, 310, a + 43, 281, a + 48, 284, a + 5, 314], "#f2c18a");
      rect(c, a, 313, 5, 22, "#ae7f58");
    }
  }
}
// A conventional diamond-cubic cell has four FCC sites, each with four
// tetrahedral neighbours offset by a quarter of the cell diagonal.
const sites = [
  [0, 0, 0],
  [0, 2, 2],
  [2, 0, 2],
  [2, 2, 0],
];
const bonds = [
  [1, 1, 1],
  [1, -1, -1],
  [-1, 1, -1],
  [-1, -1, 1],
];
const crystalPoints: { x: number; y: number; z: number; phase: number }[] = [];
const edges: [number, number][] = [];
const pointIds = new Map<string, number>();
function site(x: number, y: number, z: number) {
  const key = [x, y, z].join(",");
  const existing = pointIds.get(key);
  if (existing !== undefined) return existing;
  const id = crystalPoints.length;
  crystalPoints.push({
    x: 710 + x * 46 + z * 15,
    y: 320 + y * 42 - z * 19,
    z,
    phase: x * 0.7 + y * 0.31 + z * 0.92,
  });
  pointIds.set(key, id);
  return id;
}
for (let i = -5; i <= 4; i++)
  for (let j = -2; j <= 2; j++)
    for (const [u, v, w] of sites) {
      const x = 4 * i + u,
        y = 4 * j + v,
        a = site(x, y, w);
      for (const [dx, dy, dz] of bonds)
        edges.push([a, site(x + dx, y + dy, w + dz)]);
    }
export function crystal(c: Ctx, t: number) {
  sky(c, ["#24283e", "#353b54", "#26313c"]);
  const positions = crystalPoints.map((p) => [
    p.x + (p.phase ? 1.6 * Math.sin(t * 1.2 + p.phase) : 0),
    p.y + (p.phase ? 1.4 * Math.cos(t + p.phase) : 0),
  ]);
  c.beginPath();
  for (const [a, b] of edges) {
    c.moveTo(positions[a][0], positions[a][1]);
    c.lineTo(positions[b][0], positions[b][1]);
  }
  c.strokeStyle = "#909caf";
  c.lineWidth = 2.2;
  c.stroke();
  positions.forEach(([x, y], i) => {
    const front = crystalPoints[i].z > 0;
    dot(c, x, y, front ? 7 : 5, front ? "#abc9c6" : "#9396ac");
    if (front) dot(c, x - 1.7, y - 1.9, 2.1, "#e0ebd9");
  });
  glow(c, 710, 320, 28, "#ffe7b066");
  dot(c, 710, 320, 7, "#f6d9aa");
}
export function atom(c: Ctx, t: number) {
  sky(c, ["#17182a", "#202137", "#161a29"]);
  for (let i = 0; i < 126; i++)
    dot(
      c,
      ((i * 113.3) % 1600) - 60,
      (i * i * 17.1) % 700,
      0.5 + (i % 3) * 0.4,
      "#a5a1bd77",
    );
  const x = 720,
    y = 320;
  glow(c, x, y, 220, "#7f668b45");
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.35 + (i * Math.PI) / 4);
    const a = 220 - i * 12,
      b = 61 + i * 3;
    c.beginPath();
    c.ellipse(0, 0, a, b, 0, 0, Math.PI * 2);
    c.strokeStyle = i % 2 ? "#9d8aa4" : "#91b5b7";
    c.lineWidth = 1.6;
    c.stroke();
    const p = t * (0.33 + i * 0.05) + i * 1.75,
      ex = a * Math.cos(p),
      ey = b * Math.sin(p);
    if (t >= 0) {
      glow(c, ex, ey, 12, "#b6efffa0");
      dot(c, ex, ey, 4.5, "#dbf9fa");
    }
    c.restore();
  }
  glow(c, x, y, 60, "#ffb26d85");
  for (let i = 0; i < 27; i++) {
    const a = i * 2.39996,
      r = 4.1 * Math.sqrt(i);
    dot(
      c,
      x + r * Math.cos(a),
      y + r * Math.sin(a),
      6,
      i % 3 ? "#edaa82" : "#ffe0a6",
    );
  }
}
