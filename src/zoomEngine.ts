export type Anchor = { anchorX: number; anchorY: number };
export const BASE = 64;
export const clamp = (z: number) => Math.max(0, Math.min(7, z));

// Normalized child coordinates map into the parent as
// parentAnchor + (childPoint - childAnchor) / BASE.
// Working in local coordinates keeps deep layers clear of cancellation error.
export function camera(
  z: number,
  index: number,
  anchor: Anchor,
  width: number,
  height: number,
) {
  const fit = Math.max(width / 1440, height / 640);
  const scale = fit * Math.pow(BASE, z - index);
  return {
    scale,
    x: width / 2 - anchor.anchorX * scale,
    y: height / 2 - anchor.anchorY * scale,
  };
}
export class ZoomEngine {
  z = 0;
  target = 0;
  diving = false;
  direction: 1 | -1 = 1;
  seek(z: number) {
    this.diving = false;
    this.target = clamp(z);
  }
  toggle() {
    if (!this.diving) {
      if (this.z >= 6 && this.direction === 1) this.direction = -1;
      if (this.z === 0 && this.direction === -1) this.direction = 1;
    }
    this.target = this.z;
    this.diving = !this.diving;
  }
  reverse() {
    this.direction = this.direction === 1 ? -1 : 1;
    this.target = this.z;
  }
  step(seconds: number) {
    if (this.diving)
      this.target = Math.max(
        0,
        Math.min(
          this.direction === 1 ? 6 : 7,
          this.target + seconds * 0.125 * this.direction,
        ),
      );
    this.z += (this.target - this.z) * -Math.expm1(-8 * seconds);
    if (Math.abs(this.target - this.z) < 0.00008) this.z = this.target;
    if (this.diving && this.z === (this.direction === 1 ? 6 : 0))
      this.diving = false;
  }
}
export function bindGestures(surface: HTMLElement, engine: ZoomEngine) {
  surface.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      const unit =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? surface.clientHeight
            : 1;
      engine.seek(
        engine.target +
          event.deltaY * unit * (event.ctrlKey ? -0.009 : 0.00085),
      );
    },
    { passive: false },
  );
  const points = new Map<number, PointerEvent>();
  function distance() {
    const [a, b] = points.values();
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  }
  surface.addEventListener("pointerdown", (e) => {
    points.set(e.pointerId, e);
    surface.setPointerCapture(e.pointerId);
  });
  surface.addEventListener("pointermove", (e) => {
    if (!points.has(e.pointerId)) return;
    const previousY = points.get(e.pointerId)!.clientY;
    const oldDistance = points.size === 2 ? distance() : 0;
    points.set(e.pointerId, e);
    if (points.size === 1 && e.pointerType === "touch")
      engine.seek(
        engine.target + (previousY - e.clientY) / surface.clientHeight,
      );
    else if (oldDistance > 0 && distance() > 0)
      engine.seek(
        engine.target + Math.log(distance() / oldDistance) / Math.log(BASE),
      );
  });
  surface.addEventListener("lostpointercapture", (e) =>
    points.delete(e.pointerId),
  );
  surface.addEventListener("pointercancel", (e) => points.delete(e.pointerId));
  surface.addEventListener("pointerup", (e) => points.delete(e.pointerId));
}
