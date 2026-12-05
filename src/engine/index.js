// Cycle de vie des pages (sans framework). L'adaptateur React (src/router.jsx) appelle :
//   boot()            une fois au premier chargement
//   leave() → swap → enter()   à chaque navigation
// onPage(fn) : fn tourne à chaque page dans un gsap.context, tout est annulé à la navigation.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initScroll, resetScroll, startScroll, stopScroll } from './scroll';
import { initReveals } from './reveal';
import { playEnter, playLeave } from './transition';
import { prefersReducedMotion } from './env';

export { onScroll, scrollState, scrollToTarget, stopScroll, startScroll } from './scroll';
export { ease, isTouch, isMobile, prefersReducedMotion } from './env';

const pageFns = new Set();
const cleanups = [];
let ctx = null;
let intro = null;
let ready = false;
let booted = false;

export function onPage(fn) {
  pageFns.add(fn);
  if (ready) runPageFn(fn);
  return () => { pageFns.delete(fn); };
}

function runPageFn(fn) {
  ctx?.add(() => {
    const c = fn({ intro, path: location.pathname });
    if (typeof c === 'function') cleanups.push(c);
  });
}

function syncFlags() {
  const h = document.documentElement.classList;
  h.add('js', 'is-booted');
  // « motion » = les animations JS tournent (version complète ou douce selon reduced motion).
  h.add('motion');
  h.toggle('calm', prefersReducedMotion());
}

function initPage() {
  syncFlags();
  ctx = gsap.context(() => { intro = initReveals(document); });
  ready = true;
  pageFns.forEach(runPageFn);
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

export async function boot(setup) {
  if (booted) return;
  booted = true;
  syncFlags();
  initScroll();
  setup?.();
  initPage();
  document.documentElement.classList.add('is-loaded');
  intro?.play();
}

export async function leave(label) {
  stopScroll();
  await playLeave(label);
}

export function cleanup() {
  if (!ready) return;
  ready = false;
  cleanups.splice(0).forEach((c) => c());
  ctx?.revert();
  ctx = null;
}

export async function enter({ transition = true, scrollTop = true } = {}) {
  if (!booted) return;
  cleanup();
  if (scrollTop) resetScroll();
  initPage();
  if (transition) await playEnter();
  startScroll();
  intro?.play();
}
