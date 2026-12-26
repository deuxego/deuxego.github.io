import { calm, dots, ink, once, pause, rand, sow } from '../strands';

/** What happens after AI writes the code: two agents and Vladyslav work on a drawn app, step by step. */
const scene = document.querySelector<HTMLElement>('#scene')!;
const find = <E extends HTMLElement>(name: string) => scene.querySelector<E>(name)!;
const pay = find('.pay');
const [one, two, man] = ['.one', '.two', '.man'].map((name) => find(name));
const [paid, twice] = scene.querySelectorAll<HTMLElement>('.paid span');
const note = find('.note');
const pic = find<HTMLCanvasElement>('.pic');
const steps = [...document.querySelectorAll<HTMLButtonElement>('[data-step]')];
type Place = [number, number];

/** Places are measured from the drawn screen, so they hold at every size. */
const spot = (el: Element, dx = 0.5, dy = 0.5): Place => {
  const [r, s] = [el.getBoundingClientRect(), scene.getBoundingClientRect()];
  return [r.left - s.left - s.width / 2 + r.width * dx, r.top - s.top + r.height * dy];
};
const go = (cursor: HTMLElement, [x, y]: Place) => { cursor.style.setProperty('--x', `${x}px`); cursor.style.setProperty('--y', `${y}px`); };
const hide = (el: HTMLElement, on: boolean) => el.classList.toggle('hide', on);
const away = (cursor: HTMLElement, on: boolean) => cursor.classList.toggle('off', on);
const side = (): Place => [Math.min(scene.clientWidth / 2 - 142, 150), scene.clientHeight * 0.3];

/** The picture in the drawn app is made of the same grains as the way above. */
function dust() {
  const [w, h] = [pic.clientWidth, pic.clientHeight];
  const d = dots();
  const pen = pic.getContext('2d')!;
  pic.width = w * d;
  pic.height = h * d;
  sow(5);
  pen.scale(d, d);
  pen.globalAlpha = 0.7;
  pen.fillStyle = ink();
  for (let n = w * h * 0.17; n > 0; n--) pen.fillRect(rand() * w, rand() * h, 1.1, 1.1);
}

/** The picture at the start of a step. */
function place(n: number) {
  for (const step of steps) if (Number(step.dataset.step) === n) step.setAttribute('aria-current', 'step'); else step.removeAttribute('aria-current');
  away(one, n === 4);
  away(two, n !== 3);
  away(man, n !== 4);
  hide(paid, n < 3);
  hide(twice, n !== 3);
  note.classList.toggle('show', n === 3);
  pay.classList.remove('fix');
  go(one, n === 3 ? spot(paid, 0.02, -3) : n === 2 ? spot(pay, 0.6, 0.4) : spot(pic, 0.3, 0.3));
  go(two, side());
  go(man, spot(pay, 0.66, 0.4));
}
const tap = async () => { pay.classList.add('tap'); await pause(130); pay.classList.remove('tap'); };

/** Each play is a list of moments: how long to wait, then what happens. A new choice stops the old play between two moments. */
type Moment = [wait: number, happens?: () => void | Promise<void>];
const plays: Record<number, Moment[]> = {
  1: [
    [500, () => go(one, spot(find('.app i'), 0.7, 0.5))],
    [1000, () => go(one, spot(find('.app .short'), 0.5, 0.5))],
    [900, () => go(one, spot(pay, 0.6, 0.4))],
    [900],
  ],
  2: [
    [500, async () => { await tap(); hide(paid, false); }],
    [130, async () => { await tap(); hide(twice, false); }],
    [500, () => { note.classList.add('show'); }],
    [2300],
  ],
  3: [
    [400, () => go(two, spot(pay, 0.62, 0.4))],
    [900, () => { pay.classList.add('fix'); hide(twice, true); hide(paid, true); note.classList.remove('show'); }],
    [1100, () => { go(two, side()); away(two, true); go(one, spot(pay, 0.6, 0.4)); }],
    [900, async () => { await tap(); hide(paid, false); }],
    [140, tap],
    [1500],
  ],
  4: [
    [0, () => { hide(paid, true); go(man, side()); }],
    [600, () => go(man, spot(pay, 0.66, 0.4))],
    [900, async () => { await tap(); hide(paid, false); }],
    [900],
  ],
};
let run = 0;
async function play(from: number, on: boolean) {
  const mine = ++run;
  for (let n = from; n <= (on ? 4 : from); n++) {
    place(n);
    for (const [wait, happens] of plays[n]) {
      if (wait) await pause(wait);
      if (mine !== run) return;
      await happens?.();
      if (mine !== run) return;
    }
  }
}
place(4);
for (const step of steps) step.addEventListener('click', () => {
  const n = Number(step.dataset.step);
  if (!calm.matches) { void play(n, false); return; }
  run++;
  place(n);
  if (n === 2) { hide(paid, false); hide(twice, false); note.classList.add('show'); }
});
if (!calm.matches) once(scene, () => { void play(1, true); }, 0.6);
new ResizeObserver(dust).observe(pic);
new ResizeObserver(() => { if (!man.classList.contains('off')) go(man, spot(pay, 0.66, 0.4)); }).observe(scene);
addEventListener('tone', dust);
