import './style.css';
import { drift, phone, priceX, priceY, sphere, verdicts } from './forms';
import { cloud } from './gl';
import { clamp, damp, loop, reducedMotion, smooth } from './motion';
import { low, prices } from './prices';
import screen from './assets/home.avif';

const root = document.documentElement;
const sections = [...document.querySelectorAll<HTMLElement>('main section')];
const links = [...document.querySelectorAll<HTMLAnchorElement>('nav a')];
const lowLabel = document.querySelector<HTMLElement>('#low')!;
const tone = document.querySelector<HTMLButtonElement>('#tone')!;
lowLabel.textContent = `Three-day low, ${low.toFixed(2)} TRX`;

/** 0 to 4. Holds on each section, then crosses to the next as it scrolls in. */
function readStage() {
  let stage = 0;
  for (let i = 1; i < sections.length; i++) {
    const { top, height } = sections[i].getBoundingClientRect();
    stage += smooth(innerHeight * 0.95, Math.min(0, innerHeight - height) * 0.35, top);
  }
  return stage;
}
/** How far a section has scrolled up, in pixels, once the page under it slides in. Its form leaves with it. */
function readExit(i: number) {
  if (!sections[i]?.nextElementSibling?.matches('.panel')) return 0;
  return Math.max(0, innerHeight - sections[i].getBoundingClientRect().bottom);
}
function markSection(stage: number) {
  const current = sections[Math.round(stage)].id;
  root.classList.toggle('at-intro', stage < 0.7);
  for (const link of links) {
    if (link.hash === `#${current}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
markSection(0);

const focal = 1 / Math.tan((16 * Math.PI) / 180); // A 32 degree lens.
const portrait = () => innerWidth < innerHeight;

// Where each form sits, as [x, y, scale] in landscape and portrait.
const landscape = [[1.25, 0.35, 1.06], [1.9, 0, 1], [1.72, 0.42, 0.78], [1.85, 0.1, 0.86], [0, 0.85, 1]];
const upright = [[0.1, 0.85, 0.72], [0, 0.93, 0.51], [0, 1.15, 0.4], [0, 1.2, 0.4], [0, 1.1, 1]];

function start() {
  const canvas = document.querySelector<HTMLCanvasElement>('#grain')!;
  const count = matchMedia('(pointer: coarse)').matches || innerWidth < 800 ? 90_000 : 210_000;
  const grains = cloud(canvas, count);
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
  grains.add('position', sphere(count));
  grains.add('aSeed', seeds);

  let aspect = 1;
  let size = 1;
  const resize = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    aspect = innerWidth / innerHeight;
    size = dpr * (portrait() ? 1.05 : clamp(innerHeight / 800, 1, 1.5) * 1.18);
  };

  let ink = [0, 0, 0];
  let night = false;
  const setInk = () => {
    const hex = getComputedStyle(root).getPropertyValue('--ink').trim();
    ink = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  };
  tone.addEventListener('click', () => {
    night = root.classList.toggle('night');
    tone.textContent = night ? 'Day' : 'Night';
    setInk();
  });

  // Pointer position, its lagging copy, and the push it leaves behind.
  let pointer: [number, number] | undefined;
  let near = [9, 9];
  let push = [0, 0];
  const tilt = [0, 0];
  addEventListener('pointermove', (event) => {
    const next: [number, number] = [(event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2];
    if (pointer && !reducedMotion.matches) {
      push = [push[0] + next[0] - pointer[0], push[1] + next[1] - pointer[1]];
      const length = Math.hypot(...push);
      if (length > 0.34) push = push.map((v) => (v / length) * 0.34);
    }
    if (!pointer) near = next;
    pointer = next;
  }, { passive: true });

  const lowIndex = prices.lastIndexOf(low);
  let time = 20;
  let stage = readStage();
  let ready = false;

  const frame = (dt: number) => {
    const still = reducedMotion.matches;
    const target = readStage();
    stage = still ? Math.round(target) : damp(stage, target, 14, dt);
    markSection(stage);
    // The first form needs nothing but the sphere. The others wait for their shapes.
    if (!ready && target > 0) return;
    if (!still) time += dt;
    if (pointer) near = near.map((v, k) => damp(v, pointer![k], 14, dt));
    push = push.map((v) => damp(v, 0, 3.4, dt));

    const places = portrait() ? upright : landscape;
    const i = Math.min(3, Math.floor(stage));
    const f = smooth(0, 1, stage - i);
    const [x, y, s] = places[i].map((v, k) => v + (places[i + 1][k] - v) * f);
    const spread = portrait() ? 1 : clamp(aspect / 1.6, 0.72, 1.25);
    // Clears the closing text on a phone held sideways and on a very short one.
    const lift = innerHeight <= (portrait() ? 600 : 480) ? smooth(3.4, 4, stage) * 1.35 : 0;
    const exit = ((readExit(i) * (1 - f) + readExit(i + 1) * f) / innerHeight) * 2 * (9 / focal);
    root.classList.toggle('paging', exit > 0.01);
    const shift = [x * spread, y + lift + exit, 0];
    const scale = s * (portrait() ? clamp(aspect / 0.46, 0.9, 1.5) : clamp(spread, 0.72, 1.05));

    if (!still && pointer) for (const k of [0, 1]) tilt[k] = damp(tilt[k], pointer[k], 2.5, dt);
    const calm = 1 - smooth(3.2, 4, stage);
    const ax = -tilt[1] * 0.1 * calm;
    const ay = tilt[0] * 0.16 * calm - 0.12 * smooth(0.4, 1, stage) * (1 - smooth(1, 1.6, stage));
    const [sx, cx, sy, cy] = [Math.sin(ax), Math.cos(ax), Math.sin(ay), Math.cos(ay)];
    const turn = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]; // Column by column.

    grains.draw({
      uTime: time, uStage: stage, uSize: size, uAspect: aspect, uFocal: focal, uPointer: near, uPush: push,
      uShift: shift, uScale: scale, uTurn: turn, uInk: ink, uNight: Number(night),
    }, night);

    const shown = 1 - smooth(0.06, 0.3, Math.abs(stage - 2));
    lowLabel.style.opacity = String(shown);
    if (shown > 0) {
      const [px, py] = [priceX(lowIndex) * scale, priceY(low) * scale];
      const depth = 9 - (turn[2] * px + turn[5] * py);
      const nx = ((turn[0] * px + shift[0]) * focal) / aspect / depth;
      const ny = ((turn[1] * px + turn[4] * py + shift[1]) * focal) / depth;
      const half = lowLabel.offsetWidth / 2 + 12;
      const left = clamp(((nx + 1) / 2) * innerWidth, half, innerWidth - half);
      lowLabel.style.transform = `translate(${left}px, ${((1 - ny) / 2) * innerHeight + 10}px) translateX(-50%)`;
    }
  };

  setInk();
  resize();
  addEventListener('resize', () => { resize(); frame(0); });
  frame(0);
  loop((_, dt) => frame(dt));

  // Prepare the later forms one at a time, so the first one keeps moving.
  const pause = () => new Promise((done) => setTimeout(done));
  (async () => {
    grains.add('aPhone', await phone(count, screen));
    await pause();
    grains.add('aDrift', drift(count));
    await pause();
    grains.add('aVerdict', verdicts(count, portrait() ? 5 : 4));
    ready = true;
  })().catch((error) => console.warn('Later forms are off:', error));
}

// The words stand on their own if WebGL fails.
try { start(); } catch (error) { console.warn('Grain is off:', error); }
