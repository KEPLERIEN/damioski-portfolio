// Carte de la section « Où suis-je ? » : MapLibre + style « dark » d'OpenFreeMap, recoloré
// dans la nuit violette du site, avec la zone approximative en dégradé coucher de soleil.
// Chargé à la demande (import dynamique) : MapLibre ne pèse rien tant qu'on n'approche pas.
import { Map as MapLibre, Marker, NavigationControl, AttributionControl, setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { prefersReducedMotion } from '../engine/env.js';

setWorkerUrl(workerUrl);

const STYLE = 'https://tiles.openfreemap.org/styles/dark';
const ZOOM = 14.2;

const INK = {
  bg: '#0e0620',
  land: '#130928',
  green: '#170c31',
  water: '#1f1046',
  building: '#1b0f38',
  buildingLine: '#26164d',
  minor: '#26164b',
  major: '#352063',
  motorway: '#5b3a99',
  casing: '#2d1a55',
  rail: '#2a1a50',
  border: '#4a3378',
  label: '#b9a9d6',
  road: '#8d7bb0',
  halo: '#0e0620',
};

// Recolore chaque couche du style d'origine (gris) selon son rôle.
function tint(style) {
  for (const l of style.layers) {
    const id = l.id;
    const p = (l.paint ||= {});
    if (l.type === 'background') p['background-color'] = INK.bg;
    else if (l.type === 'raster') p['raster-opacity'] = 0;
    else if (l.type === 'fill') {
      if (id.startsWith('water')) p['fill-color'] = INK.water;
      else if (id.startsWith('building')) { p['fill-color'] = INK.building; p['fill-outline-color'] = INK.buildingLine; }
      else if (/park|wood|grass/.test(id)) p['fill-color'] = INK.green;
      else p['fill-color'] = INK.land;
    } else if (l.type === 'line') {
      let c = INK.minor;
      if (id.startsWith('waterway')) c = INK.water;
      else if (id.startsWith('boundary')) c = INK.border;
      else if (id.startsWith('railway')) c = id.includes('dash') ? INK.bg : INK.rail;
      else if (id.includes('casing')) c = INK.casing;
      else if (id.includes('motorway')) c = INK.motorway;
      else if (id.includes('major') || id.includes('runway')) c = INK.major;
      p['line-color'] = c;
    } else if (l.type === 'symbol') {
      if (!l.layout?.['text-field']) continue;
      // Noms de lieux et d'eau en français quand OpenStreetMap les connaît (« Lac d'Annecy »).
      if (/^(place|water_name)/.test(id)) l.layout['text-field'] = ['coalesce', ['get', 'name:fr'], ['get', 'name']];
      p['text-color'] = id.startsWith('place') ? INK.label : id.startsWith('water') ? '#7a63ad' : INK.road;
      p['text-halo-color'] = INK.halo;
      p['text-halo-width'] = 1.4;
      p['text-halo-blur'] = 0.6;
    }
  }
  return style;
}

// Disque géographique (polygone) de `radius` mètres autour du point.
function disc({ lat, lon, radius }, steps = 72) {
  const ring = [];
  const dLat = radius / 111320;
  const dLon = radius / (111320 * Math.cos((lat * Math.PI) / 180));
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    ring.push([lon + dLon * Math.cos(a), lat + dLat * Math.sin(a)]);
  }
  return { type: 'Feature', geometry: { type: 'Polygon', coordinates: [ring] }, properties: {} };
}

// Zoom pour que la zone tienne confortablement dans la carte.
const zoomFor = (radius) => (radius > 1000 ? 10.4 : ZOOM);

export function createMap(container, pos) {
  const calm = prefersReducedMotion();
  container.classList.add('is-loading');

  const map = new MapLibre({
    container,
    style: STYLE,
    center: [pos.lon, pos.lat],
    zoom: zoomFor(pos.radius),
    minZoom: 4,
    maxZoom: 16,
    attributionControl: false,
    cooperativeGestures: true,
    dragRotate: false,
    pitchWithRotate: false,
    touchPitch: false,
    fadeDuration: calm ? 0 : 300,
    locale: {
      'Map.Title': 'Carte de ma position approximative',
      'Marker.Title': 'Position approximative',
      'NavigationControl.ZoomIn': 'Zoomer',
      'NavigationControl.ZoomOut': 'Dézoomer',
      'AttributionControl.ToggleAttribution': 'Afficher les crédits',
      'CooperativeGesturesHandler.WindowsHelpText': 'Ctrl + molette pour zoomer',
      'CooperativeGesturesHandler.MacHelpText': '⌘ + molette pour zoomer',
      'CooperativeGesturesHandler.MobileHelpText': 'Deux doigts pour déplacer la carte',
    },
    transformStyle: (_prev, next) => tint(structuredClone(next)),
  });
  map.touchZoomRotate.disableRotation();
  map.addControl(new NavigationControl({ showCompass: false }), 'bottom-right');
  map.addControl(new AttributionControl({ compact: true }), 'bottom-left');

  // Repère central : point lumineux avec une onde (douce en mode calme).
  const pin = document.createElement('span');
  pin.className = 'where__pin';
  pin.innerHTML = '<i></i><i></i><b></b>';
  const marker = new Marker({ element: pin }).setLngLat([pos.lon, pos.lat]).addTo(map);

  map.on('load', () => {
    map.addSource('zone', { type: 'geojson', data: disc(pos) });
    map.addLayer({ id: 'zone-glow', type: 'line', source: 'zone', paint: { 'line-color': '#e23d9b', 'line-width': 22, 'line-blur': 18, 'line-opacity': 0.45 } });
    map.addLayer({ id: 'zone-fill', type: 'fill', source: 'zone', paint: { 'fill-color': '#ff8a3d', 'fill-opacity': 0.12 } });
    map.addLayer({ id: 'zone-line', type: 'line', source: 'zone', paint: { 'line-color': '#ff8a3d', 'line-width': 1.5, 'line-dasharray': [2, 2] } });
    container.classList.remove('is-loading');
  });

  return {
    move(next) {
      marker.setLngLat([next.lon, next.lat]);
      map.getSource('zone')?.setData(disc(next));
      const camera = { center: [next.lon, next.lat], zoom: zoomFor(next.radius) };
      if (calm) map.jumpTo(camera);
      else map.easeTo({ ...camera, duration: 1600 });
    },
    destroy() { map.remove(); },
  };
}
