import type { Order } from './shapes.worker';
import vertex from './grain.vert?raw';

/**
 * Draws every grain figure on the page.
 *
 * Each figure is an ordinary box in the page, so the browser scrolls it together with the words. Nothing here reads the
 * scroll position. A figure gathers once, by the clock, when it comes near the window. A menu jump therefore never plays
 * the figures it passes, and a scroll can stop or turn at any moment without leaving a half-made picture behind.
 */
const fragment = `precision mediump float; uniform vec3 uInk; varying float vAlpha;
void main(){ vec2 c=gl_PointCoord-.5; if(dot(c,c)>.25) discard; gl_FragColor=vec4(uInk*vAlpha,vAlpha); }`;

const root = document.documentElement;
const focal = 1 / Math.tan((16 * Math.PI) / 180); // A 32 degree lens, 9 units away.
const tall = 18 / focal; // World units from the bottom of the window to the top.
const count = matchMedia('(pointer: coarse)').matches || innerWidth < 800 ? 90_000 : 210_000;
const damp = (from: number, to: number, speed: number, dt: number) => to + (from - to) * Math.exp(-speed * dt);
const kinds: Record<string, number> = { body: 0, sea: 1, loose: 3 };

const canvas = document.createElement('canvas');
const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'high-performance' });

// Shapes live here once and are shared by all figures.
const shapes = new Map<string, Float32Array>();
const buffers = new Map<string, WebGLBuffer>();
const waiting = new Map<string, Promise<void>>();
const finish = new Map<string, () => void>();
let worker: Worker | undefined;
let program: WebGLProgram;
const spots = new Map<string, WebGLUniformLocation | null>();

function store(key: string, data: Float32Array) {
  shapes.set(key, data);
  if (!gl || gl.isContextLost()) return;
  const buffer = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  buffers.set(key, buffer);
}
function ask(order: Omit<Order, 'count'>) {
  const known = waiting.get(order.key);
  if (known) return known;
  worker ??= (() => {
    const made = new Worker(new URL('./shapes.worker.ts', import.meta.url), { type: 'module' });
    made.addEventListener('message', ({ data }) => { store(data.key, data.shape); finish.get(data.key)?.(); });
    return made;
  })();
  const promise = new Promise<void>((done) => finish.set(order.key, done));
  waiting.set(order.key, promise);
  worker.postMessage({ ...order, count }, order.image ? [order.image] : []);
  return promise;
}
function build() {
  if (!gl) return;
  program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, 'aSeed'); // Slot 0 must always hold data, or some drivers slow down.
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'Shader failed');
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  spots.clear();
  buffers.clear();
  for (const [key, data] of shapes) store(key, data);
}
const spot = (name: string) => {
  if (!spots.has(name)) spots.set(name, gl!.getUniformLocation(program, name));
  return spots.get(name)!;
};
function bind(attribute: string, key: string) {
  const at = gl!.getAttribLocation(program, attribute);
  const buffer = buffers.get(key) ?? buffers.get('seed')!;
  if (at < 0) return;
  gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer);
  gl!.enableVertexAttribArray(at);
  gl!.vertexAttribPointer(at, (shapes.get(buffers.has(key) ? key : 'seed')!.length / count), gl!.FLOAT, false, 0, 0);
}

let night = root.classList.contains('night');
let ink = [0, 0, 0];
const readInk = () => {
  const hex = getComputedStyle(root).getPropertyValue('--ink').trim();
  ink = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
};

let pointer: [number, number] | undefined;
let push = [0, 0];

class Figure {
  view: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  sharps: HTMLElement[];
  /** The crossing on show: from one form to another, and how far it has come. */
  from = 'loose';
  to: string;
  mix = 0;
  goal: string;
  seen = false;
  tilt = [0, 0];
  near = [9, 9];
  time = 20 + Math.random() * 40;

  constructor(readonly box: HTMLElement) {
    this.view = box.querySelector('canvas')!;
    this.ctx = this.view.getContext('2d')!;
    this.sharps = [...box.querySelectorAll<HTMLElement>('[data-sharp]')];
    this.goal = this.to = box.dataset.grain!;
  }
  key(form: string) { return night && this.sharp(form)?.dataset.bright !== undefined ? `${form}-night` : form; }
  sharp(form: string) { return this.sharps.find((s) => s.dataset.sharp === form); }
  ready(form: string) { return shapes.has('seed') && shapes.has('sphere') && (form in kinds || shapes.has(this.key(form))); }

