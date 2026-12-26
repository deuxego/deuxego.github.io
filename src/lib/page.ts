import { repaint, startDrawings } from './draw';
import { setNight, start } from './grain';
import { still } from './pace';
import { startProducts } from './products';
import { scenes } from './scenes';

const root = document.documentElement;

const tone = document.querySelector<HTMLButtonElement>('#tone')!;
// The words stand in the button. On a phone only the picture shows, and the title helps there.
const name = () => { tone.title = (root.classList.contains('night') ? tone.dataset.day : tone.dataset.night)!; };
name();
tone.addEventListener('click', () => {
  const night = root.classList.toggle('night');
  try { localStorage.tone = night ? 'night' : 'day'; } catch { /* Private windows may refuse. */ }
  document.querySelector<HTMLMetaElement>('[name=theme-color]')!.content = night ? '#000000' : '#e2e5e7';
  name();
  setNight(night);
  repaint();
});

const films = new IntersectionObserver((list) => {
  for (const { target, isIntersecting } of list) {
    const film = target as HTMLVideoElement;
    if (isIntersecting && !still()) film.play().catch(() => {}); else film.pause();
  }
}, { threshold: 0.4 });
for (const film of document.querySelectorAll('video[data-film]')) films.observe(film);

startDrawings(scenes);
startProducts();
start();
