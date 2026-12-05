import { useEffect, useState } from 'react';
import { Link, useRouter } from '../router';
import Roll from './Roll';
import Mark from './Mark';

const nav = [
  { href: '/#parcours', label: 'Parcours', match: (p) => p.startsWith('/parcours') },
  { href: '/#competences', label: 'Compétences' },
  { href: '/#netzwerk', label: 'Netzwerk' },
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
        <span className="sr-only">, Enzo Delhaye Wolff, accueil</span>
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
                className="frame__link"
                aria-current={n.match?.(path) ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                <span className="frame__n mono" aria-hidden="true">0{i + 1}</span>
                <Roll>{n.label}</Roll>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
