// Logos officiels Winoa (dossier « Winoa Ressources », charte 2023), utilisés tels quels :
// version blanche à point vert sur fond sombre, version grise sur fond clair.
export function WinoaLogo({ tone = 'white', className, eager = false }) {
  return (
    <img
      className={className}
      src={`/img/winoa/winoa-${tone}.png`}
      alt="Winoa, preparing tomorrow's surfaces"
      width="720"
      height="287"
      loading={eager ? 'eager' : 'lazy'}
      fetchpriority={eager ? 'high' : undefined}
    />
  );
}

// Le motif des 15 points de la marque, un seul bloc (3 × 5), décoratif.
export function WinoaDots({ className }) {
  return <img className={className} src="/img/winoa/winoa-dots.png" alt="" width="183" height="320" aria-hidden="true" />;
}
