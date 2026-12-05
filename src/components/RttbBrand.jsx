// Habillage RTTB : le bandeau multicolore qui coiffe rttb.fr (vert, vert sombre, rouge,
// magenta, violet, bleu), dans ses proportions d'origine. Décoratif.
const BANDS = [
  ['#83b015', 13.1],
  ['#142e23', 4],
  ['#a10025', 26],
  ['#c60064', 4.9],
  ['#4a1971', 32.1],
  ['#00a4e8', 19.9],
];

export function RttbStripe({ className = '' }) {
  return (
    <span className={`rttb-stripe ${className}`} aria-hidden="true">
      {BANDS.map(([c, w]) => (
        <span key={c} style={{ background: c, flexGrow: w }} />
      ))}
    </span>
  );
}

// Logo officiel de la RTTB (fourni par Enzo). « light » : textes éclaircis pour les fonds
// sombres ; « dark » : le fichier d'origine, pour les fonds clairs.
export function RttbLogo({ tone = 'light', className = '', eager = false }) {
  return (
    <img
      className={className}
      src={`/img/rttb/${tone === 'light' ? 'rttb-light' : 'rttb'}.svg`}
      width="253"
      height="107"
      alt="RTTB, Régie des Transports du Territoire de Belfort"
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}
