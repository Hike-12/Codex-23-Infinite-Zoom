import "./style.css";
import { Plate } from "./renderer";
import { worlds } from "./layers";
import { BASE, bindGestures, wrap, ZoomEngine } from "./zoomEngine";

const get = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const canvas = get("view");
const plates = [new Plate(canvas), new Plate(canvas)];
const engine = new ZoomEngine();
const range = get<HTMLInputElement>("zoom");
const play = get("play");
const viewer = document.querySelector<HTMLElement>(".viewer")!;
const dialog = document.querySelector("dialog")!;
const icons = {
  book: '<path d="M2 4q4-2 8 1 4-3 8-1v11q-4-2-8 1-4-3-8-1zM10 5v11"/>',
  expand: '<path d="M7 3H3v4m10-4h4v4M3 13v4h4m10-4v4h-4"/>',
  play: '<path d="m6 3 10 7-10 7z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M6 4v12m8-12v12" stroke-width="3"/>',
  mouse: '<rect x="5" y="2" width="10" height="16" rx="5"/><path d="M10 5v4"/>',
};
function icon(name: keyof typeof icons) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
    icons[name] +
    "</svg>"
  );
}
document.querySelectorAll<HTMLElement>("[data-icon]").forEach((el) => {
  el.innerHTML = icon(el.dataset.icon as keyof typeof icons);
});
const number = (i: number) => String(i + 1).padStart(2, "0");
const period = worlds.length;
const cycleStart = () => engine.z - wrap(engine.z, period);
const seekWorld = (index: number) => engine.seek(cycleStart() + index);
const ticks = worlds.map((world, i) => {
  const tick = document.createElement("button");
  tick.textContent = world.scaleLabel;
  tick.setAttribute("aria-label", world.scaleLabel + ", " + world.name);
  tick.onclick = () => seekWorld(i);
  get("rail").append(tick);
  return tick;
});
function measure(z: number) {
  const phase = wrap(z, period);
  const index = Math.floor(phase);
  const start = Math.log10(worlds[index].meters);
  const end =
    index < 6 ? Math.log10(worlds[index + 1].meters) : start - Math.log10(BASE);
  const cycleSpan = Math.log10(
    worlds[period - 1].meters / (BASE * worlds[0].meters),
  );
  const logMeters =
    start +
    (end - start) * (phase - index) +
    Math.floor(z / period) * cycleSpan;
  // Only exponentiate the fractional decade, even after hundreds of cycles.
  const decade = Math.floor(logMeters);
  const [mantissa, carry] = (10 ** (logMeters - decade))
    .toExponential(1)
    .split("e");
  const exponent = decade + Number(carry);
  const superscript = [...String(exponent)]
    .map((ch) => (ch === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(ch)]))
    .join("");
  return mantissa + " × 10" + superscript + " m";
}
const cards = worlds.map((world, i) => {
  const card = document.createElement("button");
  card.className = "card";
  card.setAttribute("aria-label", "Explore " + world.name);
  card.innerHTML =
    '<canvas aria-hidden="true"></canvas><div class="card-info"><span>' +
    number(i) +
    "</span><span>" +
    world.scaleLabel +
    "</span></div><strong>" +
    world.name +
    "</strong>";
  card.onclick = () => seekWorld(i);
  get("worlds").append(card);
  return card;
});
function thumbnails() {
  cards.forEach((card, i) => {
    const thumb = card.querySelector("canvas")!,
      w = thumb.clientWidth,
      h = thumb.clientHeight;
    thumb.width = Math.round(w * devicePixelRatio);
    thumb.height = Math.round(h * devicePixelRatio);
    const c = thumb.getContext("2d")!,
      world = worlds[i];
    const scales = [1, 1.55, 1.65, 2.2, 1.5, 1.9, 2.05];
    const s = Math.max(thumb.width / 1440, thumb.height / 640) * scales[i];
    c.setTransform(
      s,
      0,
      0,
      s,
      thumb.width / 2 - world.anchorX * s,
      thumb.height / 2 - world.anchorY * s,
    );
    world.draw(c, 0);
  });
}
let width = 0,
  height = 0,
  dpr = 0;
let layoutChanged = true;
function resize() {
  layoutChanged = true;
  const bounds = canvas.getBoundingClientRect();
  width = bounds.width;
  height = bounds.height;
  dpr = devicePixelRatio || 1;

  thumbnails();
}
new ResizeObserver(resize).observe(canvas);
let previousLayer = Number.NaN,
  lastReadout = "",
  lastDiving: boolean | undefined;
