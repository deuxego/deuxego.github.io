import { bring, show } from './grain';
import { still } from './pace';

/** The three products on the first screen: the buttons, the words beside them, and the turn that happens by itself. */
export function startProducts() {
  const figure = document.querySelector<HTMLElement>('.products');
  if (!figure) return;
  const box = figure.querySelector('.grain')!;
  const buttons = [...figure.querySelectorAll<HTMLButtonElement>('[data-show]')];
  let at = 0;
  let seen = false;
  let touched = false;
  const turn = (to: number) => {
    at = to;
    const id = buttons[at].dataset.show!;
    show(box, id);
    buttons.forEach((button, i) => { button.setAttribute('aria-pressed', String(i === at)); });
    for (const panel of box.querySelectorAll<HTMLElement>('[data-sharp]')) panel.setAttribute('aria-hidden', String(panel.dataset.sharp !== id));
    for (const note of document.querySelectorAll<HTMLElement>('[data-note]')) note.classList.toggle('on', note.dataset.note === id);
  };
  // The next picture comes when the visitor is looking and the browser has nothing else to do.
  const idle = window.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 200));
  const next = () => (at + 1) % buttons.length;
  const early = setInterval(() => { if (seen && !touched && !document.hidden) idle(() => bring(box, buttons[next()].dataset.show!)); }, 8000);
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; }, { threshold: 0.7 }).observe(box);
  // It turns by itself only until the visitor does anything, so words never change while someone reads.
  const clock = setInterval(() => { if (seen && !document.hidden && !still()) turn(next()); }, 12000);
  const stop = () => { touched = true; clearInterval(clock); clearInterval(early); };
  for (const type of ['pointerdown', 'pointermove', 'wheel', 'touchstart', 'keydown', 'scroll']) addEventListener(type, stop, { once: true, passive: true });
  buttons.forEach((button, i) => {
    button.addEventListener('click', () => { stop(); turn(i); });
    button.addEventListener('pointerenter', () => bring(box, button.dataset.show!), { once: true });
  });
}
