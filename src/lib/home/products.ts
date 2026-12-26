import { calm, once } from '../strands';

/** The three products on the first screen. One comes forward, its film plays once, and one line tells about it. */
const root = document.documentElement;
const box = document.querySelector('#products')!;
const stage = box.querySelector<HTMLElement>('.stage')!;
const names = [...box.querySelectorAll<HTMLButtonElement>('[data-show]')];
const lines = [...box.querySelectorAll<HTMLElement>('[data-line]')];
const items = [...box.querySelectorAll<HTMLElement>('[data-item]')];
let chosen = '';
let shown = '';
let timer = 0;

/** A film plays once and rests on its last frame, so nothing moves while people read. */
function film(id: string) {
  for (const item of items) {
    const video = item.querySelector('video');
    if (!video) continue;
    if (item.dataset.item !== id || calm.matches) {
      video.pause();
      video.classList.remove('run');
      continue;
    }
    const src = (root.classList.contains('night') ? video.dataset.night : video.dataset.day)!;
    if (video.getAttribute('src') !== src) video.src = src;
    video.currentTime = 0;
    video.play().then(() => video.classList.add('run'), () => { /* The picture stays. */ });
  }
}
function show(id: string) {
  if (id === shown) return;
  shown = id;
  stage.dataset.on = id;
  for (const line of lines) line.classList.toggle('on', line.dataset.line === id);
  for (const name of names) name.setAttribute('aria-pressed', String(name.dataset.show === id));
  film(id);
}
const soon = (id: string, wait: number) => { clearTimeout(timer); timer = window.setTimeout(show, wait, id); };
const choose = (id: string) => { clearTimeout(timer); chosen = chosen === id ? '' : id; show(chosen); };

for (const el of [...names, ...items]) {
  const id = (el.dataset.show ?? el.dataset.item)!;
  el.addEventListener('click', () => choose(id));
  el.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') soon(id, 110); });
}
box.addEventListener('pointerleave', (event) => { if ((event as PointerEvent).pointerType === 'mouse') soon(chosen, 260); });
// Once the page is quiet, the payment in Gasless Wallet plays in its place.
const quiet = () => setTimeout(() => once(stage, () => { if (!shown) film('gasless'); }), 1400);
if (!calm.matches) { if (document.readyState === 'complete') quiet(); else addEventListener('load', quiet); }
addEventListener('tone', () => film(shown));
