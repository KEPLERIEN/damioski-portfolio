// Transition de page : un rideau encre traverse l'écran de haut en bas, comme un paquet
// qui passe sur la ligne. Sous reduced motion : fondu court.
import { gsap } from 'gsap';
import { ease, prefersReducedMotion } from './env';

const curtain = () => document.getElementById('curtain');

const route = {
  leave: (c) => gsap.timeline()
    .set(c, { autoAlpha: 1 })
    .fromTo(c.querySelector('.curtain__panel'), { yPercent: -100 }, { yPercent: 0, duration: 0.7, ease: ease.inOut })
    .fromTo(c.querySelector('.curtain__label'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: ease.soft }, '-=0.25'),
  enter: (c) => gsap.timeline()
    .to(c.querySelector('.curtain__label'), { autoAlpha: 0, duration: 0.15 })
    .to(c.querySelector('.curtain__panel'), { yPercent: 100, duration: 0.8, ease: ease.inOut }, '<')
    .set(c, { autoAlpha: 0 }),
};

const reduced = {
  leave: (c) => gsap.timeline().set(c, { autoAlpha: 1 }).set(c.querySelector('.curtain__panel'), { yPercent: 0 })
    .fromTo(c, { opacity: 0 }, { opacity: 1, duration: 0.2 }),
  enter: (c) => gsap.to(c, { autoAlpha: 0, duration: 0.2 }),
};

const pick = () => (prefersReducedMotion() ? reduced : route);
export const playLeave = (label = '') => {
  const c = curtain();
  const l = c.querySelector('.curtain__label');
  if (l) l.textContent = label;
  return Promise.resolve(pick().leave(c));
};
export const playEnter = () => Promise.resolve(pick().enter(curtain()));
