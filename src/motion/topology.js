// Idle du hero : un paquet parcourt les câbles de la topologie, du premier saut à aujourd'hui,
// change de couleur avec le coucher de soleil, marque un temps d'arrêt à destination, puis repart.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, prefersReducedMotion } from '../engine';

const TRAVEL = 4.2; // s pour parcourir la route
const HOLD = 1.4;   // s d'arrêt à destination
const color = gsap.utils.interpolate(['#b07cff', '#e23d9b', '#ff8a3d']);

export function startTopology() {
  onPage(() => {
    const svg = document.querySelector('[data-topo]');
    if (!svg) return;
    const path = svg.querySelector('[data-topo-path]');
    const packet = svg.querySelector('[data-topo-packet]');
    if (!path || !packet || prefersReducedMotion()) return; // reduced motion : le paquet reste à destination
    let len = 0;
    let t0 = null;
    const tick = (time) => {
      if (!(len > 0)) len = path.getTotalLength(); // 0 tant que le SVG n'est pas mis en page
      if (!(len > 0) || !Number.isFinite(time)) return;
      if (t0 === null) t0 = time;
      const cycle = (time - t0) % (TRAVEL + HOLD);
      const p = Math.min(cycle / TRAVEL, 1);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; // glisse puis s'arrête net
      const pt = path.getPointAtLength(e * len);
      packet.setAttribute('cx', pt.x.toFixed(2));
      packet.setAttribute('cy', pt.y.toFixed(2));
      packet.style.fill = color(e);
    };
    const st = ScrollTrigger.create({
      trigger: svg,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (s) => (s.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
    });
    if (st.isActive) gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); st.kill(); };
  });
}
