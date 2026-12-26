import { calm, clamp, dots, fan, once, sow, Strands } from './strands';

/** At the end of a page loose lines run from the right edge into the one button. */
const canvas = document.querySelector<HTMLCanvasElement>('#lines')!;
const button = document.querySelector('#last-call')!;
let art: Strands | undefined;
let began = 0;
let seen = false;

function build() {
  const [W, H] = [canvas.clientWidth, canvas.clientHeight];
  if (!W) return; // A phone doesn't show the drawing.
  const d = dots();
  canvas.width = W * d;
  canvas.height = H * d;
  sow(11);
  art = new Strands(canvas, false, W);
  const [b, c] = [button.getBoundingClientRect(), canvas.getBoundingClientRect()];
  const stop = W - (b.right - c.left - 3);
  const mid = b.top - c.top + b.height / 2;
  const all = 30;
  art.end = stop;
  for (let i = 0; i < all; i++) {
    const line = fan(i, all, { start: -40, stop, from: H * 0.42, spread: H * 1.05, to: mid + (i / (all - 1) - 0.5) * 9, wave: 16 });
    art.strand(line, { loose: (m) => (1 - clamp(m / stop)) * 10 + 1.3, each: 0.2 });
  }
  art.draw(seen || calm.matches ? art.end + 200 : 0);
}
function run(now: number) {
  began ||= now;
  const k = clamp((now - began) / 1900);
  art!.draw((1 - (1 - k) ** 3) * (art!.end + 200));
  if (k < 1) requestAnimationFrame(run);
}
// The drawing is made shortly before it comes on screen, so it doesn't hold up the first one.
new IntersectionObserver((list, me) => {
  if (!list.some((entry) => entry.isIntersecting)) return;
  me.disconnect();
  new ResizeObserver(build).observe(canvas);
}, { rootMargin: '60% 0px' }).observe(canvas);
once(canvas, () => {
  if (!art) build();
  seen = true;
  if (art && !calm.matches) requestAnimationFrame(run);
}, 0.45);
addEventListener('tone', () => art?.draw(art.front));
