/** The grain figures, drawings and films of the inner pages. Only a page that has one loads this file. */
import { repaint, startDrawings } from './draw';
import { setNight, start } from './grain';
import { still } from './pace';
import { scenes } from './scenes';

const films = new IntersectionObserver((list) => {
  for (const { target, isIntersecting } of list) {
    const film = target as HTMLVideoElement;
    if (isIntersecting && !still()) film.play().catch(() => {}); else film.pause();
  }
}, { threshold: 0.4 });
for (const film of document.querySelectorAll('video[data-film]')) films.observe(film);

startDrawings(scenes);
void start();
addEventListener('tone', () => {
  setNight(document.documentElement.classList.contains('night'));
  repaint();
});
