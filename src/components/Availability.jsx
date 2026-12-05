// « Quand suis-je disponible ? » : les deux prochaines semaines ouvrées, d'après les plages
// occupées de l'agenda Nextcloud (route /api/availability, CalDAV côté serveur). Aucune
// information sur les rendez-vous n'arrive ici : seulement des débuts et des fins.
// Les jours se calculent au montage (le HTML pré-rendu ne connaît pas la date du visiteur).
import { useEffect, useState } from 'react';
import { scrollToTarget } from '../engine';

const TZ = 'Europe/Paris';
const OPEN = 8; // journée affichée : 8 h → 19 h, heure de Paris
const CLOSE = 19;
const COUNT = 10; // jours ouvrés affichés
const MIN_SLOT = 30 * 60e3; // un créneau libre de moins de 30 min ne compte pas

// Décalage de Paris par rapport à UTC (en minutes) à un instant donné
function offset(date) {
  const name = new Intl.DateTimeFormat('en-US', { timeZone: TZ, timeZoneName: 'longOffset' })
    .formatToParts(date).find((p) => p.type === 'timeZoneName').value; // « GMT+01:00 »
  const m = /([+-])(\d{2}):?(\d{2})?/.exec(name);
  return m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] || 0)) : 0;
}
// Instant correspondant à « y-m-d à h heures, heure de Paris »
function paris(y, m, d, h) {
  const guess = Date.UTC(y, m - 1, d, h);
  return new Date(guess - offset(new Date(guess)) * 60e3);
}
function parisParts(date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short' })
    .formatToParts(date).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, wd: p.weekday };
}
const fmt = (opts) => new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, ...opts });
// « 8 h », « 14 h 30 » (certains navigateurs écrivent « 08:00 » en français)
const hour = (d) => {
  const p = Object.fromEntries(fmt({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, x.value]));
  return `${Number(p.hour)} h${p.minute === '00' ? '' : ` ${p.minute}`}`;
};

// Les COUNT prochains jours ouvrés, avec leurs plages libres et occupées dans la journée
function buildDays(busy, calendars, now = new Date()) {
  const ranges = busy.map(([s, e, k]) => [new Date(s), new Date(e), calendars[k] || { name: 'Agenda', color: '#b07cff' }]);
  const days = [];
  let { y, m, d } = parisParts(now);
  for (let i = 0; days.length < COUNT && i < 30; i++) {
    const noon = paris(y, m, d + i, 12);
    const p = parisParts(noon);
    if (p.wd !== 'Sat' && p.wd !== 'Sun') {
      const open = paris(p.y, p.m, p.d, OPEN);
      const close = paris(p.y, p.m, p.d, CLOSE);
      const start = new Date(Math.max(open, now)); // aujourd'hui : les heures passées ne comptent plus
      const blocks = ranges
        .filter(([s, e]) => s < close && e > open)
        .map(([s, e, cal]) => [new Date(Math.max(s, open)), new Date(Math.min(e, close)), cal, s, e]);
      const free = [];
      let cursor = start;
      for (const [s, e] of blocks.sort((a, b) => a[0] - b[0])) {
        if (s - cursor >= MIN_SLOT) free.push([cursor, s]);
        if (e > cursor) cursor = e;
      }
      if (close - cursor >= MIN_SLOT) free.push([cursor, close]);
      const span = close - open;
      days.push({
        key: `${p.y}-${p.m}-${p.d}`,
        date: noon,
        past: start >= close,
        free,
        whole: free.length === 1 && free[0][0] <= open && free[0][1] >= close,
        blocks: blocks.map(([s, e, cal, s0, e0]) => ({
          top: ((s - open) / span) * 100,
          height: ((e - s) / span) * 100,
          cal,
          label: `${hour(s0)} – ${hour(e0)}`,
        })),
        elapsed: Math.min(100, Math.max(0, ((start - open) / span) * 100)),
      });
    }
  }
  return days;
}

function freeText(day) {
  if (day.past) return 'journée terminée';
  if (!day.free.length) return 'complet';
  if (day.whole) return 'libre toute la journée';
  return day.free.map(([s, e]) => `${hour(s)} – ${hour(e)}`).join(', ');
}

