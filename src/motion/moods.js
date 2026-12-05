// Transition des palettes : la page entière glisse d'une ambiance à l'autre (nuit violette,
// papier, noir, NETZWERK) quand une section passe le milieu de l'écran. Les sections deviennent
// transparentes (html.moods) et lisent les couleurs courantes --p-* que l'on anime ici.
// Reduced motion : la même chose, en fondu plus court (un changement de couleur ne déplace rien).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, prefersReducedMotion } from '../engine';

gsap.registerPlugin(ScrollTrigger);

const MOODS = {
  night: { bg: '#160a2e', fg: '#f7f1ff', muted: '#b9a9d6', dim: '#8d7bb0', line: 'rgba(247,241,255,0.14)', accent: '#ff8a3d', card: '#21123f' },
  noir: { bg: '#0b090e', fg: '#f4f1ec', muted: '#a7a1ad', dim: '#716b78', line: 'rgba(244,241,236,0.12)', accent: '#ff8a3d', card: '#16131b' },
  paper: { bg: '#f3eee7', fg: '#1d1620', muted: '#5f5763', dim: '#857c89', line: 'rgba(29,22,32,0.14)', accent: '#b23c0a', card: '#e8e1d8' },
  winoa: { bg: '#1f2627', fg: '#f3f6f6', muted: '#b3bfc1', dim: '#7f8c8f', line: 'rgba(243,246,246,0.14)', accent: '#59cd84', card: '#2a3335' },
  'winoa-light': { bg: '#f4f7f6', fg: '#1d1d1b', muted: '#5a676a', dim: '#7d898c', line: 'rgba(29,29,27,0.12)', accent: '#1e7a45', card: '#e6eceb' },
  rttb: { bg: '#1d1d1b', fg: '#ffffff', muted: '#bdbdbd', dim: '#8a8a8a', line: 'rgba(255,255,255,0.14)', accent: '#ff5c74', card: '#2a2a28' },
  'rttb-light': { bg: '#f6f6f4', fg: '#1d1d1b', muted: '#575757', dim: '#858585', line: 'rgba(29,29,27,0.13)', accent: '#a10025', card: '#e9e9e6' },
  netz: { bg: '#120c1c', fg: '#f6f1fb', muted: '#bdb2cf', dim: '#8e84a3', line: 'rgba(246,241,251,0.13)', accent: '#f6c47a', card: '#1c1529' },
};
const KEYS = ['bg', 'fg', 'muted', 'dim', 'line', 'accent', 'card'];
const vars = (m) => Object.fromEntries(KEYS.map((k) => [`--p-${k}`, MOODS[m][k]]));

export function startMoods() {
  onPage(() => {
    const root = document.documentElement;
    const sections = gsap.utils.toArray('[data-mood]').filter((s) => MOODS[s.dataset.mood]);
    if (!sections.length) return undefined;
    const theme = document.querySelector('meta[name="theme-color"]');
    const calm = prefersReducedMotion();
    let current = null;

    const set = (m, instant) => {
      if (m === current) return;
      current = m;
      gsap.to(root, { ...vars(m), duration: instant ? 0 : calm ? 0.35 : 0.6, ease: 'power2.out', overwrite: true });
      theme?.setAttribute('content', MOODS[m].bg);
    };

    // Ambiance de départ : la section au milieu de l'écran (retour arrière, ancre #netzwerk…).
    const mid = innerHeight / 2;
    const start = sections.find((s) => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; }) || sections[0];
    set(start.dataset.mood, true);
    root.classList.add('moods');

    const triggers = sections.map((s) => ScrollTrigger.create({
      trigger: s,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => self.isActive && set(s.dataset.mood),
    }));

    return () => {
      triggers.forEach((t) => t.kill());
      gsap.killTweensOf(root);
      root.classList.remove('moods');
      KEYS.forEach((k) => root.style.removeProperty(`--p-${k}`));
      current = null;
    };
  });
}
