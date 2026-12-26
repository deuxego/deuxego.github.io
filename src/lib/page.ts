/** What every page needs: the button in the header, and day and night. */
import { calm } from './strands';

const root = document.documentElement;

// The small button in the header fills up as soon as no big one is on the screen.
const book = document.querySelector('.book')!;
const calls = document.querySelectorAll('.call');
const seen = new Set<Element>();
const watch = new IntersectionObserver((list) => {
  for (const { isIntersecting, target } of list) if (isIntersecting) seen.add(target); else seen.delete(target);
  book.classList.toggle('full', !seen.size);
}, { rootMargin: '-64px 0px 0px' });
for (const call of calls) watch.observe(call);
if (!calls.length) book.classList.add('full');

const tone = document.querySelector<HTMLButtonElement>('#tone')!;
const name = () => { tone.setAttribute('aria-pressed', String(root.classList.contains('night'))); };
/** Everything that draws with the ink of the page listens to the event `tone`. */
const turn = () => {
  const night = root.classList.toggle('night');
  try { localStorage.tone = night ? 'night' : 'day'; } catch { /* Private windows may refuse. */ }
  document.querySelector<HTMLMetaElement>('[name=theme-color]')!.content = night ? '#000000' : '#e2e5e7';
  name();
  dispatchEvent(new Event('tone'));
};
name();
tone.addEventListener('click', () => {
  if (calm.matches || !document.startViewTransition) { turn(); return; }
  // The new colours open in a circle that starts at the button.
  const { left, top, width, height } = tone.getBoundingClientRect();
  const [x, y] = [left + width / 2, top + height / 2];
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('turning');
  const change = document.startViewTransition(turn);
  change.ready.then(() => root.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
    { duration: 750, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
  ), () => {});
  change.finished.finally(() => root.classList.remove('turning'));
});
