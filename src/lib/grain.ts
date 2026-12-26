import vertex from './grain.vert?raw';
import { idle, measure, onStill, pause, still } from './pace';
import type { Answer, Look, Order } from './shapes.worker';
import workerUrl from './shapes.worker.ts?worker&url';

/**
 * Draws every grain figure on the page.
 *
 * Each figure is an ordinary box in the page, so the browser scrolls it together with the words. Nothing here reads the
 * scroll position. A figure gathers once, by the clock, when it comes near the window. A menu jump therefore never plays
 * the figures it passes, and a scroll can stop or turn at any moment without leaving a half-made picture behind.
 *
 * Drawing ends when a figure has gathered and come to rest. A slow computer, one without a graphics chip, or a visitor
 * who asked for less motion gets the finished pictures at once.
 */
const fragment = `precision mediump float; uniform vec3 uInk; varying float vAlpha;
void main(){ vec2 c=gl_PointCoord-.5; if(dot(c,c)>.25) discard; gl_FragColor=vec4(uInk*vAlpha,vAlpha); }`;

const root = document.documentElement;
const focal = 1 / Math.tan((16 * Math.PI) / 180); // A 32 degree lens, 9 units away.
const tall = 18 / focal; // World units from the bottom of the window to the top.
const small = matchMedia('(pointer: coarse)').matches || innerWidth < 800 || (navigator.hardwareConcurrency || 4) <= 4;
/** How many grains a figure has. The flat picture for computers without WebGL needs fewer. */
let count = small ? 90_000 : 210_000;
const damp = (from: number, to: number, speed: number, dt: number) => to + (from - to) * Math.exp(-speed * dt);
const kinds: Record<string, number> = { body: 0, sea: 1, loose: 3 };

const canvas = document.createElement('canvas');
let gl: WebGLRenderingContext | null = null;

// Shapes live here once and are shared by all figures.
const shapes = new Map<string, Float32Array>();
const buffers = new Map<string, WebGLBuffer>();
const waiting = new Map<string, Promise<void>>();
const finish = new Map<string, () => void>();
let worker: Worker | undefined;
/** The page accepts a script address only from this rule, and the rule knows one address. */
const own = (() => {
  const { trustedTypes } = window as unknown as { trustedTypes?: { createPolicy: (name: string, rules: { createScriptURL: (url: string) => string }) => { createScriptURL: (url: string) => string } } };
  const check = (url: string) => { if (url !== workerUrl) throw new TypeError('Unknown script'); return url; };
  return trustedTypes?.createPolicy('own', { createScriptURL: check }) ?? { createScriptURL: check };
})();
let program: WebGLProgram;
/** The program is ready. After a lost context it is made again, and nothing is drawn until then. */
let built = false;
const spots = new Map<string, WebGLUniformLocation | null>();

