export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Frame-rate independent easing towards a target. */
export const damp = (from: number, to: number, speed: number, dt: number) =>
  to + (from - to) * Math.exp(-speed * dt);

/** Runs `frame` while the tab is visible. `dt` is capped so a paused tab does not jump. */
export function loop(frame: (time: number, dt: number) => void) {
  let last = performance.now();
  let time = 0;
  let id = 0;
  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    frame(time, dt);
    id = requestAnimationFrame(tick);
  };
  const start = () => { cancelAnimationFrame(id); last = performance.now(); id = requestAnimationFrame(tick); };
  document.addEventListener('visibilitychange', () => (document.hidden ? cancelAnimationFrame(id) : start()));
  start();
}
