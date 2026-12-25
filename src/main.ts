import './style.css';
import * as make from './forms';
import { cloud } from './gl';
import { clamp, damp, loop, smooth } from './motion';
import day from './assets/sendy-day.mp4';
import dark from './assets/sendy-night.mp4';

const root = document.documentElement;
const sections = [...document.querySelectorAll<HTMLElement>('main section')];
const closing = document.querySelector<HTMLElement>('#contact h2')!;
const links = [...document.querySelectorAll<HTMLAnchorElement>('nav a')];
const tone = document.querySelector<HTMLButtonElement>('#tone')!;
const colour = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!;

const focal = 1 / Math.tan((16 * Math.PI) / 180); // A 32 degree lens.
const tall = (2 * 9) / focal; // World units from the top of the window to the bottom.
const portrait = () => innerWidth < innerHeight;

type Name = 'body' | 'phone' | 'tronergy' | 'hundred' | 'gate' | 'sea' | 'inside' | 'verdicts';
/** Where each form sits, as [x, y, scale], on a wide and on a tall window. The first six belong to the sections in order. */
const places: Record<Name, [number[], number[]]> = {
  body: [[1.62, 0.12, 0.98], [0.12, 1.5, 0.41]],
  phone: [[1.9, 0, 1], [0, 1.16, 0.46]],
  tronergy: [[1.6, 0.42, 1], [0, 1.22, 0.452]],
  hundred: [[1.8, 0.2, 1], [0, 1.24, 0.5]],
  gate: [[1.4, 0.35, 0.95], [0, 1.2, 0.42]],
  sea: [[0, 2.15, 1], [0, 3, 1]],
  inside: [[1.75, 0.3, 1], [0, 1.3, 0.5]],
  verdicts: [[1.8, 0.2, 0.92], [0, 1.3, 0.48]],
};
const names = Object.keys(places) as Name[];
/** Forms that must not turn, because a sharp picture lies on top of them or they fill the window. */
const flat = new Set<Name>(['phone', 'tronergy', 'sea']);

/** The sharp pictures that the grains turn into. Heights are in world units. */
const reals = [...document.querySelectorAll<HTMLElement>('.real')].map((box) => ({
  box, name: box.dataset.form as Name, high: box.dataset.form === 'phone' ? 4.35 : 2.7,
}));
const film = document.querySelector('video')!;