let measuredZ = -1;
function updateHud() {
  const phase = wrap(engine.z, period);
  if (measuredZ !== engine.z) {
    get("meters").textContent = measure(engine.z);
    measuredZ = engine.z;
  }
  const absoluteLayer = Math.round(engine.z);
  const i = wrap(absoluteLayer, period);
  if (previousLayer !== absoluteLayer) {
    const w = worlds[i];
    get("world-number").textContent =
      "WORLD " +
      number(i) +
      " / 07" +
      (Math.floor(absoluteLayer / period)
        ? "  /  CYCLE " + Math.floor(absoluteLayer / period)
        : "");
    get("title").textContent = w.name;
    get("description").textContent = w.description;
    get("layer-name").textContent = w.name;
    ticks.forEach((tick, k) =>
      tick.setAttribute("aria-current", String(i === k)),
    );
    get("target").textContent = w.target;
    get("current").textContent = number(i);
    cards.forEach((c, k) => c.setAttribute("aria-current", String(k === i)));
    previousLayer = absoluteLayer;
  }
  if (lastDiving !== engine.diving) {
    play.setAttribute("aria-pressed", String(engine.diving));
    play.querySelector("i")!.innerHTML = icon(engine.diving ? "pause" : "play");
    play.setAttribute(
      "aria-label",
      engine.diving ? "Pause Auto-Dive" : "Play Auto-Dive",
    );
    play.querySelector("span")!.textContent = engine.diving
      ? "Pause dive"
      : "Auto-Dive";
    lastDiving = engine.diving;
  }
  const readout = engine.z.toFixed(2);
  if (readout !== lastReadout) {
    get("depth").textContent = readout;
    lastReadout = readout;
  }
  if (
    Math.abs(range.valueAsNumber - phase) > 0.0005 &&
    !range.matches(":active")
  )
    range.value = String(phase);
}
let previous = 0,
  next = 0;
function frame(now: number) {
  requestAnimationFrame(frame);
  if (now + 0.6 < next) return;
  next = Math.max(next + 1000 / 60, now);
  if (dpr !== devicePixelRatio) resize();
  const oldZ = engine.z;
  engine.step(previous ? Math.min(0.1, (now - previous) / 1000) : 0);
  previous = now;
  if (oldZ === engine.z && !layoutChanged) {
    updateHud();
    return;
  }
  layoutChanged = false;
  const lower = Math.floor(engine.z),
    fraction = engine.z - lower;
  plates[wrap(lower, 2)].show(lower, engine.z, width, height, false);
  const inner = plates[wrap(lower + 1, 2)];
  if (fraction > 0.04 || wrap(lower, period) === period - 1)
    inner.show(lower + 1, engine.z, width, height, true);
  else inner.hide();
  updateHud();
}
bindGestures(canvas, engine);
let scrubStart: number | undefined;
range.addEventListener("pointerdown", () => {
  scrubStart = cycleStart();
});
range.addEventListener("lostpointercapture", () => {
  scrubStart = undefined;
});
range.oninput = () =>
  engine.seek((scrubStart ?? cycleStart()) + range.valueAsNumber);
get("minus").onclick = () => engine.seek(engine.target - 0.25);
get("plus").onclick = () => engine.seek(engine.target + 0.25);
play.onclick = () => {
  engine.toggle();
  syncDirection();
};
function syncDirection() {
  get("reverse").setAttribute("aria-pressed", String(engine.direction === -1));
}
get("reverse").onclick = () => {
  engine.reverse();
  syncDirection();
};
function dismissHint() {
  get("hint").classList.add("dismissed");
}
viewer.addEventListener("wheel", dismissHint, { once: true, passive: true });
document.addEventListener("pointerdown", dismissHint, { once: true });
document.addEventListener("keydown", dismissHint, { once: true });
get("help").onclick = () => dialog.showModal();
get("close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog && !dialog.matches(":hover")) dialog.close();
};
get("expand").onclick = async () => {
  if (document.fullscreenElement) await document.exitFullscreen();
  else await viewer.requestFullscreen();
};
document.addEventListener("fullscreenchange", () =>
  get("expand").setAttribute(
    "aria-label",
    document.fullscreenElement ? "Exit fullscreen" : "Enter fullscreen",
  ),
);
document.addEventListener("keydown", (e) => {
  if (dialog.open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === " " && (e.target === document.body || e.target === canvas)) {
    e.preventDefault();
    engine.toggle();
    syncDirection();
  }
  if (e.target !== range && e.key.startsWith("Arrow")) {
    e.preventDefault();
    engine.seek(
      engine.target +
        (["ArrowRight", "ArrowDown"].includes(e.key) ? 0.25 : -0.25),
    );
  }
  if (/^[1-7]$/.test(e.key)) seekWorld(Number(e.key) - 1);
});
resize();
requestAnimationFrame(frame);
