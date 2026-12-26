import { type AreaLook, calm, clamp, dots, fan, rand, sow, type Spot, Strands } from '../strands';

/** From idea to launch: loose lines become one line, and it draws the outline of what each step brings. */
type Kind = 'one' | 'list' | 'next' | 'store';
interface Screen { /** The middle along the line. */ m: number; /** Half of its size along the line and across it. */ long: number; wide: number; kind: Kind }

const canvas = document.querySelector<HTMLCanvasElement>('#way')!;
const steps = [...document.querySelectorAll('.way li')];
let art: Strands | undefined;
let size = '';
let now = 0;
let busy = false;
let near = false;

/** Half of a round box, from its near side to its far side. */
function half(m: number, c: number, long: number, wide: number, side: number, out: Spot[]) {
  for (let k = 0; k <= 48; k++) {
    const a = Math.PI * (1 - k / 48);
    const [x, y] = [Math.cos(a), Math.sin(a)];
    out.push([m + Math.sign(x) * Math.abs(x) ** 0.24 * long, c + side * Math.abs(y) ** 0.24 * wide]);
  }
}
/** What stands on a drawn screen. The last of the three is not ready yet, so it stays loose. */
function fill(to: Strands, x: number, y: number, w: number, h: number, from: number, kind: Kind) {
  const p = w * 0.13;
  const inner = w - 2 * p;
  const solid = kind !== 'next';
  const put = (dx: number, dy: number, dw: number, dh: number, look: Partial<AreaLook> = {}) => to.area(x + p + dx * inner, y + dy * h, dw * inner, dh * h, { from, solid, ...look });
  if (kind === 'store') {
    put(0, 0.1, 0.36, (0.36 * inner) / h, { round: w * 0.075 });
    put(0.46, 0.115, 0.54, 0.022);
    put(0.46, 0.16, 0.34, 0.022);
    put(0.46, 0.2, 0.32, 0.05, { round: 20 });
    for (const k of [0, 1, 2]) put(k * 0.35, 0.36, 0.3, 0.34, { solid: false, dense: 0.2 });
    put(0, 0.77, 1, 0.02);
    put(0, 0.82, 0.8, 0.02);
    put(0, 0.87, 0.9, 0.02);
    return;
  }
  put(0, 0.12, 0.5, 0.03);
  if (kind === 'list') {
    for (const k of [0, 1, 2, 3]) put(0, 0.23 + k * 0.145, 1, 0.1, { solid: false, dense: 0.17 });
  } else {
    put(0, 0.21, 1, 0.34, { solid: false, dense: kind === 'next' ? 0.05 : 0.2 });
    put(0, 0.61, 1, 0.02);
    put(0, 0.66, 0.7, 0.02);
  }
  put(0, 0.81, 1, 0.09, { round: 20 });
}
function build() {
  const [W, H] = [canvas.clientWidth, canvas.clientHeight];
  if (!W || !H || size === `${W} ${H}`) return;
  size = `${W} ${H}`;
  sow(7);
  const d = dots();
  canvas.width = W * d;
  canvas.height = H * d;
  const tall = H > W; // On a phone the line runs down beside the steps.
  const box = canvas.getBoundingClientRect();
  const made = new Strands(canvas, tall);
  const rows = steps.map((step) => { const r = step.getBoundingClientRect(); return tall ? r.top - box.top : r.left - box.left; });
  const all = tall ? 14 : 24;
  const thick = tall ? 3.5 : 7;
  const mid = tall ? W / 2 : H * 0.52;
  const screens: Screen[] = [];
  let first: number;
  if (tall) {
    const put = (k: number, h: number, kind: Kind) => screens.push({ m: rows[k] + 6 + h / 2, long: h / 2, wide: 27, kind });
    put(1, 104, 'one');
    put(2, Math.min(96, (rows[3] - rows[2] - 40) / 2 + 14), 'list');
    put(3, 104, 'store');
    first = rows[1] - 26;
  } else {
    const h = H * 0.94;
    const w = h * 0.5;
    const gap = rows[2] - rows[1];
    screens.push({ m: rows[1] + w / 2, long: w / 2, wide: h / 2, kind: 'one' });
    const s = Math.min(w * 0.8, gap * 0.235);
    for (const [j, kind] of (['one', 'list', 'next'] as const).entries()) screens.push({ m: rows[2] + s / 2 + j * s * 1.17, long: s / 2, wide: s * (j === 1 ? 1.06 : 0.97), kind });
    screens.push({ m: rows[3] + w / 2, long: w / 2, wide: h / 2, kind: 'store' });
    first = rows[1] - gap * 0.16;
  }
  for (let i = 0; i < all; i++) {
    const off = (i / (all - 1) - 0.5) * thick;
    const side = Math.sign(off) || 1;
    const line = fan(i, all, { start: tall ? -10 : -30, stop: first, from: mid, spread: tall ? W * 1.15 : H * 1.05, to: mid + off, wave: tall ? 5 : 15 });
    for (const { m, long, wide } of screens) {
      line.push([m - long - 5, mid + off]);
      half(m, mid, long - 1 + Math.abs(off), wide - thick / 2 + Math.abs(off), side, line);
      line.push([m + long + 5, mid + off]);
    }
    if (!tall) line.push([W + 4, mid + off]); // After the launch the line goes on.
    made.strand(line, { loose: (m) => (m < first ? (1 - Math.max(0, m) / first) * (tall ? 4 : 9) : 0) + 1.3, each: tall ? 0.3 : 0.24 });
  }
  for (const { m, long, wide, kind } of screens) {
    const [w, h] = tall ? [wide * 2, long * 2] : [long * 2, wide * 2];
    fill(made, (tall ? mid : m) - w / 2, (tall ? m : mid) - h / 2, w, h, m, kind);
  }
  const last = screens[screens.length - 1];
  made.end = tall ? last.m + last.long + 80 : W + 150;
  art = made;
  made.draw(calm.matches ? made.end : now);
}
/** How far the front should be. It only goes on, so scrolling back changes nothing. */
function goal() {
  if (!art || calm.matches) return art?.end ?? 0;
  const { top, height } = canvas.getBoundingClientRect();
  return art.tall ? clamp((innerHeight * 0.72 - top) / height) * art.end * 1.02 : clamp((innerHeight * 0.86 - top) / (innerHeight * 0.62)) * art.end;
}
function step() {
  if (!art) return;
  const to = Math.max(now, goal());
  now += (to - now) * 0.11;
  if (Math.abs(to - now) < 0.6) now = to;
  if (now !== art.front) art.draw(now);
  busy = near && now !== to;
  if (busy) requestAnimationFrame(step);
}
const wake = () => { if (near && art && !busy) { busy = true; requestAnimationFrame(step); } };
const renew = () => { if (near) { build(); wake(); } };

new IntersectionObserver((list) => { near = list[list.length - 1].isIntersecting; renew(); }, { rootMargin: '200px 0px' }).observe(canvas);
new ResizeObserver(renew).observe(canvas);
addEventListener('scroll', wake, { passive: true });
document.fonts.ready.then(() => { size = ''; renew(); });
addEventListener('tone', () => art?.draw(art.front));
