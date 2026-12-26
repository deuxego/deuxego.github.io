import { measure, onStill, still } from './pace';

/**
 * Small explaining drawings made of grains: lines, boxes and dots. They play twice when they come on screen, then rest.
 * Pointing at a drawing plays it once more.
 * All places are in units of one hundredth of the drawing's width, so a drawing looks the same at every size.
 */
type Point = readonly [number, number];
type Path = (u: number, time?: number) => [number, number, number, number]; // A place and the direction across the line.
/** A line. When `melt` rises from 0 to 1 its grains leave one by one, either to the line `into` or into the air. */
export type Line = { path: Path; grains: number; soft?: number; show?: (t: number) => number; melt?: (t: number) => number; into?: Path; from?: number };
export type Dot = { at: (t: number) => Point; size?: number; show?: (t: number) => number };
export type Scene = { loop: number; /** The moment that says the most. The drawing rests there. */ rest: number; lines: Line[]; dots?: Dot[] };

export const clamp = (v: number) => Math.max(0, Math.min(1, v));
/** Rises from 0 to 1 between two moments, softly. */
export const ease = (t: number, a: number, b: number) => { const v = clamp((t - a) / (b - a)); return v * v * (3 - 2 * v); };
/** Rises, stays, and falls again. */
export const during = (t: number, a: number, b: number, soft = 0.35) => ease(t, a, a + soft) * (1 - ease(t, b - soft, b));

/** A smooth line through all points. */
export function through(points: Point[], closed = false): Path {
  const many: Point[] = [];
  const at = (i: number) => (closed ? points[(i + points.length) % points.length] : points[Math.max(0, Math.min(points.length - 1, i))]);
  const spans = closed ? points.length : points.length - 1;
  for (let i = 0; i < spans; i++) for (let k = 0; k < 24; k++) {
    const t = k / 24;
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const mix = (n: 0 | 1) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3);
    many.push([mix(0), mix(1)]);
  }
  many.push(closed ? many[0] : points[points.length - 1]);
  return measured(many);
}
/** A box with round corners. */
export function box(x: number, y: number, w: number, h: number, r = 2): Path {
  const many: Point[] = [];
  for (const [cx, cy, start] of [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]])
    for (let k = 0; k <= 8; k++) { const a = ((start + k * 11.25) * Math.PI) / 180; many.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  many.push(many[0]);
  return measured(many);
}
function measured(many: Point[]): Path {
  const far = [0];
  for (let i = 1; i < many.length; i++) far.push(far[i - 1] + Math.hypot(many[i][0] - many[i - 1][0], many[i][1] - many[i - 1][1]));
  const all = far[far.length - 1];
  return (u) => {
    const want = clamp(u) * all;
    let lo = 1;
    let hi = far.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (far[mid] < want) lo = mid + 1; else hi = mid; }
    const [a, b] = [many[lo - 1], many[lo]];
    const span = far[lo] - far[lo - 1] || 1;
    const k = (want - far[lo - 1]) / span;
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, -(b[1] - a[1]) / span, (b[0] - a[0]) / span];
  };
}
/** A dot that runs along a path between two moments. */
export const along = (path: Path, a: number, b: number) => part(path, 0, 1, a, b);
/** The same for a part of the path. */
export const part = (path: Path, from: number, to: number, a: number, b: number) => (t: number): Point => {
  const [x, y] = path(from + (to - from) * ease(t, a, b));
  return [x, y];
};

const bell = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

