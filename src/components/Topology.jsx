// Petite topologie isométrique : les 5 sauts de la route posés sur une grille, reliés par des câbles.
// Décorative (l'information est dans la liste « La route ») : aria-hidden.
// Le paquet est animé par src/motion/topology.js.

const U = 30; // pas de la grille
const CX = 180;
const CY = 36;
const iso = (x, y, z = 0) => [CX + (x - y) * U * 0.866, CY + (x + y) * U * 0.5 - z];
const pt = (p) => p.map((n) => n.toFixed(1)).join(',');

// Positions des nœuds sur la grille (du bac à aujourd'hui) et couleurs du coucher de soleil.
const NODES = [
  { x: 0, y: 1, c: '#9b5cff' },
  { x: 3, y: 1, c: '#c04fd0' },
  { x: 3, y: 3, c: '#e23d9b' },
  { x: 5, y: 3, c: '#ff6a55' },
  { x: 5, y: 5, c: '#ff8a3d' },
];
const G = 6; // taille de la grille

function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(n >> 16)} ${f((n >> 8) & 255)} ${f(n & 255)})`;
}

function Cube({ x, y, c, h, s }) {
  const a = iso(x - s, y - s, h), b = iso(x + s, y - s, h), d = iso(x + s, y + s, h), e = iso(x - s, y + s, h);
  const b0 = iso(x + s, y - s), d0 = iso(x + s, y + s), e0 = iso(x - s, y + s);
  return (
    <g>
      <polygon points={[e, d, d0, e0].map(pt).join(' ')} fill={shade(c, 0.55)} />
      <polygon points={[d, b, b0, d0].map(pt).join(' ')} fill={shade(c, 0.78)} />
      <polygon points={[a, b, d, e].map(pt).join(' ')} fill={c} />
      <polygon points={[a, b, d, e].map(pt).join(' ')} fill="url(#topo-shine)" />
    </g>
  );
}

export default function Topology() {
  const cable = NODES.map((n) => pt(iso(n.x, n.y))).join(' ');
  const last = iso(NODES[4].x, NODES[4].y);
  const lines = [];
  for (let i = 0; i <= G; i++) {
    lines.push([iso(i, 0), iso(i, G)], [iso(0, i), iso(G, i)]);
  }
  return (
    <svg className="topo" viewBox="0 0 360 250" aria-hidden="true" focusable="false" data-topo>
      <defs>
        <linearGradient id="topo-cable" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9b5cff" />
          <stop offset="0.5" stopColor="#e23d9b" />
          <stop offset="1" stopColor="#ff8a3d" />
        </linearGradient>
        <linearGradient id="topo-shine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="topo-glow">
          <stop offset="0" stopColor="#ff8a3d" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ff8a3d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <polygon className="topo__plane" points={[iso(0, 0), iso(G, 0), iso(G, G), iso(0, G)].map(pt).join(' ')} />
      <g className="topo__grid">
        {lines.map(([a, b], i) => <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />)}
      </g>
      <ellipse cx={last[0]} cy={last[1]} rx="62" ry="32" fill="url(#topo-glow)" />
      <polyline className="topo__cable" points={cable} stroke="url(#topo-cable)" data-topo-path />
      {NODES.map((n, i) => (
        <Cube key={i} x={n.x} y={n.y} c={n.c} h={10 + i * 5} s={0.32} />
      ))}
      <circle className="topo__packet" r="4.5" cx={last[0]} cy={last[1]} data-topo-packet />
    </svg>
  );
}
