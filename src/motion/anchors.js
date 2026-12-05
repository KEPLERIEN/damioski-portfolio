// Sections ancrées : certaines sections se fixent à l'écran (pin) pendant que leur contenu
// s'anime au scroll (scrub), puis cèdent la place. Tout passe par ScrollTrigger, donc par
// l'horloge GSAP que Lenis pilote déjà. Annulé à chaque navigation (onPage + matchMedia.revert).
// Reduced motion : version douce. Les ancrages et les fondus restent, les déplacements,
// zooms, rotations et compteurs déroulants disparaissent.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { onPage } from '../engine';

gsap.registerPlugin(ScrollTrigger, SplitText);
// La barre d'adresse mobile qui se replie ne doit pas recalculer les pins (sauts visibles).
ScrollTrigger.config({ ignoreMobileResize: true });

const CALM = '(prefers-reduced-motion: reduce)';
const DESKTOP = '(min-width: 1024px)';

// Compteur façon « rouleau » : chaque chiffre défile de 0 jusqu'à sa valeur.
function rollCounter(el) {
  const text = el.textContent.trim();
  el.setAttribute('aria-label', text);
  el.textContent = '';
  const cols = [...text].map((ch) => {
    const d = Number(ch);
    const wrap = document.createElement('span');
    wrap.className = 'count__digit';
    wrap.setAttribute('aria-hidden', 'true');
    const col = document.createElement('span');
    col.className = 'count__col';
    const seq = [...Array(10).keys(), ...Array(d + 1).keys()];
    col.innerHTML = seq.map((n) => `<span>${n}</span>`).join('');
    wrap.appendChild(col);
    el.appendChild(wrap);
    return { col, steps: seq.length - 1 };
  });
  return () => {
    cols.forEach(({ col, steps }, i) => {
      gsap.to(col, { yPercent: (-100 * steps) / (steps + 1), duration: 1.6 + i * 0.25, ease: 'expo.out' });
    });
  };
}

