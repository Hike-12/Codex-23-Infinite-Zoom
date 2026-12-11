import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { preview } from "vite";

if (
  !process.env.PLAYWRIGHT_BROWSERS_PATH &&
  existsSync(".test-results/browsers")
)
  process.env.PLAYWRIGHT_BROWSERS_PATH = resolve(".test-results/browsers");
const { chromium } = await import("playwright");
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const url = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL,
  args: ["--enable-gpu"],
});
const errors = [];
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  await mkdir(".test-results", { recursive: true });
  const anchors = [
    [780, 342],
    [752, 332],
    [814, 300],
    [738, 342],
    [725, 315],
    [710, 320],
    [720, 320],
  ];
  const stats = [];
  const depth = () => page.locator("#depth").innerText();
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
    for (let i = 0; i < 7; i++) {
      await page.locator("#rail button").nth(i).click();
      await page.waitForFunction(
        (i) => document.querySelector("#zoom").valueAsNumber === i,
        i,
      );
      const statsAtStop = await page.evaluate(
        async ({ i, anchor }) => {
          const start = performance.now(),
            times = [];
          let drift = 0;
          await new Promise((done) => {
            function sample(t) {
              const host = document
                .querySelector("#view")
                .getBoundingClientRect();
              const plate = document.querySelector(
                '.plate[data-world="' + i + '"]:not([hidden]) canvas',
              );
              const box = plate.getBoundingClientRect(),
                transform = plate.getContext("2d").getTransform();
              const point = new DOMPoint(...anchor).matrixTransform(transform);
              const x = box.left + (box.width * point.x) / plate.width,
                y = box.top + (box.height * point.y) / plate.height;
              drift = Math.max(
                drift,
                Math.abs(x - host.left - host.width / 2),
                Math.abs(y - host.top - host.height / 2),
              );
              times.push(t);
              if (t - start > 1500) done();
              else requestAnimationFrame(sample);
            }
            requestAnimationFrame(sample);
          });
          const intervals = times
            .slice(1)
            .map((t, j) => t - times[j])
            .sort((a, b) => a - b);
          return {
            world: i,
            drift: +drift.toFixed(6),
            fps: +(
              (1000 * intervals.length) /
              (times.at(-1) - times[0])
            ).toFixed(1),
            p95ms: +intervals[Math.floor(intervals.length * 0.95)].toFixed(1),
          };
        },
        { i, anchor: anchors[i] },
      );
      assert.ok(statsAtStop.drift < 0.001, JSON.stringify(statsAtStop));
      stats.push({ ...statsAtStop, width });
      await page.screenshot({
        path: ".test-results/" + width + "-world-" + i + ".png",
      });
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  console.table(stats);
  for (const sample of stats)
    assert.ok(
      sample.fps >= 55 && sample.p95ms < 34,
      "Frame budget: " + JSON.stringify(sample),
    );
  // Validate both independently composited plates during a continuous dive.
  await page.keyboard.press("1");
  await page.waitForFunction(
    () => document.querySelector("#zoom").value === "0",
  );
  await page.locator("#play").click();
  const moving = await page.evaluate(async (anchors) => {
    const times = [];
    let error = 0,
      maxLayers = 0;
    await new Promise((done) => {
      function tick(t) {
        times.push(t);
        const host = document.querySelector("#view").getBoundingClientRect();
        const visible = [...document.querySelectorAll(".plate:not([hidden])")];
        maxLayers = Math.max(maxLayers, visible.length);
        for (const el of visible) {
          const canvas = el.querySelector("canvas"),
            box = canvas.getBoundingClientRect();
          const point = new DOMPoint(
            ...anchors[Number(el.dataset.world)],
          ).matrixTransform(canvas.getContext("2d").getTransform());
          error = Math.max(
            error,
            Math.abs(
              box.left +
                (box.width * point.x) / canvas.width -
                host.left -
                host.width / 2,
            ),
            Math.abs(
              box.top +
                (box.height * point.y) / canvas.height -
                host.top -
                host.height / 2,
            ),
          );
        }
        if (t - times[0] >= 3200) done();
        else requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    return {
      fps: ((times.length - 1) * 1000) / (times.at(-1) - times[0]),
      error,
      maxLayers,
    };
  }, anchors);
  console.log("Continuous dive", moving);
  assert.equal(moving.maxLayers, 2);
  assert.ok(moving.error < 0.001);
  const forwardDepth = Number(await depth());
  await page.locator("#reverse").click();
  await page.waitForFunction(
    (z) => Number(document.querySelector("#depth").textContent) < z - 0.03,
    forwardDepth,
  );
  await page.locator("#play").click();
  const paused = await depth();
  await page.waitForTimeout(180);
  assert.equal(await depth(), paused);
  await page.locator("#reverse").click();
  await page.keyboard.press("1");
  await page.waitForFunction(
    () => document.querySelector("#zoom").value === "0",
  );
  await page.mouse.move(550, 300);
  await page.mouse.wheel(0, 230);
  await page.waitForFunction(
    () => Number(document.querySelector("#depth").textContent) > 0.05,
  );
  await page
    .locator("#view")
    .dispatchEvent("wheel", { ctrlKey: true, deltaY: -70 });
  await page.waitForFunction(
    () => Number(document.querySelector("#depth").textContent) > 0.6,
  );
  await page.locator("#play").click();
  await page.waitForTimeout(500);
  assert.equal(
    await page.locator("#play").getAttribute("aria-pressed"),
    "true",
  );
  await page.locator("#play").click();
  await page.locator("#help").click();
  assert.equal(await page.locator("dialog").isVisible(), true);
  await page.keyboard.press("Escape");
  await page.locator("#zoom").fill("7");
  await page.waitForFunction(
    () => document.querySelector("#depth").textContent === "7.00",
  );
  assert.equal(await depth(), "7.00");
  await page.waitForFunction(
    () => document.querySelector("#zoom").value === "0",
  );
  assert.equal(await page.locator("#title").innerText(), "Twilight City");
  assert.equal(await page.locator("#meters").innerText(), "1.6 × 10⁻¹² m");
  await page.locator("#play").click();
  await page.waitForFunction(
    () => Number(document.querySelector("#depth").textContent) > 7.06,
  );
  await page.locator("#reverse").click();
  await page.waitForFunction(
    () => Number(document.querySelector("#depth").textContent) < 6.95,
  );
  assert.equal(
    await page.locator("#play").getAttribute("aria-pressed"),
    "true",
  );
  await page.locator("#play").click();
  await page.locator("#view").dispatchEvent("wheel", { deltaY: -20000 });
  await page.waitForFunction(
    () => Number(document.querySelector("#depth").textContent) < -10,
  );
  await page.locator("#view").dispatchEvent("wheel", { deltaY: 50000 });
  await page.waitForFunction(
    () => Number(document.querySelector("#depth").textContent) > 32,
  );
  assert.ok((await page.locator(".plate:not([hidden])").count()) <= 2);
  await page.reload();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.keyboard.press("1");
  await page.waitForFunction(
    () => document.querySelector("#zoom").value === "0",
  );
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  const session = await page.context().newCDPSession(page);
  for (const [type, gap] of [
    ["touchStart", 15],
    ["touchMove", 65],
    ["touchEnd", 0],
  ]) {
    await session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: gap
        ? [
            { x: 190 - gap, y: 240, id: 1 },
            { x: 190 + gap, y: 240, id: 2 },
          ]
        : [],
    });
  }
  await page.waitForFunction(
    () => Number(document.querySelector("#depth").textContent) > 0.2,
  );
  const beforeSwipe = Number(await depth());
  for (const [type, y] of [
    ["touchStart", 320],
    ["touchMove", 200],
    ["touchEnd", 0],
  ]) {
    await session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: y ? [{ x: 120, y, id: 1 }] : [],
    });
  }
  await page.waitForFunction(
    (z) => Number(document.querySelector("#depth").textContent) > z + 0.18,
    beforeSwipe,
  );
  await page.waitForFunction(() => getComputedStyle(document.querySelector("#hint")).opacity === "0");
  assert.deepEqual(errors, []);
  console.log(
    "Wheel, trackpad pinch, touch pinch, auto-dive, mobile layout, endpoint, and console checks passed.",
  );
} finally {
  await browser.close();
  await new Promise((done) => server.httpServer.close(done));
}