  async load(form: string) {
    ask({ key: 'seed', form: 'seed' });
    const sphere = ask({ key: 'sphere', form: 'sphere' });
    if (form in kinds) return sphere;
    const sharp = this.sharp(form);
    if (!sharp) return ask({ key: form, form });
    const key = this.key(form);
    if (waiting.has(key)) return waiting.get(key);
    const image = sharp.querySelector<HTMLImageElement>(night ? 'img.dark' : 'img.day') ?? sharp.querySelector('img')!;
    image.loading = 'eager';
    await image.decode();
    const bright = key !== form;
    return ask({ key, form, image: await createImageBitmap(image), tall: Number(sharp.dataset.tall ?? 4), bright, round: Number(sharp.dataset.round ?? 0) });
  }
  resize() {
    const dpr = Math.min(devicePixelRatio, 2);
    const { clientWidth: w, clientHeight: h } = this.view;
    const [W, H] = [Math.round(w * dpr), Math.round(h * dpr)];
    if (W && H && (this.view.width !== W || this.view.height !== H)) { this.view.width = W; this.view.height = H; }
  }
  /** Time moves the crossing. A new goal in the middle turns it round or hurries it on, so nothing ever jumps. */
  step(dt: number) {
    const goal = this.ready(this.goal) ? this.goal : this.mix === 1 ? this.to : this.from === 'loose' ? this.to : this.from;
    if (!this.ready(this.to)) return;
    const pace = dt / (this.from === 'loose' ? 1.1 : 0.95);
    if (goal === this.to) this.mix = Math.min(1, this.mix + pace);
    else if (goal === this.from) this.mix = Math.max(0, this.mix - pace);
    else if (this.mix > 0.5 || this.from === 'loose') this.mix = Math.min(1, this.mix + pace * 3);
    else this.mix = Math.max(0, this.mix - pace * 3);
    if (goal === this.to) return;
    if (this.mix === 1) { this.from = this.to; this.to = goal; this.mix = 0; }
    else if (this.mix === 0 && goal !== this.from) this.to = goal;
  }
  present(shown: string) {
    // The grains leave when the picture is there, so its edge stays clean.
    this.box.classList.toggle('settled', !!this.sharp(shown));
    for (const sharp of this.sharps) {
      const on = sharp.dataset.sharp === shown;
      if (sharp.classList.contains('on') === on) continue;
      sharp.classList.toggle('on', on);
      const film = sharp.querySelector('video');
      if (!film) continue;
      if (on && this.seen) {
        const src = (night ? film.dataset.dark : film.dataset.day)!;
        if (film.getAttribute('src') !== src) film.src = src;
        film.play().catch(() => {});
      } else film.pause();
    }
  }
  draw(dt: number) {
    this.step(dt);
    this.time += dt;
    const shown = this.mix === 1 ? this.to : this.mix === 0 ? this.from : '';
    this.present(shown);
    if (!gl || gl.isContextLost() || !this.ready(this.to)) return;
    const [w, h] = [this.view.width, this.view.height];
    if (!w || !h) return;
    if (canvas.width < w) canvas.width = w;
    if (canvas.height < h) canvas.height = h;

    const rect = this.view.getBoundingClientRect();
    if (pointer) {
      const at = [((pointer[0] - rect.left) / rect.width) * 2 - 1, 1 - ((pointer[1] - rect.top) / rect.height) * 2];
      this.near = this.near.map((v, k) => (v === 9 ? at[k] : damp(v, at[k], 14, dt)));
      this.tilt = this.tilt.map((v, k) => damp(v, Math.max(-1, Math.min(1, at[k])), 2.5, dt));
    }
    const flat = (form: string) => Number(form === 'sea' || !!this.sharp(form));
    const turning = 1 - (flat(this.from) * (1 - this.mix) + flat(this.to) * this.mix);
    const [ax, ay] = [-this.tilt[1] * 0.1 * turning, this.tilt[0] * 0.16 * turning];
    const [sx, cx, sy, cy] = [Math.sin(ax), Math.cos(ax), Math.sin(ay), Math.cos(ay)];
    const span = Number(getComputedStyle(this.box).getPropertyValue('--span')) || 5;

    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.blendFunc(gl.ONE, night ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
    bind('aSeed', 'seed');
    bind('position', 'sphere');
    bind('aFrom', this.key(this.from));
    bind('aTo', this.key(this.to));
    const dpr = Math.min(devicePixelRatio, 2);
    const one = { uFrom: kinds[this.from] ?? 2, uTo: kinds[this.to] ?? 2, uMix: this.mix, uTime: this.time, uAspect: w / h, uFocal: focal,
      uNight: Number(night), uScale: tall / span, uSize: dpr * Math.max(1, Math.min(1.75, rect.height / 640)) };
    for (const [name, value] of Object.entries(one)) gl.uniform1f(spot(name), value);
    gl.uniform2fv(spot('uPointer'), this.near);
    gl.uniform2fv(spot('uPush'), push);
    gl.uniform3f(spot('uShift'), 0, 0, 0);
    gl.uniform3fv(spot('uInk'), ink);
    gl.uniformMatrix3fv(spot('uTurn'), false, [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]);
    gl.drawArrays(gl.POINTS, 0, count);
    this.ctx.clearRect(0, 0, w, h);
    this.ctx.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h);
  }
}