export function startAnchors() {
  onPage(() => {
    const mm = gsap.matchMedia();
    const splits = [];
    const restore = [];

    mm.add({ calm: CALM, desktop: DESKTOP }, ({ conditions }) => {
      const desk = conditions.desktop;
      const calm = conditions.calm;
      const m = (v) => (calm ? 0 : v); // amplitude du mouvement, nulle en version douce

      // 1. HERO : la page s'ancre, les trois lignes du nom divergent, le portrait recule,
      //    le texte d'appoint s'efface, le coucher de soleil s'intensifie.
      const hero = document.querySelector('[data-anchor="hero"]');
      if (hero) {
        const lines = hero.querySelectorAll('.hero__line');
        gsap.timeline({
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: desk ? '+=70%' : '+=50%',
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            refreshPriority: 3,
          },
        })
          .to(lines[0], { xPercent: m(desk ? -5 : -3), ease: 'none' }, 0)
          .to(lines[1], { xPercent: m(desk ? 8 : 5), ease: 'none' }, 0)
          .to(lines[2], { xPercent: m(desk ? -10 : -6), ease: 'none' }, 0)
          .to(hero.querySelector('.hero__portrait picture'), { scale: calm ? 1 : 1.08, yPercent: m(-6), ease: 'none' }, 0)
          .to(hero.querySelectorAll('.hero__cmd, .hero__side'), { autoAlpha: 0, y: m(-24), ease: 'none' }, 0)
          .to(hero, { '--dusk': 1, ease: 'none' }, 0)
          .to(hero.querySelectorAll('.hero__name, .hero__portrait'), { opacity: 0.2, ease: 'power1.in' }, 0.55);
      }

      // 2. QUI JE SUIS : la phrase s'ancre et se remplit lettre par lettre au fil du doigt.
      const about = document.querySelector('[data-anchor="about"]');
      const statement = about?.querySelector('[data-chars]');
      if (about && statement) {
        const split = SplitText.create(statement, { type: 'words,chars', wordsClass: 'word', charsClass: 'char' });
        splits.push(split);
        gsap.timeline({
          scrollTrigger: {
            trigger: about,
            start: 'center center',
            end: desk ? '+=110%' : '+=85%',
            pin: true,
            scrub: 0.5,
            invalidateOnRefresh: true,
            refreshPriority: 2,
          },
        }).fromTo(split.chars, { opacity: 0.14 }, { opacity: 1, stagger: 0.05, ease: 'none' });
      }

      // 3. COMPÉTENCES : les cartes s'empilent (CSS sticky) ; la carte recouverte recule.
      const cards = gsap.utils.toArray('[data-skill]');
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        // La carte recule (scale) et un voile noir l'assombrit : rien ne devient transparent,
        // donc la carte du dessous ne transparaît pas, et seul le compositeur travaille.
        gsap.timeline({
          scrollTrigger: {
            trigger: next,
            start: 'top bottom',
            end: () => `top ${parseFloat(getComputedStyle(next).top) || 0}px`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
          .to(card.querySelector('.skill__card'), { scale: calm ? 1 : 0.94, ease: 'none' }, 0)
          .to(card.querySelector('.skill__shade'), { opacity: 0.6, ease: 'none' }, 0);
      });

      // 4. CHIFFRES : les rouleaux tournent une fois, à l'arrivée.
      if (!calm) {
        document.querySelectorAll('[data-count]').forEach((el) => {
          const original = el.textContent;
          const play = rollCounter(el);
          ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: play });
          restore.push(() => { el.textContent = original; el.removeAttribute('aria-label'); });
        });
      }

      // 5. NETZWERK : le symbole tourne lentement avec le scroll, la lueur dérive.
      const netz = document.querySelector('[data-anchor="netz"]');
      if (netz && !calm) {
        gsap.fromTo(netz.querySelector('.netz__mark'), { rotate: -40 }, {
          rotate: 40, ease: 'none',
          scrollTrigger: { trigger: netz, start: 'top bottom', end: 'bottom top', scrub: true },
        });
        gsap.fromTo(netz.querySelector('.netz__glow'), { yPercent: -8 }, {
          yPercent: 8, ease: 'none',
          scrollTrigger: { trigger: netz, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      }

      // 6. CONTACT : le titre monte de l'horizon, le coucher de soleil s'élargit derrière.
      const contact = document.querySelector('[data-anchor="contact"]');
      if (contact) {
        gsap.timeline({ scrollTrigger: { trigger: contact, start: 'top 85%', end: 'top 25%', scrub: 0.6 } })
          .fromTo(contact.querySelectorAll('.contact__title > span'),
            calm ? { autoAlpha: 0 } : { yPercent: 70, autoAlpha: 0 },
            { yPercent: 0, autoAlpha: 1, stagger: 0.15, ease: 'none' }, 0)
          .fromTo(contact, { '--horizon': 0 }, { '--horizon': 1, ease: 'none' }, 0);
      }

      // 7. ÉTUDE DE CAS : l'image s'ancre et s'ouvre en plein cadre (desktop), se déroule (mobile).
      const media = document.querySelector('[data-anchor="case-media"]');
      if (media) {
        const frame = media.querySelector('.case__media-frame');
        gsap.timeline({
          scrollTrigger: {
            trigger: media,
            start: desk ? 'center center' : 'top 80%',
            end: desk ? '+=70%' : 'bottom 40%',
            pin: desk,
            scrub: 0.6,
            invalidateOnRefresh: true,
            refreshPriority: 1,
          },
        })
          .fromTo(frame, { clipPath: desk ? 'inset(10% 14% 10% 14%)' : 'inset(6% 6% 6% 6%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none' }, 0)
          .fromTo(frame.querySelector('img'), { scale: calm ? 1 : 1.18 }, { scale: 1, ease: 'none' }, 0);
      }
      // Les pins changent la hauteur de la page : ils se calculent avant les autres déclencheurs.
      ScrollTrigger.sort();
    });

    return () => {
      mm.revert();
      splits.forEach((s) => s.revert());
      restore.forEach((f) => f());
    };
  });
}
