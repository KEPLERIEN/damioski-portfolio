// Prérendu : écrit le HTML final de chaque page dans dist/ (titre, description, canonical,
// contenu complet). Les robots et les visiteurs sans JS reçoivent la page entière.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dist = path.resolve('dist');
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const { render, meta, staticPaths } = await import(pathToFileURL(path.resolve('dist-ssr/entry-server.js')).href);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function page(url) {
  const m = meta(url);
  let html = template.replace('<!--app-->', render(url));
  html = html.replace(/<title>.*?<\/title>/, `<title>${esc(m.title)}</title>`);
  html = html.replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(m.description)}$2`);
  html = html.replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(m.title)}$2`);
  html = html.replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${esc(m.title)}$2`);
  // Accueil : le portrait est l'élément LCP, on le demande dès le <head>.
  if (url === '/') {
    html = html.replace('</head>', '    <link rel="preload" as="image" type="image/webp" imagesrcset="/img/portrait-480.webp 480w, /img/portrait-800.webp 800w, /img/portrait-1200.webp 1200w" imagesizes="(min-width: 1024px) 44vw, 100vw" fetchpriority="high" />\n  </head>');
  }
  if (m.canonical) {
    html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${m.canonical}$2`);
    html = html.replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${m.canonical}$2`);
  } else {
    html = html.replace(/\s*<link rel="canonical"[^>]*>/, '').replace('content="index, follow"', 'content="noindex"');
  }
  return html;
}

for (const url of staticPaths) {
  const file = url === '/' ? path.join(dist, 'index.html') : path.join(dist, url, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, page(url));
  console.log('prerendered', url);
}
fs.writeFileSync(path.join(dist, '404.html'), page('/404'));
console.log('prerendered 404');
fs.rmSync(path.resolve('dist-ssr'), { recursive: true, force: true });
