/** Loose lines and grains that come together, drawn with ordinary squares. The home page and the end of each page use them. */
const root = document.documentElement;
/** The same start gives the same drawing, so a new size or colour never changes its shape. */
let seed = 7;
export const sow = (value: number) => { seed = value; };
export const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const bell = () => rand() + rand() + rand() + rand() - 2;
export const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const ink = () => getComputedStyle(root).color;
export const dots = () => Math.min(devicePixelRatio, 2);
export const pause = (ms: number) => new Promise<void>((done) => { setTimeout(done, ms); });
/** Calls back once, when the element comes into view. */
export const once = (el: Element, run: () => void, threshold = 0.35) => new IntersectionObserver((list, me) => {
  if (list.some((entry) => entry.isIntersecting)) { me.disconnect(); run(); }
}, { threshold }).observe(el);

/** A place: along the main direction, across it. */
export type Spot = [along: number, across: number];
interface Area { x: number; y: number; w: number; h: number; round: number; from: number }
export interface AreaLook { round?: number; /** False makes it of loose grains. */ solid?: boolean; from: number; dense?: number }

/** Holds lines, areas and grains, and draws everything up to one front that moves along the main direction. */
export class Strands {
  /** The front that brings everything into its place. */
  end = 0;
  front = -1;
  readonly pen: CanvasRenderingContext2D;
  readonly strands: { points: Spot[]; width: number }[] = [];
  readonly areas: Area[] = [];
  /** Seven numbers for each grain: its place, its small offset, its way through the air, and where the front reaches it. */
  readonly grains: number[] = [];

  /** `turned` draws from the right edge to the left. */
  constructor(readonly canvas: HTMLCanvasElement, readonly tall: boolean, readonly turned = 0) {
    this.pen = canvas.getContext('2d')!;
  }
  at(m: number, c: number): Spot { return this.turned ? [this.turned - m, c] : this.tall ? [c, m] : [m, c]; }
  strand(points: Spot[], { width = 1.05, loose = () => 1.6, each = 0.34 }: { width?: number; loose?: (along: number) => number; each?: number } = {}) {
    this.strands.push({ points, width });
    let length = 0;
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (length += d * each; length > 1; length--) {
        const k = rand();
        const m = a[0] + (b[0] - a[0]) * k;
        this.grain(m, a[1] + (b[1] - a[1]) * k, loose(m), m);
      }
    }
  }
  grain(m: number, c: number, loose: number, from: number) { this.grains.push(m, c, bell() * loose, bell() * loose, bell(), bell(), from); }
  /** An area of the drawn screens. Solid, or made of grains. */
  area(x: number, y: number, w: number, h: number, { round = 3, solid = true, from, dense = 0.09 }: AreaLook) {
    if (solid) { this.areas.push({ x, y, w, h, round, from }); return; }
    for (let n = w * h * dense; n > 0; n--) {
      const [gx, gy] = [x + rand() * w, y + rand() * h];
      this.grain(this.tall ? gy : gx, this.tall ? gx : gy, 0.5, from);
    }
  }
  draw(front: number) {
    const { pen, canvas, grains } = this;
    const d = dots();
    const soft = this.tall ? 60 : 150;
    this.front = front;
    pen.setTransform(d, 0, 0, d, 0, 0);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.fillStyle = pen.strokeStyle = ink();
    pen.globalAlpha = 0.85;
    for (const { points, width } of this.strands) {
      pen.lineWidth = width;
      pen.beginPath();
      pen.moveTo(...this.at(...points[0]));
      for (let i = 1; i < points.length && points[i][0] <= front; i++) pen.lineTo(...this.at(...points[i]));
      pen.stroke();
    }
    for (const { x, y, w, h, round, from } of this.areas) {
      const k = ease((front - from) / soft);
      if (!k) continue;
      pen.globalAlpha = k;
      pen.beginPath();
      pen.roundRect(x, y, w, h, round);
      pen.fill();
    }
    // Ahead of the front the grains float loosely around the place they will take.
    for (const settled of [true, false]) {
      pen.globalAlpha = settled ? 0.62 : 0.34;
      for (let i = 0; i < grains.length; i += 7) {
        const k = ease((front - grains[i + 6]) / soft);
        if ((k > 0.5) !== settled) continue;
        const air = (1 - k) * (this.tall ? 9 : 17);
        const [x, y] = this.at(grains[i] + grains[i + 2] + grains[i + 4] * air, grains[i + 1] + grains[i + 3] + grains[i + 5] * air);
        pen.fillRect(x, y, 1.1, 1.1);
      }
    }
  }
}

/** One of many loose lines that come together: from `start` with a wide spread to `stop` in one line. */
export function fan(i: number, all: number, { start, stop, from, spread, to, wave }: { start: number; stop: number; from: number; spread: number; to: number; wave: number }) {
  const a = from + (i / (all - 1) - 0.5) * spread + bell() * spread * 0.03;
  const first = start + rand() * (stop - start) * 0.09;
  const w = 6 + rand() * 8;
  const shift = rand() * 6;
  const out: Spot[] = [];
  for (let t = 0; t <= 1.0001; t += 0.014) out.push([first + (stop - first) * t, a + (to - a) * ease(t * 1.02) + Math.sin(t * w + shift) * wave * (1 - t) ** 2]);
  return out;
}