export default function Availability() {
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    let alive = true;
    fetch('/api/availability')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
      .then((data) => alive && setState({ status: 'ok', days: buildDays(data.busy, data.calendars || []), calendars: data.calendars || [], updated: new Date(data.updated) }))
      .catch(() => alive && setState({ status: 'error' }));
    return () => { alive = false; };
  }, []);

  // Pré-remplit le formulaire de contact avec le jour choisi, puis y descend.
  const propose = (day) => {
    const label = fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(day.date);
    window.dispatchEvent(new CustomEvent('contact:prefill', {
      detail: `Bonjour Enzo, seriez-vous disponible le ${label} (${freeText(day)}) pour un échange ?`,
    }));
    scrollToTarget('#contact');
  };

  return (
    <section className="avail" data-mood="night" id="disponibilites" aria-labelledby="avail-title">
      <header className="head">
        <p className="label mono" aria-hidden="true">{'{agenda}'}</p>
        <h2 id="avail-title" className="title">
          <span className="title__a" data-split="lines">Quand suis-je</span>
          <span className="title__b" data-split="lines">disponible ?</span>
        </h2>
        <p className="avail__lead" data-reveal="up">
          Les deux prochaines semaines, lues en direct dans mon agenda Nextcloud. Seules les plages occupées
          sortent de l’agenda, jamais le contenu des rendez-vous. Choisissez un jour libre pour me le proposer.
        </p>
      </header>

      <div className="avail__board" aria-busy={state.status === 'loading'}>
        {state.status === 'error' && (
          <p className="avail__error">
            L’agenda n’est pas joignable pour le moment. <a href="#contact">Écrivez-moi</a>, je réponds vite.
          </p>
        )}

        <div className="avail__scale mono" aria-hidden="true">
          {[OPEN, 12, 16, CLOSE].map((h) => (
            <span key={h} style={{ top: `${((h - OPEN) / (CLOSE - OPEN)) * 100}%` }}>{h} h</span>
          ))}
        </div>

        <ol className={`avail__days${state.status !== 'ok' ? ' is-placeholder' : ''}`}>
          {state.status === 'ok'
            ? state.days.map((day) => {
              const open = !day.past && day.free.length > 0;
              return (
                <li key={day.key} className={`avail__day${open ? ' is-open' : ''}${day.past ? ' is-past' : ''}`}>
                  <p className="avail__date">
                    <span className="mono">{fmt({ weekday: 'short' }).format(day.date)}</span>
                    <b>{fmt({ day: 'numeric' }).format(day.date)}</b>
                    <span className="mono">{fmt({ month: 'short' }).format(day.date)}</span>
                  </p>
                  <div className="avail__bar" aria-hidden="true">
                    {day.elapsed > 0 && <span className="avail__elapsed" style={{ height: `${day.elapsed}%` }} />}
                    {day.blocks.map((b, i) => (
                      <span
                        key={i}
                        className={`avail__busy${b.top > 70 ? ' is-low' : ''}`}
                        style={{ top: `${b.top}%`, height: `${b.height}%`, '--cal': b.cal.color }}
                      >
                        <span className="avail__tip mono">
                          <b>{b.cal.name}</b>
                          {b.label}
                        </span>
                      </span>
                    ))}
                  </div>
                  <p className="avail__free">
                    <span className="sr-only">{fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(day.date)} : </span>
                    {freeText(day)}
                  </p>
                  {open && (
                    <button type="button" className="avail__pick mono" onClick={() => propose(day)}>
                      Proposer<span className="sr-only"> le {fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(day.date)}</span>
                      <span className="avail__arrow" aria-hidden="true"> →</span>
                    </button>
                  )}
                </li>
              );
            })
            : Array.from({ length: COUNT }, (_, i) => (
              <li key={i} className="avail__day" aria-hidden="true">
                <p className="avail__date"><span className="mono">···</span><b>··</b><span className="mono">···</span></p>
                <div className="avail__bar" />
                <p className="avail__free">{state.status === 'loading' ? 'chargement' : '—'}</p>
              </li>
            ))}
        </ol>

        <p className="avail__legend mono">
          <span><i className="avail__key avail__key--free" aria-hidden="true" /> libre</span>
          {state.status === 'ok' && state.calendars.length > 0
            ? state.calendars.map((c) => (
              <span key={c.name}><i className="avail__key avail__key--busy" style={{ '--cal': c.color }} aria-hidden="true" /> {c.name}</span>
            ))
            : <span><i className="avail__key avail__key--busy" aria-hidden="true" /> occupé</span>}
          <span>heure de Paris, du lundi au vendredi</span>
          {state.status === 'ok' && <span>mis à jour à {hour(state.updated)}</span>}
        </p>
        {state.status === 'loading' && <p className="sr-only" role="status">Chargement des disponibilités…</p>}
      </div>
    </section>
  );
}
