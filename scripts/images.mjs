// Génère les images responsives (WebP + JPEG de secours) dans public/img.
// Usage : node scripts/images.mjs   (à relancer après avoir remplacé une photo source)
import sharp from 'sharp';
import fs from 'node:fs';

const out = 'public/img';
fs.mkdirSync(out, { recursive: true });

const jobs = [
  // portrait recadré en 4:5, centré sur le visage
  { src: 'src/assets/portrait-source.jpg', name: 'portrait', widths: [480, 800, 1200], ratio: 4 / 5, position: 'attention' },
  // bureaux de la RTTB à Danjoutin, vue de drone (photo fournie par Enzo)
  { src: 'src/assets/rttb.jpg', name: 'rttb', widths: [640, 1100, 1600], ratio: 16 / 9, position: 'centre' },
  // vue aérienne de l'usine du Cheylas (dossier « Winoa Ressources »)
  { src: 'src/assets/winoa-usine.jpg', name: 'winoa', widths: [640, 1100, 1600], ratio: 8 / 3, position: 'centre' },
];

for (const j of jobs) {
  for (const w of j.widths) {
    const h = Math.round(w / j.ratio);
    const base = sharp(j.src).rotate().resize(w, h, { fit: 'cover', position: j.position });
    await base.clone().webp({ quality: 74 }).toFile(`${out}/${j.name}-${w}.webp`);
    await base.clone().jpeg({ quality: 76, mozjpeg: true }).toFile(`${out}/${j.name}-${w}.jpg`);
  }
  console.log('ok', j.name);
}

// Image Open Graph 1200x630 : la marque DAMIOSKI et le symbole NETZWERK, sans photo.
const markSvg = fs.readFileSync('public/img/netzwerk/mark.svg', 'utf8');
const markPaths = [...markSvg.matchAll(/<path class="cls-1" d="([^"]+)"/g)].map((m) => `<path d="${m[1]}"/>`).join('');
const svg = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c7a2ff"/><stop offset=".5" stop-color="#ff5fa2"/><stop offset="1" stop-color="#ff8a3d"/></linearGradient>
    <linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#968abf"/><stop offset="1" stop-color="#f6c47a"/></linearGradient>
    <radialGradient id="g1" cx="0" cy="1" r="0.8"><stop offset="0" stop-color="#e23d9b" stop-opacity=".45"/><stop offset="1" stop-color="#e23d9b" stop-opacity="0"/></radialGradient>
    <radialGradient id="g2" cx="1" cy="1" r="0.7"><stop offset="0" stop-color="#ff8a3d" stop-opacity=".5"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient>
    <radialGradient id="g3" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#b07cff" stop-opacity=".35"/><stop offset="1" stop-color="#b07cff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#160a2e"/>
  <rect width="1200" height="630" fill="url(#g1)"/>
  <rect width="1200" height="630" fill="url(#g2)"/>
  <circle cx="985" cy="215" r="260" fill="url(#g3)"/>
  <g transform="translate(830 75) scale(1.03)" fill="url(#m)">${markPaths}</g>
  <text x="64" y="96" font-family="monospace" font-size="26" fill="#ff8a3d">$ traceroute damioski.de</text>
  <text x="56" y="500" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="164" letter-spacing="-6" fill="url(#s)">DAMIOSKI</text>
  <text x="64" y="568" font-family="monospace" font-size="24" fill="#b9a9d6">Administrateur systèmes et réseaux  ·  NETZWERK</text>
</svg>`;
await sharp(Buffer.from(svg)).png().toFile('public/og-image.png');
console.log('ok og');