/** 0 to 5. Holds on each section, then crosses to the next as it scrolls in. */
function readStage() {
  let stage = 0;
  for (let i = 1; i < sections.length; i++) {
    const { top, height } = sections[i].getBoundingClientRect();
    // A form that waits behind a plain page starts earlier, so the page never uncovers an empty window.
    const covered = sections[i].previousElementSibling?.matches('.panel');
    stage += covered ? smooth(innerHeight * 1.15, innerHeight * 0.3, top)
      : smooth(innerHeight * 0.98, Math.min(innerHeight * 0.12, innerHeight - height), top);
  }
  return stage;
}
/** How far a section has scrolled up, in pixels, once the page under it slides in. Its form leaves with it. */
function readExit(i: number) {
  // The sea makes room for the closing words when they need more than one window.
  if (i === sections.length - 1) return clamp(innerHeight * 0.52 - closing.getBoundingClientRect().top, 0, innerHeight);
  if (!sections[i]?.nextElementSibling?.matches('.panel')) return 0;
  return clamp(innerHeight - sections[i].getBoundingClientRect().bottom, 0, innerHeight * 1.05);
}
function markSection(stage: number) {
  const at = Math.round(stage);
  const current = at === 0 ? '' : at < 4 ? '#sendy' : `#${sections[at].id}`;
  root.classList.toggle('at-intro', stage < 0.7);
  for (const link of links) {
    if (link.hash === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
markSection(0);

let ink = [0, 0, 0];
let night = false;
let onTone = () => {};
function setTone(to: boolean) {
  night = to;
  root.classList.toggle('night', night);
  tone.textContent = night ? 'Day' : 'Night';
  const style = getComputedStyle(root);
  colour.content = style.getPropertyValue('--paper').trim();
  const hex = style.getPropertyValue('--ink').trim();
  ink = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  film.pause();
  film.removeAttribute('src');
  onTone();
}
setTone(root.classList.contains('night'));
tone.addEventListener('click', () => {
  setTone(!night);
  try { localStorage.tone = night ? 'night' : 'day'; } catch { /* Private windows may refuse. */ }
});

// The form has no server. It hands the message to Telegram, where the visitor presses send.
document.querySelector<HTMLFormElement>('#write')!.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget as HTMLFormElement);
  const name = String(data.get('name')).trim();
  const text = `${name ? `Hi, I’m ${name}. ` : 'Hi. '}${String(data.get('text')).trim()}`;
  open(`https://t.me/vladprytula_work?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
});

/** The product a visitor points at in the opening list. */
let wanted: Name = 'body';
for (const link of document.querySelectorAll<HTMLAnchorElement>('.index a')) {
  const show = () => { wanted = link.dataset.form as Name; };
  const hide = () => { wanted = 'body'; };
  link.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') show(); });
  link.addEventListener('pointerleave', hide);
  link.addEventListener('focus', () => { if (link.matches(':focus-visible')) show(); });
  link.addEventListener('blur', hide);
}

function start() {
  const canvas = document.querySelector<HTMLCanvasElement>('#grain')!;
  const count = matchMedia('(pointer: coarse)').matches || innerWidth < 800 ? 90_000 : 210_000;
  // The pictures and the words work without the grains.
  let grains: ReturnType<typeof cloud> | undefined;
  try {
    grains = cloud(canvas, count);
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
    grains.add('position', make.sphere(count));
    grains.add('aSeed', seeds);
  } catch (error) { console.warn('Grain is off:', error); }

  /** A picture has a second shape for the night, when the bright parts attract the grains. */
  const shape = (name: Name) => (night && grains?.has(`${name}-night`) ? `${name}-night` : name);
  const ready = (name: Name) => name === 'body' || name === 'sea' || !grains || grains.has(shape(name));

  let aspect = 1;
  let size = 1;
  const resize = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    aspect = innerWidth / innerHeight;
    size = dpr * (portrait() ? 1.05 : clamp(innerHeight / 800, 1, 1.5) * 1.18);
    for (const { box, name, high } of reals) box.style.height = `${(high * place(name)[2] * innerHeight) / tall}px`;
  };
  /** Fits a form to the window. */
  const place = (name: Name) => {
    const [x, y, s] = places[name][portrait() ? 1 : 0];
    const spread = portrait() ? 1 : clamp(aspect / 1.6, 0.72, 1.25);
    return [x * spread, y, s * (portrait() ? clamp(aspect / 0.46, 0.9, name === 'tronergy' ? 1.5 : innerWidth < 500 ? 1 : 1.3) : clamp(spread, 0.72, 1.05))];
  };

  // Pointer position, its lagging copy, and the push it leaves behind.
  let pointer: [number, number] | undefined;
  let near = [9, 9];
  let push = [0, 0];
  const tilt = [0, 0];
  addEventListener('pointermove', (event) => {
    const next: [number, number] = [(event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2];
    if (pointer) {
      push = [push[0] + next[0] - pointer[0], push[1] + next[1] - pointer[1]];
      const length = Math.hypot(...push);
      if (length > 0.34) push = push.map((v) => (v / length) * 0.34);
    }
    if (!pointer) near = next;
    pointer = next;
  }, { passive: true });

  let time = 20;
  let stage = readStage();
  // What the opening list shows: a crossing from one form to another.
  let from: Name = 'body';
  let to: Name = 'body';
  let across = 1;

  const peek = (dt: number) => {
    const goal = stage < 0.02 && ready(wanted) ? wanted : 'body';
    const step = dt / 0.95;
    if (goal === to) across = Math.min(1, across + step);
    else if (goal === from) across = Math.max(0, across - step);
    // A third form: finish the shorter way first, quickly, then set off.
    else if (across > 0.5) across = Math.min(1, across + step * 3);
    else across = Math.max(0, across - step * 3);
    if (across === 1 && goal !== to) { from = to; to = goal; across = 0; }
    else if (across === 0 && goal !== from && goal !== to) { to = goal; }
  };

  const frame = (dt: number) => {
    stage = damp(stage, readStage(), 14, dt);
    if (stage < 0.0005) stage = 0;
    markSection(stage);
    time += dt;
    if (pointer) near = near.map((v, k) => damp(v, pointer![k], 14, dt));
    push = push.map((v) => damp(v, 0, 3.4, dt));

    peek(dt);
    const resting = to === 'body' && across === 1;
    const i = Math.min(sections.length - 2, Math.floor(stage));
    let [a, b, mix] = [names[i], names[i + 1], stage - i];
    if (!resting) [a, b, mix] = [from, to, across];
    // Until a shape has loaded, stay with the last one.
    if (!ready(b)) [b, mix] = [a, 0];
    if (!ready(a)) a = b;

    const f = smooth(0, 1, mix);
    const [pa, pb] = [place(a), place(b)];
    const [x, y, scale] = pa.map((v, k) => v + (pb[k] - v) * f);
    // The old form keeps leaving with its page while its grains come down one by one to make the new one.
    const lift = resting ? [readExit(i), readExit(i + 1)].map((v) => (v / innerHeight) * tall) : [0, 0];
    root.classList.toggle('paging', Math.max(...lift) > 0.01);
    const shift = [x, y, 0];

    if (pointer) for (const k of [0, 1]) tilt[k] = damp(tilt[k], pointer[k], 2.5, dt);
    const turning = 1 - (Number(flat.has(a)) * (1 - f) + Number(flat.has(b)) * f);
    const ax = -tilt[1] * 0.1 * turning;
    const ay = tilt[0] * 0.16 * turning;
    const [sx, cx, sy, cy] = [Math.sin(ax), Math.cos(ax), Math.sin(ay), Math.cos(ay)];
    const turn = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]; // Column by column.
    const kind = (name: Name) => (name === 'body' ? 0 : name === 'sea' ? 1 : 2);

    grains?.draw(shape(a), shape(b), {
      uTime: time, uFrom: kind(a), uTo: kind(b), uMix: mix, uSize: size, uAspect: aspect, uFocal: focal, uPointer: near,
      uPush: push, uLift: lift, uShift: shift, uScale: scale, uTurn: turn, uInk: ink, uNight: Number(night),
    }, night);

    for (const { box, name } of reals) {
      const close = Math.max(a === name ? 1 - mix : 0, b === name ? mix : 0);
      const seen = smooth(0.94, 0.998, close);
      const on = seen > 0;
      box.style.visibility = on ? 'visible' : 'hidden';
      if (name === 'phone') play(seen > 0.6);
      if (!on) continue;
      box.style.opacity = String(seen);
      const [left, top] = [innerWidth / 2 + (shift[0] * innerHeight) / tall, innerHeight / 2 - ((shift[1] + lift[Number(b === name)]) * innerHeight) / tall];
      box.style.transform = `translate(${left}px, ${top}px) translate(-50%, -50%) scale(${scale / place(name)[2]})`;
    }
  };

  const play = (on: boolean) => {
    if (!on) { if (!film.paused) film.pause(); return; }
    if (!film.getAttribute('src')) film.src = night ? dark : day;
    else if (film.paused && film.readyState > 1) film.play().catch(() => {});
    if (film.readyState < 2 && film.networkState !== film.NETWORK_LOADING) film.load();
  };

  resize();
  addEventListener('resize', () => { resize(); frame(0); });
  frame(0);
  loop((_, dt) => frame(dt));

  // Prepare the later forms one at a time, so the first one keeps moving.
  const pause = () => new Promise((done) => setTimeout(done));
  const picture = async (name: Name, high: number, bright: boolean) => {
    const key = bright ? `${name}-night` : name;
    if (!grains || grains.has(key)) return;
    const box = reals.find((real) => real.name === name)!.box;
    const image = box.querySelector<HTMLImageElement>(bright ? 'img.dark' : 'img.day') ?? box.querySelector('img')!;
    image.loading = 'eager';
    await image.decode();
    await pause();
    grains.add(key, make.picture(count, image, high, bright, name === 'phone' ? 0.168 : 0));
  };
  const pictures = async () => { for (const { name, high } of reals) await picture(name, high, night); };
  onTone = () => { pictures().catch(() => {}); };
  (async () => {
    await pause();
    await pictures();
    for (const name of ['hundred', 'gate', 'inside', 'verdicts'] as const) {
      await pause();
      grains?.add(name, make[name](count));
    }
  })().catch((error) => console.warn('Later forms are off:', error));
}
start();