const figures = new Map<Element, Figure>();
let frame = 0;
let last = 0;
function tick(now: number) {
  const dt = Math.min(0.2, (now - last) / 1000);
  last = now;
  push = push.map((v) => damp(v, 0, 3.4, dt));
  let busy = false;
  for (const figure of figures.values()) if (figure.seen) { figure.draw(dt); busy = true; }
  frame = busy ? requestAnimationFrame(tick) : 0;
}
const wake = () => { if (!frame && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(tick); } };

export function start() {
  readInk();
  if (gl) {
    build();
    canvas.addEventListener('webglcontextlost', (event) => event.preventDefault());
    canvas.addEventListener('webglcontextrestored', build);
  }
  for (const box of document.querySelectorAll<HTMLElement>('[data-grain]')) figures.set(box, new Figure(box));
  if (!gl) root.classList.add('still');

  // Shapes are prepared early. Drawing stops as soon as a figure leaves the window.
  const early = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) if (isIntersecting) {
      const figure = figures.get(target)!;
      figure.load(figure.goal).catch((error) => { console.warn('Figure is off:', error); figure.sharp(figure.goal)?.classList.add('on'); });
      early.unobserve(target);
    }
  }, { rootMargin: '150% 0px' });
  const shown = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const figure = figures.get(target)!;
      figure.seen = isIntersecting;
      if (isIntersecting) {
        if (!gl) figure.present(figure.goal);
        else { figure.resize(); wake(); }
      } else figure.present('');
    }
  }, { rootMargin: '25% 0px' });
  const sizes = new ResizeObserver((entries) => { for (const { target } of entries) figures.get(target)?.resize(); });
  for (const box of figures.keys()) { if (gl) { early.observe(box); sizes.observe(box); } shown.observe(box); }

  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const next: [number, number] = [event.clientX, event.clientY];
    if (pointer) {
      push = [push[0] + ((next[0] - pointer[0]) / innerWidth) * 2, push[1] - ((next[1] - pointer[1]) / innerHeight) * 2];
      const length = Math.hypot(...push);
      if (length > 0.34) push = push.map((v) => (v / length) * 0.34);
    }
    pointer = next;
  }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else wake(); });
}

/** Asks a figure to become another of its forms. */
export function show(box: Element, form: string) {
  const figure = figures.get(box);
  if (!figure) return;
  figure.goal = form;
  if (!gl) return figure.present(form);
  figure.load(form).catch(() => { figure.goal = figure.to; });
}
export function setNight(to: boolean) {
  night = to;
  readInk();
  for (const figure of figures.values()) {
    figure.present('');
    if (!gl) { if (figure.seen) figure.present(figure.goal); continue; }
    // A theme switch can interrupt a crossing or a queued third product.
    for (const form of new Set([figure.from, figure.to, figure.goal])) figure.load(form).catch(() => {});
  }
  wake();
}
