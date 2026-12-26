import { calm, once, pause } from '../strands';
import { limit } from '../../limit';

/** The example of an order through Claude: move the limit and see which orders the server accepts. */
const input = document.querySelector<HTMLInputElement>('#cap')!;
const orders = [...document.querySelectorAll('.order')];
const reply = document.querySelector('#reply')!;
const track = document.querySelector<HTMLElement>('.track')!;
const amount = document.querySelector('#amount')!;
const talk = document.querySelector<HTMLElement>('.talk')!;

function set() {
  const cap = Number(input.value);
  const fits = limit.fits(cap);
  track.style.setProperty('--cap', String(cap / limit.most));
  amount.textContent = limit.money(cap);
  input.setAttribute('aria-valuetext', limit.money(cap));
  for (const [i, order] of orders.entries()) {
    order.classList.toggle('ok', i < fits);
    order.firstElementChild!.textContent = i < fits ? 'Paid' : 'Refused';
  }
  if (reply.textContent !== limit.replies[fits]) reply.textContent = limit.replies[fits];
}
input.addEventListener('input', set);
set();

// The chat arrives line by line. Its place is kept from the start.
if (!calm.matches) {
  const parts = [...talk.children];
  talk.classList.add('wait');
  once(talk, async () => {
    for (const [i, wait] of [100, 700, 1100, 600, 500].entries()) { await pause(wait); parts[i]?.classList.add('in'); }
  }, 0.25);
  talk.addEventListener('focusin', () => { for (const part of parts) part.classList.add('in'); });
}
