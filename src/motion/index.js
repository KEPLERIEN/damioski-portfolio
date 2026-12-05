import { onScroll } from '../engine';
import { buttonFill } from './fill';
import { startTopology } from './topology';
import { startAnchors } from './anchors';
import { startMoods } from './moods';
import { startFlip } from './flip';
import { startFilm } from './film';

// Appelé une fois par boot(), avant la première page.
export function setupMotion() {
  startAnchors(); // en premier : les pins créent l'espace dont les autres déclencheurs dépendent
  startMoods();
  startTopology();
  startFlip();
  startFilm();
  buttonFill();

  // L'en-tête s'efface quand on descend, revient quand on remonte.
  let last = 0;
  onScroll(({ y }) => {
    if (Math.abs(y - last) < 6) return;
    const h = document.documentElement.classList;
    h.toggle('frame-away', y > 140 && y > last);
    h.toggle('is-scrolled', y > 8);
    last = y;
  });
}
