import { camera, wrap } from "./zoomEngine";
import { worlds } from "./layers";

type Key = [number, number, number?];
// Tiny moving details live on compositor layers. The vector plate only needs
// repainting when the viewport or the required backing resolution changes.
function ambient(group: HTMLElement, index: number) {
  const world = worlds[index];
  function particle(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    keys: Key[],
    seconds: number,
  ) {
    const el = document.createElement("span");
    Object.assign(el.style, {
      position: "absolute",
      left: x - world.anchorX - w / 2 + "px",
      top: y - world.anchorY - h / 2 + "px",
      width: w + "px",
      height: h + "px",
      background: color,
      borderRadius: "50%",
    });
    group.append(el);
    el.animate(
      keys.map(([dx, dy, opacity = 1]) => ({
        transform: "translate(" + dx + "px," + dy + "px)",
        opacity,
      })),
      { duration: seconds * 1000, iterations: Infinity },
    );
  }
  switch (index) {
    case 0:
      for (let i = 0; i < 15; i++)
        particle(
          190 + i * 77,
          110 + ((i * 53) % 150),
          2,
          2,
          "#fff0dc",
          [
            [0, 0, 0.1],
            [0, 0, 0.9],
            [0, 0, 0.1],
          ],
          2 + i * 0.31,
        );
      for (let i = 0; i < 6; i++)
        particle(
          100 + i * 211,
          519 + (100 + i * 211) * 0.038,
          5,
          2,
          "#ffd9a4",
          [
            [0, 0, 0],
            [20, 0.76, 1],
            [100, 3.8, 1],
            [120, 4.56, 0],
          ],
          11 + i,
        );
      break;
    case 1:
      for (let i = 0; i < 3; i++)
        particle(
          938 + i * 5,
          365,
          3,
          11,
          "#fff3e5",
          [
            [0, 0, 0],
            [-4, -7, 0.26],
            [3, -17, 0.18],
            [-2, -27, 0],
          ],
          2.8 + i * 0.6,
        );
      break;
    case 2:
      particle(
        814,
        300,
        13,
        13,
        "#fff9de",
        [
          [0, 0, 0.1],
          [0, 0, 0.8],
          [0, 0, 0.1],
        ],
        3.2,
      );
      break;
    case 3:
      for (let i = 0; i < 9; i++)
        particle(
          32 + (i % 3) * 212,
          118 + Math.floor(i / 3) * 116,
          22,
          93,
          "#e9fff4",
          [
            [0, 0, 0],
            [0, 0, 0.12],
            [0, 0, 0],
          ],
          3 + i * 0.4,
        );
      break;
    case 4:
      for (let i = 2; i < 27; i += 2) {
        const x = i * 53 - 60,
          y = 51 + (i % 4) * 12 + 71,
          stop = 158 + (i % 5) * 22,
          dx = ((i % 7) - 3) * 14;
        particle(
          x,
          y,
          5,
          5,
          "#ffe0a0",
          [
            [0, 0, 0],
            [0, stop - y, 1],
            [dx, stop - y + Math.abs(dx), 1],
            [dx, 273 - y, 0],
          ],
          2 + i * 0.065,
        );
      }
      break;
    case 5:
      for (let i = -3; i < 4; i++)
        for (let j = -1; j < 2; j++) {
          if (!i && !j) continue;
          particle(
            710 + i * 184,
            320 + j * 168,
            10,
            10,
            "#abc9c6",
            [
              [0, 0],
              [1.3, -1.4],
              [-1.2, 0.7],
              [0, 0],
            ],
            1.1 + Math.abs(i * 0.21 + j * 0.13),
          );
        }
      break;
    case 6:
      for (let i = 0; i < 4; i++) {
        const a = 220 - i * 12,
          b = 61 + i * 3,
          tilt = -0.35 + (i * Math.PI) / 4;
        const keys: Key[] = Array.from({ length: 97 }, (_, k) => {
          const p = (k * Math.PI) / 48 + i * 1.75,
            x = a * Math.cos(p),
            y = b * Math.sin(p);
          return [
            x * Math.cos(tilt) - y * Math.sin(tilt),
            x * Math.sin(tilt) + y * Math.cos(tilt),
          ];
        });
        particle(720, 320, 9, 9, "#d2f9f9", keys, 15 - i * 1.7);
      }
  }
}

export class Plate {
  private root = document.createElement("div");
  private bitmap = document.createElement("canvas");
  private details = document.createElement("div");
  private index = -1;
  private lastKey = "";
  constructor(host: HTMLElement) {
    this.root.className = "plate";
    this.root.append(this.bitmap, this.details);
    host.append(this.root);
  }
  hide() {
    this.root.hidden = true;
  }
  show(
    level: number,
    z: number,
    width: number,
    height: number,
    child: boolean,
  ) {
    const index = wrap(level, worlds.length);
    const cycle = Math.floor(level / worlds.length);
    const w = worlds[index],
      m = camera(z, level, w, width, height);
    // The next skyline starts inside the nucleus. Open its round aperture
    // into the full frame before the parent atom leaves the viewport.
    if (index === 0 && child) {
      const radius = Math.min(50, Math.max(0, -(z - level) * 125));
      this.bitmap.style.borderRadius = radius + "%";
    } else this.bitmap.style.borderRadius = "";
    if (this.index !== index) {
      this.details.replaceChildren();
      ambient(this.details, index);
      this.index = index;
    }
    this.root.hidden = false;
    this.root.style.zIndex = child ? "1" : "0";
    this.root.dataset.world = String(index);
    this.root.style.transform =
      "translate(" +
      width / 2 +
      "px," +
      height / 2 +
      "px) scale(" +
      m.scale +
      ")";
    // The bitmap always contains at least one sample per physical pixel.
    // Bucket the resolution upward and crop to the largest visible rectangle
    // in that bucket, so zooming never expands an undersampled bitmap.
    const bucket = 2 ** (Math.ceil(3 * Math.log2(m.scale)) / 3);
    const minimum = bucket / Math.cbrt(2);
    const sw = Math.min(width / minimum, child ? 1440 : Infinity),
      sh = Math.min(height / minimum, child ? 640 : Infinity);
    const key = [level, bucket, width, height, devicePixelRatio, child].join(
      "/",
    );
    if (key === this.lastKey) return;
    this.lastKey = key;
    // Each nested skyline has its own twilight palette.
    const hue = wrap(cycle * 47, 360);
    this.bitmap.style.filter =
      index === 0 && hue ? "hue-rotate(" + hue + "deg)" : "";
    const bitmap = this.bitmap;
    bitmap.width = Math.ceil(sw * bucket * devicePixelRatio);
    bitmap.height = Math.ceil(sh * bucket * devicePixelRatio);
    Object.assign(bitmap.style, { width: sw + "px", height: sh + "px" });
    const sx = bitmap.width / sw,
      sy = bitmap.height / sh,
      c = bitmap.getContext("2d", { alpha: false })!;
    c.setTransform(
      sx,
      0,
      0,
      sy,
      bitmap.width / 2 - w.anchorX * sx,
      bitmap.height / 2 - w.anchorY * sy,
    );
    w.draw(c, index === 6 ? -1 : 0);
    this.details.style.clipPath = child
      ? "inset(-320px -720px -320px -720px)"
      : "none";
  }
}
