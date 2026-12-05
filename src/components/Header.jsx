import { useEffect, useState } from 'react';
import { Link, useRouter } from '../router';
import Roll from './Roll';
import Mark from './Mark';

// Dans l'ordre de la page d'accueil.
const nav = [
  { href: '/#profil', label: 'Profil' },
  { href: '/#competences', label: 'Compétences' },
  { href: '/#netzwerk', label: 'Netzwerk', brand: 'netz' },
  { href: '/#parcours', label: 'Parcours', match: (p) => p.startsWith('/parcours') },
  { href: '/#disponibilites', label: 'Agenda' },
  { href: '/#position', label: 'Position' },
  { href: '#contact', label: 'Contact' },
];

export default function Header() {
  const { path } = useRouter();
  const [open, setOpen] = useState(false);

  // Le menu se referme à chaque navigation et avec Échap.
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`frame${open ? ' is-open' : ''}`}>
      <Link href="/" className="frame__home">
        <Mark id="mark-head" className="frame__mark" />
        <Roll>DAMIOSKI</Roll>
        <span className="sr-only">, Enzo DELHAYE WOLFF, accueil</span>
      </Link>
      <button
        type="button"
        className="frame__burger"
        aria-expanded={open}
        aria-controls="site-nav"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="frame__burger-label">{open ? 'Fermer' : 'Menu'}</span>
        <span className="frame__burger-icon" aria-hidden="true" />
      </button>
      <nav aria-label="Principale" id="site-nav" className="frame__navwrap">
        <ul className="frame__nav">
          {nav.map((n, i) => (
            <li key={n.href} style={{ '--i': i }}>
              <Link
                href={n.href}
                className={`frame__link${n.brand ? ` frame__link--${n.brand}` : ''}`}
                aria-current={n.match?.(path) ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                <span className="frame__n mono" aria-hidden="true">0{i + 1}</span>
                {n.brand === 'netz' && <Mark id="mark-nav" className="frame__netz-mark" />}
                <Roll>{n.brand === 'netz' ? 'NETZWERK' : n.label}</Roll>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
