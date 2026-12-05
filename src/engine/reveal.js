// Animations déclaratives par attributs data :
//   data-split="lines|words|chars"   révélation de texte masquée (SplitText)
//   data-reveal="up|fade|clip"       révélation de bloc
//   data-intro                       joue avec l'intro de page au lieu du scroll
//   data-delay="0.2"                 délai (s)
//   data-parallax="0.1"              dérive verticale scrubée
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ease, prefersReducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger, SplitText);

const durations = { lines: 1.2, words: 1.1, chars: 1 };
const staggers = { lines: 0.08, words: 0.035, chars: 0.025 };

function splitTween(el, isIntro) {
  const type = el.dataset.split || 'lines';
  const delay = parseFloat(el.dataset.delay || '0');
  const s = { tween: undefined, done: false, requested: false };
  SplitText.create(el, {
    type: type === 'lines' ? 'lines' : `lines,${type}`,
    mask: 'lines',
    autoSplit: true,
    linesClass: 'split-line',
    onSplit(self) {
      gsap.set(el, { visibility: 'visible' });
      if (s.done) return;
      const targets = type === 'lines' ? self.lines : type === 'words' ? self.words : self.chars;
      s.tween = gsap.from(targets, {
        yPercent: 110,
        duration: durations[type],
        stagger: staggers[type],
        ease: ease.out,
        delay,
        paused: isIntro && !s.requested,
        onComplete: () => { s.done = true; },
        scrollTrigger: isIntro ? undefined : { trigger: el, start: 'top 90%', once: true },
      });
      return s.tween;
    },
  });
  return () => { s.requested = true; s.tween?.play(); };
}

function blockTween(el, paused) {
  const kind = el.dataset.reveal || 'up';
  const delay = parseFloat(el.dataset.delay || '0');
  const from =
    kind === 'fade' ? { autoAlpha: 0 }
    : kind === 'clip' ? { clipPath: 'inset(0% 0% 100% 0%)', autoAlpha: 1 }
    : { y: 32, autoAlpha: 0 };
  const to = kind === 'clip' ? { clipPath: 'inset(0% 0% 0% 0%)' } : {};
  gsap.set(el, { visibility: 'visible' });
  return gsap.fromTo(el, from, {
    ...to,
    y: 0,
    autoAlpha: 1,
    duration: kind === 'fade' ? 0.9 : 1.2,
    ease: ease.out,
    delay,
    paused,
    scrollTrigger: paused ? undefined : { trigger: el, start: 'top 92%', once: true },
  });
}

// Version douce (reduced motion) : de simples fondus, sans déplacement ni découpe.
function fadeTween(el, paused) {
  gsap.set(el, { visibility: 'visible' });
  return gsap.fromTo(el, { autoAlpha: 0 }, {
    autoAlpha: 1,
    duration: 0.8,
    ease: 'power1.out',
    delay: parseFloat(el.dataset.delay || '0') * 0.5,
    paused,
    scrollTrigger: paused ? undefined : { trigger: el, start: 'top 92%', once: true },
  });
}

export function initReveals(root = document) {
  const intro = gsap.timeline({ paused: true });
  if (prefersReducedMotion()) {
    root.querySelectorAll('[data-split], [data-reveal]').forEach((el) => {
      const isIntro = el.hasAttribute('data-intro');
      const t = fadeTween(el, isIntro);
      if (isIntro) intro.add(() => t.play(), 0);
    });
    return intro;
  }
  root.querySelectorAll('[data-split]').forEach((el) => {
    const isIntro = el.hasAttribute('data-intro');
    const play = splitTween(el, isIntro);
    if (isIntro) intro.add(play, 0);
  });
  root.querySelectorAll('[data-reveal]').forEach((el) => {
    const isIntro = el.hasAttribute('data-intro');
    const t = blockTween(el, isIntro);
    if (isIntro) intro.add(() => t.play(), 0);
  });
  root.querySelectorAll('[data-parallax]').forEach((el) => {
    const amount = parseFloat(el.dataset.parallax || '0.1');
    gsap.fromTo(el, { yPercent: -amount * 100 }, {
      yPercent: amount * 100,
      ease: 'none',
      scrollTrigger: { trigger: el.parentElement || el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
  return intro;
}
