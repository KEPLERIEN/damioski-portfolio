import { Link } from '../router';
import { cases, hops } from '../data/site';
import Picture from '../components/Picture';
import Film from '../components/Film';
import { WinoaLogo, WinoaDots } from '../components/WinoaBrand';
import { RttbStripe } from '../components/RttbBrand';

// Ambiances de la page : celles du site, ou celles de la marque de l'entreprise (charte Winoa).
const MOODS = {
  default: { dark: 'night', light: 'paper' },
  winoa: { dark: 'winoa', light: 'winoa-light' },
  rttb: { dark: 'rttb', light: 'rttb-light' },
};

export default function Case({ slug }) {
  const c = cases[slug];
  const next = cases[c.next];
  const mood = MOODS[c.brand] || MOODS.default;
  const winoa = c.brand === 'winoa';
  const rttb = c.brand === 'rttb';
  return (
    <article className={`case${c.brand ? ` case--${c.brand}` : ''}`}>
      <header className="case__head" data-mood={mood.dark}>
        {winoa && (
          <div className="case__brand" data-reveal="fade" data-intro>
            <WinoaLogo className="case__logo" eager />
            <WinoaDots className="case__dots" />
          </div>
        )}
        {rttb && (
          <div className="case__brand case__brand--rttb" data-reveal="fade" data-intro>
            <RttbStripe className="case__stripe" />
            <p className="case__regie">Régie des Transports<br />du Territoire de Belfort</p>
          </div>
        )}
        {/* La route en miniature : où se situe ce saut dans le parcours */}
        <ol className="mini-route mono" aria-label={`Saut ${c.hop} sur ${hops.length}`} data-reveal="fade" data-intro>
          {hops.map((h, i) => (
            <li key={h.id} className={i + 1 === c.hop ? 'is-here' : i + 1 < c.hop ? 'is-reached' : ''} aria-hidden="true">
              <span className="mini-route__dot" />
              <span className="mini-route__n">{i + 1}</span>
            </li>
          ))}
        </ol>
        <p className="case__org mono" data-reveal="fade" data-intro data-delay="0.1">
          saut {c.hop}, {c.org}
        </p>
        <h1 className="case__title" data-split="lines" data-intro>{c.title}</h1>
        <p className="case__summary">{c.summary}</p>
        <dl className="case__meta" data-reveal="up" data-intro data-delay="0.4">
          {c.meta.map(([k, v]) => (
            <div key={k}>
              <dt className="mono">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </header>

      {rttb && <RttbStripe className="case__line" />}
      <figure className="case__media" data-anchor="case-media" data-mood={mood.dark}>
        <div className="case__media-frame">
          <Picture {...c.image} sizes="(min-width: 1024px) 80vw, 100vw" eager />
        </div>
      </figure>

      <div className="case__body" data-mood={mood.light}>
        {c.sections.map((s) => (
          <section key={s.heading} className="case__section">
            <h2 className="case__h" data-split="lines">{s.heading}</h2>
            {s.text && <p className="case__p" data-reveal="up">{s.text}</p>}
            {s.list && (
              <ul className="case__list">
                {s.list.map((it) => <li key={it} data-reveal="up">{it}</li>)}
              </ul>
            )}
          </section>
        ))}
        {winoa && (
          <p className="case__signoff" data-reveal="up">
            <WinoaLogo tone="grey" className="case__signoff-logo" />
          </p>
        )}
        {rttb && (
          <p className="case__signoff case__signoff--rttb" data-reveal="up">
            <RttbStripe className="case__signoff-stripe" />
            <span className="mono">Régie des Transports du Territoire de Belfort, réseau Optymo</span>
          </p>
        )}
      </div>

      {c.film && (
        <section className="case__film" data-mood={mood.dark} aria-label="Film">
          <Film {...c.film} />
        </section>
      )}

      <nav className="case__next" aria-label="Études de cas" data-mood={mood.light}>
        <Link href={`/parcours/${next.slug}`} className="next">
          <span className="next__label mono">saut {next.hop}, étude suivante</span>
          <span className="next__title">
            {next.org}
            <span className="next__arrow" aria-hidden="true">→</span>
          </span>
        </Link>
        <Link href="/#parcours" className="arrow-link">
          <span className="arrow-link__a arrow-link__a--back" aria-hidden="true">←</span> Revenir à la route
        </Link>
      </nav>
    </article>
  );
}
