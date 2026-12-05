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
