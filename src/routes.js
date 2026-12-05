import { site, cases } from './data/site';

export const normalize = (p) => {
  const clean = (p || '/').split(/[?#]/)[0].replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
};

export function match(path) {
  const p = normalize(path);
  if (p === '/') return { page: 'home' };
  const m = p.match(/^\/parcours\/([a-z0-9-]+)$/);
  if (m && cases[m[1]]) return { page: 'case', slug: m[1] };
  return { page: '404' };
}

// Titre, description et URL canonique de chaque page (utilisés au rendu et au prérendu).
export function meta(path) {
  const r = match(path);
  if (r.page === 'home') return { title: site.title, description: site.description, canonical: `${site.url}/` };
  if (r.page === 'case') {
    const c = cases[r.slug];
    return {
      title: `${c.org} : ${c.title[0].toLowerCase()}${c.title.slice(1)} | Enzo Delhaye Wolff`,
      description: c.summary.length > 160 ? `${c.summary.slice(0, 157).replace(/\s+\S*$/, '')}…` : c.summary,
      canonical: `${site.url}/parcours/${c.slug}`,
    };
  }
  return { title: 'Destination injoignable | Enzo Delhaye Wolff', description: "Cette adresse ne mène nulle part sur le portfolio d'Enzo Delhaye Wolff. Retour à la route.", canonical: null };
}

export const staticPaths = ['/', ...Object.keys(cases).map((s) => `/parcours/${s}`)];