class Drawing {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  /** Four numbers for each grain: its place on the line, across it, its delay, and its own chance. */
  readonly grains: Float32Array[];
  readonly dots: Float32Array[];
  time: number;
  end: number;
  seen = false;
  constructor(readonly box: HTMLElement, readonly scene: Scene) {
    this.canvas = box.querySelector('canvas')!;
    this.ctx = this.canvas.getContext('2d')!;
    this.time = this.end = scene.rest;
    this.grains = scene.lines.map(({ grains }) => {
      const out = new Float32Array(grains * 4);
      for (let i = 0; i < grains; i++) out.set([Math.random(), bell(), Math.random(), Math.random()], i * 4);
      return out;
    });
    this.dots = (scene.dots ?? []).map(() => {
      const out = new Float32Array(420 * 2);
      for (let i = 0; i < 420; i++) { const [a, r] = [Math.random() * 6.2832, Math.sqrt(Math.random())]; out.set([Math.cos(a) * r, Math.sin(a) * r], i * 2); }
      return out;
    });
  }
  play(times: number) { if (this.time >= this.end) this.end = this.time + this.scene.loop * times; }
  get busy() { return this.seen && this.time < this.end; }
  resize() {
    const dpr = Math.min(devicePixelRatio, 2);
    const [w, h] = [Math.round(this.canvas.clientWidth * dpr), Math.round(this.canvas.clientHeight * dpr)];
    if (!w || !h || (this.canvas.width === w && this.canvas.height === h)) return;
    this.canvas.width = w;
    this.canvas.height = h;
    this.draw();
  }
  draw() {
    const { ctx, canvas, scene } = this;
    if (!canvas.width) return;
    const t = this.time % scene.loop;
    const unit = canvas.width / 100;
    const dpr = Math.min(devicePixelRatio, 2);
    const grain = dpr * Math.max(1.05, Math.min(1.5, canvas.clientWidth / 620));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = ink;
    scene.lines.forEach((line, n) => {
      const all = this.grains[n];
      const strong = line.show?.(t) ?? 1;
      if (strong < 0.01) return;
      const melt = line.melt?.(t) ?? 0;
      const soft = line.soft ?? 0.32;
      ctx.globalAlpha = 0.86 * strong;
      for (let i = 0; i < all.length; i += 4) {
        const [u, across, wait, own] = [all[i], all[i + 1], all[i + 2], all[i + 3]];
        // Most grains hold the line. A few are loose, as in the big figures.
        const off = across * soft * (own < 0.12 ? 4 : 1);
        const [px, py, nx, ny] = line.path(u, t);
        let x = px + nx * off;
        let y = py + ny * off;
        if (melt > 0 && u >= (line.from ?? 0)) {
          const m = ease(melt, wait * 0.55, wait * 0.55 + 0.45);
          if (line.into) {
            const [qx, qy, mx, my] = line.into(u);
            const lift = Math.sin(m * Math.PI);
            x += (qx + mx * off - x) * m + lift * (own - 0.5) * 9;
            y += (qy + my * off - y) * m + lift * (wait - 0.5) * 9;
          } else {
            if (own < m * 0.9) continue;
            x += (own - 0.5) * 10 * m;
            y += (wait * 5 + across * 4) * m;
          }
        }
        ctx.fillRect(x * unit, y * unit, grain, grain);
      }
    });
    scene.dots?.forEach((dot, n) => {
      const strong = dot.show?.(t) ?? 1;
      if (strong < 0.01) return;
      const [x, y] = dot.at(t);
      const r = (dot.size ?? 1.5) * Math.max(1, 1.7 - canvas.clientWidth / 900);
      ctx.globalAlpha = strong;
      const all = this.dots[n];
      for (let i = 0; i < all.length; i += 2) ctx.fillRect((x + all[i] * r) * unit, (y + all[i + 1] * r) * unit, grain, grain);
    });
  }
}

let ink = '#12161a';
const drawings = new Map<Element, Drawing>();
let frame = 0;
let last = 0;
function tick(now: number) {
  const passed = now - last;
  last = now;
  frame = 0;
  measure(passed);
  let busy = false;
  if (!still()) for (const d of drawings.values()) if (d.busy) {
    d.time = Math.min(d.end, d.time + Math.min(0.05, passed / 1000));
    d.draw();
    busy ||= d.busy;
  }
  if (busy) frame = requestAnimationFrame(tick);
}
const wake = () => { if (!frame && !document.hidden && !still()) { last = performance.now(); frame = requestAnimationFrame(tick); } };
const readInk = () => { ink = getComputedStyle(document.documentElement).color; };

export function repaint() {
  readInk();
  for (const d of drawings.values()) d.draw();
}
export function startDrawings(scenes: Record<string, () => Scene>) {
  const boxes = document.querySelectorAll<HTMLElement>('[data-drawing]');
  if (!boxes.length) return;
  readInk();
  // A drawing is made shortly before it comes on screen. It is whole before it moves, so nobody sees half of it.
  const near = new IntersectionObserver((list) => {
    for (const { target, isIntersecting } of list) if (isIntersecting) {
      near.unobserve(target);
      const drawing = new Drawing(target as HTMLElement, scenes[(target as HTMLElement).dataset.drawing!]());
      drawings.set(target, drawing);
      sizes.observe(target);
      seen.observe(target);
      target.addEventListener('pointerenter', () => { drawing.play(1); wake(); });
    }
  }, { rootMargin: '60% 0px' });
  const sizes = new ResizeObserver((list) => { for (const { target } of list) drawings.get(target)!.resize(); });
  const seen = new IntersectionObserver((list) => {
    for (const { target, isIntersecting } of list) {
      const drawing = drawings.get(target)!;
      drawing.seen = isIntersecting;
      if (isIntersecting && !still()) { drawing.play(2); wake(); }
    }
  }, { threshold: 0.3 });
  for (const el of boxes) near.observe(el);
  onStill(() => { for (const d of drawings.values()) { d.time = d.end = d.scene.rest; d.draw(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else wake(); });
}
