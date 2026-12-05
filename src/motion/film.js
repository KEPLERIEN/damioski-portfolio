// Vidéos d'ambiance ([data-film]) : chargées et lancées quand elles arrivent à l'écran, mises en
// pause dès qu'elles en sortent. Le bouton permet toujours d'arrêter (ou de relancer) la boucle.
// Reduced motion : pas de lecture automatique, l'affiche reste jusqu'à un appui sur Lecture.
import { onPage, prefersReducedMotion } from '../engine';

export function startFilm() {
  onPage(() => {
    const films = [...document.querySelectorAll('[data-film]')];
    if (!films.length) return undefined;
    const calm = prefersReducedMotion();
    const cleanups = films.map((fig) => {
      const video = fig.querySelector('video');
      const btn = fig.querySelector('[data-film-toggle]');
      const state = btn.querySelector('.film__state');
      let wanted = !calm; // l'intention du visiteur : la boucle tourne-t-elle ?
      let visible = false;

      const render = () => {
        const playing = !video.paused;
        btn.setAttribute('aria-pressed', String(playing));
        state.textContent = playing ? 'Pause' : 'Lecture';
        fig.classList.toggle('is-playing', playing);
      };
      const sync = () => {
        if (wanted && visible) video.play().catch(() => {});
        else video.pause();
      };
      const onClick = () => { wanted = video.paused; if (wanted) visible = true; sync(); };

      video.addEventListener('play', render);
      video.addEventListener('pause', render);
      btn.addEventListener('click', onClick);

      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && video.preload === 'none' && wanted) video.preload = 'auto';
        sync();
      }, { rootMargin: '10% 0px', threshold: 0.25 });
      io.observe(video);

      return () => {
        io.disconnect();
        btn.removeEventListener('click', onClick);
        video.removeEventListener('play', render);
        video.removeEventListener('pause', render);
        video.pause();
      };
    });
    return () => cleanups.forEach((f) => f());
  });
}
