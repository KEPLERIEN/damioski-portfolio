// Section « Où suis-je ? » : dernière position envoyée par mon téléphone (OwnTracks),
// arrondie à 5 km côté serveur. La carte (MapLibre, fonds OpenFreeMap recolorés aux
// couleurs du site) n'est chargée qu'à l'approche de la section.
import { useEffect, useRef, useState } from 'react';

const STALE = 24 * 60 * 60 * 1000;
const LIVE = 10 * 60 * 1000; // au-delà, la vitesse n'a plus de sens et le badge « en direct » s'éteint

// Vitesse lisible : « À l'arrêt » sous 3 km/h, sinon arrondie.
const speedText = (pos, fresh) => {
  if (!fresh || pos.speed == null) return '—';
  return pos.speed < 3 ? 'À l’arrêt' : `${pos.speed} km/h`;
};

const ago = (date, now) => {
  const rtf = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' });
  const s = Math.round((date - now) / 1000);
  if (s > -60) return 'à l’instant'; // y compris si l'horloge du téléphone avance un peu
  const m = Math.round(s / 60);
  if (Math.abs(m) < 60) return rtf.format(m, 'minute');
  const h = Math.round(m / 60);
  if (Math.abs(h) < 24) return rtf.format(h, 'hour');
  return rtf.format(Math.round(h / 24), 'day');
};

export default function WhereAmI() {
  const [state, setState] = useState({ status: 'loading' });
  const [now, setNow] = useState(null);
  const mapEl = useRef(null);
  const mapRef = useRef(null);

  // Position en direct : le serveur pousse chaque nouvelle position (Server-Sent Events).
  // EventSource se reconnecte seul ; sans lui, on relit la position toutes les 30 s.
  useEffect(() => {
    let alive = true;
    const apply = (d) => {
      if (!alive) return;
      setState(d.status === 'ok' ? { status: 'ok', ...d, at: new Date(d.at) } : { status: 'none' });
      setNow(Date.now());
    };
    const fail = () => alive && setState((s) => (s.status === 'ok' ? s : { status: 'error' }));
    const fetchOnce = () => fetch('/api/location', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
      .then(apply, fail);

    let source;
    let poll;
    if ('EventSource' in window) {
      source = new EventSource('/api/location/stream');
      source.onmessage = (e) => { try { apply(JSON.parse(e.data)); } catch { /* message illisible */ } };
      source.onerror = () => { if (source.readyState === EventSource.CLOSED) fetchOnce(); else fail(); };
    } else {
      fetchOnce();
      poll = setInterval(fetchOnce, 30000);
    }
    // Horloge pour « il y a 2 minutes », qui avance même sans nouvelle position.
    const tick = setInterval(() => setNow(Date.now()), 15000);
    return () => { alive = false; source?.close(); clearInterval(poll); clearInterval(tick); };
  }, []);

  // Carte : créée quand la section approche et qu'une position existe, mise à jour ensuite.
  const pos = state.status === 'ok' ? state : null;
  const key = pos ? `${pos.lat},${pos.lon},${pos.radius}` : '';
  useEffect(() => {
    if (!pos || !mapEl.current) return undefined;
    if (mapRef.current) {
      mapRef.current.move(pos);
      return undefined;
    }
    let cancelled = false;
    const io = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const { createMap } = await import('../motion/locationMap.js');
      if (cancelled || !mapEl.current) return;
      mapRef.current = createMap(mapEl.current, pos);
    }, { rootMargin: '600px 0px' });
    io.observe(mapEl.current);
    return () => { cancelled = true; io.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => () => mapRef.current?.destroy(), []);

  const stale = pos && now && now - pos.at > STALE;
  const fresh = pos && now && now - pos.at < LIVE;

  return (
    <section className="where" data-mood="night" id="position" aria-labelledby="where-title">
      <header className="head">
        <p className="label mono" aria-hidden="true">{'{gps}'}</p>
        <h2 id="where-title" className="title">
          <span className="title__a" data-split="lines">Où suis-je</span>
          <span className="title__b" data-split="lines">en ce moment ?</span>
        </h2>
        <p className="where__lead" data-reveal="up">
          Ma position en direct, envoyée par mon téléphone et arrondie à 5 kilomètres avant d’arriver ici.
          La position exacte ne quitte jamais le serveur.
        </p>
      </header>

      <div className="where__board">
        <div className={`where__map${pos ? '' : ' is-empty'}`} ref={mapEl}>
          {!pos && (
            <p className="where__empty">
              {state.status === 'loading' && <span className="mono">Recherche du signal…</span>}
              {state.status === 'none' && 'Pas encore de position partagée.'}
              {state.status === 'error' && 'La position n’est pas disponible pour le moment.'}
            </p>
          )}
        </div>

        <dl className="where__info">
          <div>
            <dt className="mono">Lieu</dt>
            <dd>{pos ? pos.place || 'Position approximative' : '···'}</dd>
          </div>
          <div>
            <dt className="mono">Vitesse</dt>
            <dd className="where__speed">{pos ? speedText(pos, fresh) : '···'}</dd>
          </div>
          <div>
            <dt className="mono">
              Mise à jour
              {fresh && <span className="where__live">en direct</span>}
            </dt>
            <dd>
              {pos && now ? ago(pos.at, now) : '···'}
              {stale && <span className="where__stale mono">dernière position connue</span>}
            </dd>
          </div>
          <div>
            <dt className="mono">Précision</dt>
            <dd>{pos ? `± ${pos.radius >= 1000 ? `${pos.radius / 1000} km` : `${pos.radius} m`}` : '···'}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
