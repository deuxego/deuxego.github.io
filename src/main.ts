import './style.css';
import {
  BufferAttribute, BufferGeometry, Color, NormalBlending, PerspectiveCamera, Points, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from 'three';
import vertexShader from './grain.vert?raw';
import { drift, phone, priceX, priceY, verdicts } from './forms';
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
function markSection(stage: number) {
  const current = sections[Math.round(stage)].id;
  root.classList.toggle('at-intro', stage < 0.7);
  for (const link of links) {
    if (link.hash === `#${current}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
markSection(0);

async function start() {
  const portrait = () => innerWidth < innerHeight;
  const count = matchMedia('(pointer: coarse)').matches || innerWidth < 800 ? 90_000 : 210_000;
  const renderer = new WebGLRenderer({
    canvas: document.querySelector<HTMLCanvasElement>('#grain')!, alpha: true, antialias: false, powerPreference: 'high-performance',
  });
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 40);
  camera.position.z = 9;

  const geometry = new BufferGeometry();
  const sphere = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 4).map(Math.random);
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.399963;
    sphere.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
  }
  geometry.setAttribute('position', new BufferAttribute(sphere, 3));
  geometry.setAttribute('aSeed', new BufferAttribute(seeds, 4));
  geometry.setAttribute('aPhone', new BufferAttribute(await phone(count, screen), 3));
  geometry.setAttribute('aDrift', new BufferAttribute(drift(count), 3));
  geometry.setAttribute('aVerdict', new BufferAttribute(verdicts(count, portrait() ? 5 : 4), 3));

  const uniforms = {
    uTime: { value: 20 }, uStage: { value: 0 }, uSize: { value: 1 }, uAspect: { value: 1 }, uIntro: { value: 0 },
    uPointer: { value: new Vector2(9, 9) }, uPush: { value: new Vector2() },
    uShift: { value: new Vector3() }, uScale: { value: 1 }, uInk: { value: new Color() },
  };
  const material = new ShaderMaterial({
    uniforms, vertexShader, transparent: true, depthTest: false, depthWrite: false, blending: NormalBlending,
    fragmentShader: `precision mediump float; uniform vec3 uInk; varying float vAlpha;
      void main(){ vec2 c=gl_PointCoord-.5; if(dot(c,c)>.25) discard; gl_FragColor=vec4(uInk,vAlpha*.82);
      #include <colorspace_fragment>
      }`,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  // Where each form sits, as [x, y, scale] in landscape and portrait.
  const landscape = [[1.25, 0.35, 1.06], [1.9, 0, 1], [1.72, 0.42, 0.78], [1.85, 0.1, 0.86], [0, 0.85, 1]];
  const upright = [[0.1, 0.85, 0.72], [0, 0.93, 0.51], [0, 1.15, 0.4], [0, 1.2, 0.4], [0, 1.1, 1]];

  const resize = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    uniforms.uAspect.value = camera.aspect;
    uniforms.uSize.value = dpr * (portrait() ? 1.05 : clamp(innerHeight / 800, 1, 1.5) * 1.18);
  };
  addEventListener('resize', resize);
  resize();

  const setInk = () => uniforms.uInk.value.set(getComputedStyle(root).getPropertyValue('--ink').trim());
  setInk();
  tone.addEventListener('click', () => {
    const night = root.classList.toggle('night');
    tone.setAttribute('aria-pressed', String(night));
    setInk();
  });

  const pointer = new Vector2(9, 9);
  const tilt = new Vector2();
  addEventListener('pointermove', (event) => {
    const next = new Vector2((event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2);
    if (pointer.x < 5 && !reducedMotion.matches) uniforms.uPush.value.add(next.clone().sub(pointer)).clampLength(0, 0.34);
    pointer.copy(next);
    if (uniforms.uPointer.value.x > 5) uniforms.uPointer.value.copy(next);
  }, { passive: true });

  const lowIndex = prices.lastIndexOf(low);
  const anchor = new Vector3();
  let stage = readStage();
  loop((_, dt) => {
    const still = reducedMotion.matches;
    const target = readStage();
    stage = still ? Math.round(target) : damp(stage, target, 7, dt);
    markSection(stage);
    uniforms.uStage.value = stage;
    if (!still) uniforms.uTime.value += dt;
    uniforms.uIntro.value = still ? 1 : damp(uniforms.uIntro.value, 1, 1.9, dt);
    uniforms.uPointer.value.lerp(pointer, 1 - Math.exp(-14 * dt));
    uniforms.uPush.value.multiplyScalar(Math.exp(-3.4 * dt));

    const places = portrait() ? upright : landscape;
    const i = Math.min(3, Math.floor(stage));
    const f = smooth(0, 1, stage - i);
    const [x, y, s] = places[i].map((v, k) => v + (places[i + 1][k] - v) * f);
    const spread = portrait() ? 1 : clamp(camera.aspect / 1.6, 0.72, 1.25);
    const lift = !portrait() && innerHeight <= 480 ? smooth(3.4, 4, stage) * 1.35 : 0; // Clears the closing text on a phone held sideways.
    uniforms.uShift.value.set(x * spread, y + lift, 0);
    uniforms.uScale.value = s * (portrait() ? clamp(camera.aspect / 0.46, 0.9, 1.5) : clamp(spread, 0.72, 1.05));

    if (!still && pointer.x < 5) tilt.lerp(pointer, 1 - Math.exp(-2.5 * dt));
    const calm = 1 - smooth(3.2, 4, stage);
    points.rotation.set(-tilt.y * 0.1 * calm, tilt.x * 0.16 * calm - 0.12 * smooth(0.4, 1, stage) * (1 - smooth(1, 1.6, stage)), 0);
    points.updateMatrixWorld();
    renderer.render(scene, camera);

    const shown = 1 - smooth(0.06, 0.3, Math.abs(stage - 2));
    lowLabel.style.opacity = String(shown);
    if (shown > 0) {
      anchor.set(priceX(lowIndex), priceY(low), 0).multiplyScalar(uniforms.uScale.value).applyEuler(points.rotation);
      anchor.add(uniforms.uShift.value).project(camera);
      const half = lowLabel.offsetWidth / 2 + 12;
      const left = clamp(((anchor.x + 1) / 2) * innerWidth, half, innerWidth - half);
      lowLabel.style.transform = `translate(${left}px, ${((1 - anchor.y) / 2) * innerHeight + 10}px) translateX(-50%)`;
    }
  });
}

// The words stand on their own if WebGL or the image fails.
start().catch((error) => console.warn('Grain is off:', error));
