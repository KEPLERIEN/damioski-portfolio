// CTA : le remplissage part du côté où le pointeur entre (le paquet arrive par un côté).
import { gsap } from 'gsap';
import { onPage, isTouch, prefersReducedMotion, ease } from '../engine';

export const buttonFill = () => onPage(() => {
  if (isTouch() || prefersReducedMotion()) return;
  const off = [];
  document.querySelectorAll('[data-fill]').forEach((btn) => {
    const fill = btn.querySelector('.btn__fill');
    if (!fill) return;
    const from = (e) => { const r = btn.getBoundingClientRect(); return `${e.clientX - r.left}px ${e.clientY - r.top}px`; };
    let closed = true;
    const open = (at) => {
      if (closed) gsap.set(fill, { clipPath: `circle(0% at ${at})` });
      closed = false;
      btn.classList.add('is-filled');
      gsap.to(fill, { clipPath: `circle(150% at ${at})`, duration: 0.55, ease: ease.soft, overwrite: true });
    };
    const close = (at) => {
      btn.classList.remove('is-filled');
      gsap.to(fill, { clipPath: `circle(0% at ${at})`, duration: 0.45, ease: ease.soft, overwrite: true, onComplete: () => { closed = true; } });
    };
    const enter = (e) => open(from(e));
    const leave = (e) => close(from(e));
    const focus = () => btn.matches(':focus-visible') && open('50% 50%');
    const blur = () => close('50% 50%');
    btn.addEventListener('pointerenter', enter); btn.addEventListener('pointerleave', leave);
    btn.addEventListener('focus', focus); btn.addEventListener('blur', blur);
    off.push(() => {
      btn.removeEventListener('pointerenter', enter); btn.removeEventListener('pointerleave', leave);
      btn.removeEventListener('focus', focus); btn.removeEventListener('blur', blur);
    });
  });
  return () => off.forEach((f) => f());
});
