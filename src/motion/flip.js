// Le « DELHAYE » du hero : de temps en temps, ses lettres roulent une à une (la lettre sort par
// le haut, sa copie arrive par le bas). Le texte reste lisible à tout instant et s'arrête dès
// que le hero quitte l'écran. Reduced motion : aucune animation au repos.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, prefersReducedMotion } from '../engine';

gsap.registerPlugin(ScrollTrigger);

export function startFlip() {
  onPage(() => {
    const el = document.querySelector('[data-flip]');
    if (!el || prefersReducedMotion()) return undefined;
    const chars = [...el.querySelectorAll('.flip__ch')];
    const out = chars.map((c) => c.children[0]);
    const inn = chars.map((c) => c.children[1]);
    inn.forEach((s) => { s.style.translate = 'none'; });
    gsap.set(inn, { yPercent: 110 });

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 3.6, delay: 1.4 })
      .to(out, { yPercent: -110, duration: 0.7, ease: 'expo.inOut', stagger: 0.045 }, 0)
      .to(inn, { yPercent: 0, duration: 0.7, ease: 'expo.inOut', stagger: 0.045 }, 0)
      .set(out, { yPercent: 0 })
      .set(inn, { yPercent: 110 });

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => (self.isActive ? tl.resume() : tl.pause()),
    });

    return () => {
      st.kill();
      tl.kill();
      gsap.set([...out, ...inn], { clearProps: 'transform' });
      inn.forEach((s) => { s.style.translate = ''; });
    };
  });
}