function store(key: string, data: Float32Array) {
  shapes.set(key, data);
  if (!gl || gl.isContextLost()) return;
  const buffer = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  buffers.set(key, buffer);
}
function hire() {
  if (worker) return worker;
  worker = new Worker(own.createScriptURL(workerUrl), { type: 'module' });
  worker.addEventListener('message', ({ data }: MessageEvent<Answer>) => {
    if ('able' in data) return;
    store(data.key, data.shape);
    finish.get(data.key)?.();
  });
  return worker;
}
/** False when this computer has no fast graphics chip. The worker looks, because the first look can hold up a page for a long time. */
const able = () => new Promise<boolean | undefined>((done) => {
  const made = hire();
  made.addEventListener('message', ({ data }: MessageEvent<Answer>) => { if ('able' in data) done(data.able); });
  made.addEventListener('error', () => done(undefined), { once: true });
  made.postMessage({ look: true } satisfies Look);
});
function ask(order: Omit<Order, 'count'>) {
  const known = waiting.get(order.key);
  if (known) return known;
  hire();
  const promise = new Promise<void>((done) => finish.set(order.key, done));
  waiting.set(order.key, promise);
  worker!.postMessage({ ...order, count }, order.image ? [order.image] : []);
  return promise;
}
async function build() {
  if (!gl) return;
  built = false;
  program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, 'aSeed'); // Slot 0 must always hold data, or some drivers slow down.
  gl.linkProgram(program);
  await pause(); // The graphics chip works on the program meanwhile.
  if (gl.isContextLost()) return;
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'Shader failed');
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  spots.clear();
  buffers.clear();
  for (const [key, data] of shapes) { store(key, data); await pause(); }
  built = true;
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
  ink = (getComputedStyle(root).color.match(/[\d.]+/g) ?? [18, 22, 26]).slice(0, 3).map((part) => Number(part) / 255);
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
  /** Seconds until the grains come to rest. */
  life = 0;
  /** What the flat picture shows. */
  done = '';

  readonly span: number;

  constructor(readonly box: HTMLElement) {
    this.span = Number(box.dataset.span) || 5;
    this.view = box.querySelector('canvas')!;
    this.ctx = this.view.getContext('2d')!;
    this.sharps = [...box.querySelectorAll<HTMLElement>('[data-sharp]')];
    this.goal = this.to = box.dataset.grain!;
  }
  key(form: string) { return night && this.sharp(form)?.dataset.bright !== undefined ? `${form}-night` : form; }
  sharp(form: string) { return this.sharps.find((s) => s.dataset.sharp === form); }
  ready(form: string) { return shapes.has('seed') && shapes.has('sphere') && (form in kinds || shapes.has(this.key(form))); }

  /** The picture of a form. A product nobody has asked for yet is not in the page's layout, so the browser doesn't fetch it. */
  async picture(form: string) {
    const sharp = this.sharp(form)!;
    sharp.classList.remove('later');
    const image = sharp.querySelector<HTMLImageElement>(night ? 'img.dark' : 'img.day') ?? sharp.querySelector('img')!;
    image.loading = 'eager';
    await image.decode();
    return image;
  }
  async load(form: string) {
    const sharp = this.sharp(form);
    if (sharp && (!gl || still())) { await this.picture(form); return; }
    if (!gl) return ask({ key: form, form });
    ask({ key: 'seed', form: 'seed' });
    const sphere = ask({ key: 'sphere', form: 'sphere' });
    if (form in kinds) return sphere;
    if (!sharp) return ask({ key: form, form });
    const key = this.key(form);
    if (waiting.has(key)) return waiting.get(key);
    // The file the browser chose for this screen, in its own size.
    const file = new Image();
    file.src = (await this.picture(form)).currentSrc;
    await file.decode();
    const bright = key !== form;
    return ask({ key, form, image: await createImageBitmap(file), tall: Number(sharp.dataset.tall ?? 4), bright, round: Number(sharp.dataset.round ?? 0) });
  }
  /** The finished picture without any movement. */
  async rest() {
    const goal = this.goal;
    await this.load(goal);
    if (goal !== this.goal) return;
    this.from = this.to = goal;
    this.mix = 1;
    this.life = 0;
    if (this.sharp(goal)) this.present(goal);
    else if (gl) { this.resize(); this.draw(0); }
    else await this.flat(goal);
  }
  /** For computers without WebGL: the same grains, drawn once with ordinary squares. */
  async flat(form: string) {
    this.resize();
    const shape = shapes.get(form);
    const [w, h] = [this.view.width, this.view.height];
    const now = `${form} ${night} ${w} ${h}`;
    if (!shape || !w || this.done === now) return;
    this.done = now;
    const unit = h / this.span;
    const size = Math.min(devicePixelRatio, 2);
    this.ctx.clearRect(0, 0, w, h);
    this.ctx.fillStyle = `rgb(${ink.map((v) => Math.round(v * 255)).join()})`;
    for (let i = 0; i < shape.length; i += 4) {
      if (i % 16000 === 0) await pause();
      this.ctx.globalAlpha = night ? Math.min(1, shape[i + 3] * 2) : 0.82;
      this.ctx.fillRect(w / 2 + shape[i] * unit, h / 2 - shape[i + 1] * unit, size, size);
    }
  }
  resize() {
    const dpr = Math.min(devicePixelRatio, 2);
    const { clientWidth: w, clientHeight: h } = this.view;
    const [W, H] = [Math.round(w * dpr), Math.round(h * dpr)];
    if (!W || !H || (this.view.width === W && this.view.height === H)) return;
    this.view.width = W;
    this.view.height = H;
    this.life = Math.max(this.life, 0.1); // The new size is empty until one more frame is drawn.
  }
  /** True while there is something to move. */
  get busy() {
    if (!built || !this.seen || !this.ready(this.to)) return false;
    if (this.to !== this.goal || this.mix < 1) return true;
    return !this.sharp(this.to) && this.life > 0;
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
      if (on && this.seen && !still()) {
        const src = (night ? film.dataset.dark : film.dataset.day)!;
        if (film.getAttribute('src') !== src) film.src = src;
        film.play().catch(() => {});
      } else film.pause();
    }
  }
  draw(dt: number) {
    if (this.mix < 1 || this.to !== this.goal) this.life = 6;
    this.step(dt);
    this.time += dt * Math.min(1, this.life / 2); // Slower and slower, so the stop is never seen.
    this.life = Math.max(0, this.life - dt);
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

    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.blendFunc(gl.ONE, night ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
    bind('aSeed', 'seed');
    bind('position', 'sphere');
    bind('aFrom', this.key(this.from));
    bind('aTo', this.key(this.to));
    const dpr = Math.min(devicePixelRatio, 2);
    const one = { uFrom: kinds[this.from] ?? 2, uTo: kinds[this.to] ?? 2, uMix: this.mix, uTime: this.time, uAspect: w / h, uFocal: focal,
      uNight: Number(night), uScale: tall / this.span, uSize: dpr * Math.max(1, Math.min(1.75, rect.height / 640)) };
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
  const passed = now - last;
  last = now;
  const dt = Math.min(0.2, passed / 1000);
  push = push.map((v) => damp(v, 0, 3.4, dt));
  for (const figure of figures.values()) if (figure.busy) figure.draw(dt);
  frame = 0;
  measure(passed);
  if (!still() && [...figures.values()].some((figure) => figure.busy)) frame = requestAnimationFrame(tick);
}
const wake = () => { if (!frame && !document.hidden && !still()) { last = performance.now(); frame = requestAnimationFrame(tick); } };
const off = (figure: Figure) => (error: unknown) => { console.warn('Figure is off:', error); figure.sharp(figure.goal)?.classList.add('on'); };
/** Brings the shape and then either lets the grains gather or shows the finished picture. */
const prepare = (figure: Figure) => {
  if (!gl || still()) return figure.rest().catch(off(figure));
  return figure.load(figure.goal).then(wake).catch(off(figure));
};

export async function start() {
  const boxes = document.querySelectorAll<HTMLElement>('[data-grain]');
  if (!boxes.length) return;
  readInk();
  for (const box of boxes) figures.set(box, new Figure(box));
  await idle();
  // A computer that would count every grain without a graphics chip gets the finished pictures.
  if (await able() !== false) gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (gl) {
    await pause();
    await build();
    canvas.addEventListener('webglcontextlost', (event) => event.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => { void build().then(() => { for (const figure of figures.values()) figure.life = 1; wake(); }); });
  } else {
    count = 40_000;
  }
  onStill(() => {
    for (const figure of figures.values()) if (figure.seen) figure.rest().catch(off(figure));
  });
  await pause();

  // Shapes are prepared a little early. Drawing stops as soon as a figure leaves the window.
  const early = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) if (isIntersecting) {
      const figure = figures.get(target)!;
      if (gl && !still()) prepare(figure);
      early.unobserve(target);
    }
  }, { rootMargin: '80% 0px' });
  const shown = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const figure = figures.get(target)!;
      figure.seen = isIntersecting;
      if (!isIntersecting) { if (gl && !still()) figure.present(''); continue; }
      if (!gl || still()) { prepare(figure); continue; }
      figure.resize();
      figure.life = Math.max(figure.life, 3);
      if (figure.mix === 1 && figure.to === figure.goal && figure.sharp(figure.goal)) figure.present(figure.goal);
      wake();
    }
  }, { rootMargin: '25% 0px' });
  const sizes = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const figure = figures.get(target)!;
      if (gl && !still()) figure.resize(); else if (figure.seen && !figure.sharp(figure.goal)) figure.rest().catch(off(figure));
    }
    wake();
  });
  for (const box of figures.keys()) { early.observe(box); sizes.observe(box); shown.observe(box); }

  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || still()) return;
    const next: [number, number] = [event.clientX, event.clientY];
    if (pointer) {
      push = [push[0] + ((next[0] - pointer[0]) / innerWidth) * 2, push[1] - ((next[1] - pointer[1]) / innerHeight) * 2];
      const length = Math.hypot(...push);
      if (length > 0.34) push = push.map((v) => (v / length) * 0.34);
    }
    pointer = next;
    for (const figure of figures.values()) if (figure.seen && !figure.sharp(figure.goal) && figure.box.matches(':hover')) { figure.life = Math.max(figure.life, 3); wake(); }
  }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else wake(); });
}

/** Asks a figure to become another of its forms. */
export function show(box: Element, form: string) {
  const figure = figures.get(box);
  if (!figure) return;
  figure.goal = form;
  if (!gl || still()) return void figure.rest().catch(off(figure));
  figure.load(form).then(wake).catch(() => { figure.goal = figure.to; });
}
/** Brings the picture of a form that may be asked for next. */
export const bring = (box: Element, form: string) => { figures.get(box)?.load(form).catch(() => {}); };

export function setNight(to: boolean) {
  night = to;
  readInk();
  for (const figure of figures.values()) {
    figure.present('');
    figure.life = Math.max(figure.life, 1);
    if (!gl || still()) { if (figure.seen) figure.rest().catch(off(figure)); continue; }
    // A theme switch can interrupt a crossing or a queued third product.
    if (figure.seen && figure.mix === 1 && figure.to === figure.goal) figure.present(figure.goal);
    for (const form of new Set([figure.from, figure.to, figure.goal])) figure.load(form).then(wake).catch(() => {});
  }
  wake();
}
