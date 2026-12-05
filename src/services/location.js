// Section « Où suis-je ? » : position envoyée par le téléphone (appli OwnTracks, mode HTTP),
// arrondie ici, côté serveur. Seule la position arrondie est gardée (data/location.json) et
// transmise au navigateur : la position exacte n'est jamais écrite ni renvoyée.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const FILE = path.resolve('data/location.json');
const STEP = 200; // taille de la grille d'arrondi, en mètres
const M_PER_DEG = 111320;

export const locationConfigured = () => Boolean(process.env.LOCATION_USER && process.env.LOCATION_PASS);

// Authentification Basic d'OwnTracks, comparée en temps constant.
const digest = (v) => crypto.createHash('sha256').update(String(v)).digest();
export function authorized(header = '') {
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Basic' || !token) return false;
  const given = Buffer.from(token, 'base64').toString('utf8');
  const expected = `${process.env.LOCATION_USER}:${process.env.LOCATION_PASS}`;
  return crypto.timingSafeEqual(digest(given), digest(expected));
}

// Ramène le point au centre de sa case de grille (step mètres de côté).
function snap(lat, lon, step) {
  const dLat = step / M_PER_DEG;
  const sLat = (Math.floor(lat / dLat) + 0.5) * dLat;
  const dLon = step / (M_PER_DEG * Math.cos((sLat * Math.PI) / 180));
  const sLon = (Math.floor(lon / dLon) + 0.5) * dLon;
  return [Number(sLat.toFixed(5)), Number(sLon.toFixed(5))];
}

const distance = (aLat, aLon, bLat, bLon) => {
  const r = (d) => (d * Math.PI) / 180;
  const h = Math.sin(r(bLat - aLat) / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(r(bLon - aLon) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
};

// Zones privées facultatives : LOCATION_PRIVATE="lat,lon,rayon_m,Libellé;…". Dans une zone,
// la position est arrondie à 5 km et le libellé remplace le nom du lieu.
function privateZone(lat, lon) {
  for (const raw of (process.env.LOCATION_PRIVATE || '').split(';')) {
    const [zLat, zLon, radius, ...label] = raw.split(',').map((x) => x.trim());
    if (!zLat || !zLon || !radius) continue;
    if (distance(lat, lon, Number(zLat), Number(zLon)) <= Number(radius)) return label.join(',') || 'Zone privée';
  }
  return null;
}

// Nom du lieu (quartier ou commune, département) via Nominatim, une requête par case au plus.
const places = new Map();
let lastLookup = 0;
async function placeName(lat, lon) {
  const key = `${lat},${lon}`;
  if (places.has(key)) return places.get(key);
  if (Date.now() - lastLookup < 1100) return null; // 1 requête par seconde au plus (règles Nominatim)
  lastLookup = Date.now();
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=14&accept-language=fr&lat=${lat}&lon=${lon}`;
    const res = await fetch(url, {
      headers: { 'User-Agent': process.env.LOCATION_UA || 'portfolio-location/1.0' },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const a = (await res.json()).address || {};
    const local = a.city || a.town || a.village || a.municipality || a.suburb || a.hamlet;
    const area = a.county || a.state_district || a.state;
    const name = [local, area && area !== local ? area : null, a.country_code && a.country_code !== 'fr' ? a.country : null]
      .filter(Boolean).join(', ') || null;
    if (places.size > 500) places.clear();
    places.set(key, name);
    return name;
  } catch {
    return null;
  }
}

let current;
function load() {
  if (current !== undefined) return current;
  try { current = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { current = null; }
  return current;
}

export const getLocation = () => load();

// Abonnés au flux en direct (/api/location/stream) : prévenus à chaque nouvelle position.
const listeners = new Set();
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Vitesse fournie par le téléphone (champ « vel » d'OwnTracks, en km/h), arrondie.
const speedOf = (msg) => {
  const v = Number(msg.vel);
  return Number.isFinite(v) && v >= 0 && v < 1200 ? Math.round(v) : null;
};

// Message OwnTracks : { _type: 'location', lat, lon, acc, tst, vel, … }. Les autres types sont ignorés.
export async function recordLocation(msg) {
  if (!msg || msg._type !== 'location') return false;
  const lat = Number(msg.lat);
  const lon = Number(msg.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return false;
  const at = Number.isFinite(Number(msg.tst)) ? new Date(Number(msg.tst) * 1000) : new Date();
  if (at > Date.now() + 5 * 60 * 1000) return false;
  const prev = load();
  if (prev && new Date(prev.at) >= at) return false; // message en retard (file d'attente du téléphone)

  const zone = privateZone(lat, lon);
  const radius = zone ? 5000 : STEP;
  const [sLat, sLon] = snap(lat, lon, radius);
  const sameCell = prev && prev.lat === sLat && prev.lon === sLon;
  const place = zone || (sameCell && prev.place) || (await placeName(sLat, sLon)) || null;

  // Dans une zone privée, la vitesse n'est pas transmise.
  current = { lat: sLat, lon: sLon, radius, place, speed: zone ? null : speedOf(msg), at: at.toISOString() };
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(current));
  for (const fn of listeners) {
    try { fn(current); } catch { /* abonné déconnecté */ }
  }
  return true;
}
