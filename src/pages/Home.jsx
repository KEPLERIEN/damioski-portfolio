import { Link } from '../router';
import { site, hops, sideJobs, soft, skills, netzwerk, numbers, tools, cases } from '../data/site';
import Availability from '../components/Availability';
import WhereAmI from '../components/WhereAmI';
import Picture from '../components/Picture';
import Mark from '../components/Mark';
import SkillVisual from '../components/SkillVisual';
import { WinoaLogo } from '../components/WinoaBrand';
import { RttbStripe, RttbLogo } from '../components/RttbBrand';

// Couleur d'une lettre le long du coucher de soleil (violet → rose → orange).
const STOPS = [[176, 124, 255], [255, 95, 162], [255, 138, 61]];
function sunsetAt(t) {
  const seg = t < 0.5 ? 0 : 1;
  const k = t < 0.5 ? t * 2 : (t - 0.5) * 2;
  const [a, b] = [STOPS[seg], STOPS[seg + 1]];
  return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * k)).join(' ')})`;
}

// Titre de section en deux tons (ligne pleine, puis ligne estompée), façon affiche.
function Title({ id, a, b }) {
  return (
    <h2 id={id} className="title">
      <span className="title__a" data-split="lines">{a}</span>
      <span className="title__b" data-split="lines">{b}</span>
    </h2>
  );
}

const Label = ({ children }) => <p className="label mono" aria-hidden="true">{`{${children}}`}</p>;
const pad = (n) => String(n).padStart(2, '0');

export default function Home() {
  const caseList = [cases.winoa, cases.rttb];
  return (
    <>
      {/* HERO : nuit violette, le nom en très grand, le portrait plein cadre */}
      <section className="hero" data-mood="night" data-anchor="hero" aria-labelledby="hero-title">
        <figure className="hero__portrait">
          <Picture
            name="portrait"
            widths={[480, 800, 1200]}
            w={1200}
            h={1500}
            sizes="(min-width: 1024px) 44vw, 100vw"
            alt="Portrait d'Enzo DELHAYE WOLFF, bras croisés devant une haie, en fin de journée"
            eager
          />
        </figure>

        <p className="hero__cmd mono">
          <span className="prompt" aria-hidden="true">$</span> traceroute {site.host}
          <span className="caret" aria-hidden="true" />
        </p>

        <h1 id="hero-title" className="hero__name">
          <span className="hero__line">{site.first}</span>
          <span className="hero__line hero__line--flip">
            <span className="sr-only">{site.last[0]}</span>
            <span className="flip" aria-hidden="true" data-flip>
              {[...site.last[0]].map((ch, i, all) => (
                <span key={i} className="flip__ch" style={{ color: sunsetAt(i / (all.length - 1)) }}>
                  <span>{ch}</span>
                  <span>{ch}</span>
                </span>
              ))}
            </span>
          </span>
          <span className="hero__line">
            {site.last[1]}
            <Mark id="mark-hero" className="hero__mark" />
          </span>
        </h1>

        <div className="hero__side">
          <p className="hero__lead">
            {site.role}, en alternance chez {site.now.org} depuis {site.now.since}. Le reste du temps, je fais tourner{' '}
            <a href="#netzwerk" className="hero__netz">DAMIOSKI NETZWERK</a>.
          </p>
          <div className="hero__actions" data-reveal="up" data-intro data-delay="0.3">
            <a className="btn btn--solid" href="#contact" data-fill>
              <span className="btn__fill" aria-hidden="true" />
              <span className="btn__label">Écrire à Enzo</span>
            </a>
            <a className="arrow-link" href="#parcours">
              Suivre la route <span className="arrow-link__a" aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
      </section>

      {/* QUI JE SUIS : papier clair, la phrase se remplit au fil du scroll */}
      <section className="about" data-mood="paper" id="profil" aria-labelledby="about-title">
        <div className="about__pin" data-anchor="about">
          <Label>qui je suis</Label>
          <h2 id="about-title" className="about__statement" data-chars>
            L’admin réseau qui relie les bureaux, l’usine et son propre homelab.
          </h2>
          <p className="about__text" data-reveal="up">{site.intro}</p>
        </div>

        <div className="marquee">
          <p className="sr-only">Outils du quotidien : {tools.join(', ')}.</p>
          <ul className="marquee__track" aria-hidden="true">
            {[0, 1].map((k) =>
              tools.map((t) => (
                <li key={`${k}-${t}`} className="marquee__item">
                  {t}
                  <Mark id={`mk-${k}-${t.replace(/\W/g, '')}`} className="marquee__sep" />
                </li>
              )),
            )}
          </ul>
        </div>

        <div className="soft">
          <h3 className="soft__title">Hors du terminal</h3>
          <dl className="soft__list">
            {soft.map((s, i) => (
              <div key={s.name} className="soft__item" data-reveal="up" data-delay={i * 0.06}>
                <dt><span className="mono" aria-hidden="true">({pad(i + 1)})</span> {s.name}</dt>
                <dd>{s.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* COMPÉTENCES : noir, grandes cartes qui s'empilent */}
      <section className="skills-section" data-mood="noir" id="competences" aria-labelledby="skills-title">
        <header className="head">
          <Label>compétences</Label>
          <Title id="skills-title" a="Tout ce qu’un" b="réseau demande" />
        </header>

        <ol className="skills">
          {skills.map((s, i) => (
            <li key={s.id} className="skill" style={{ '--i': i }} data-skill>
              <article className="skill__card">
                <div className="skill__copy">
                  <p className="skill__osi mono">{s.osi}</p>
                  <h3 className="skill__title">{s.title}</h3>
                  <p className="skill__text">{s.text}</p>
                  <div className="skill__list">
                    <span className="skill__n mono" aria-hidden="true">({pad(i + 1)})</span>
                    <ul>
                      {s.items.map((it) => <li key={it}>{it}</li>)}
                    </ul>
                  </div>
                </div>
                <SkillVisual kind={s.visual} />
                <span className="skill__shade" aria-hidden="true" />
              </article>
            </li>
          ))}
        </ol>
      </section>

      {/* CHIFFRES */}
      <section className="numbers" data-mood="noir" aria-labelledby="numbers-title">
        <header className="head">
          <Label>en chiffres</Label>
          <Title id="numbers-title" a="La route," b="en chiffres" />
        </header>
        <ul className="numbers__list">
          {numbers.map((n) => (
            <li key={n.label} className="number">
              <span className="number__value" data-count={n.value}>{pad(n.value)}</span>
              <span className="number__label">{n.label}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* DAMIOSKI NETZWERK : le homelab, aux couleurs de sa marque */}
      <section className="netz" data-mood="netz" id="netzwerk" aria-labelledby="netz-title" data-anchor="netz">
        <div className="netz__glow" aria-hidden="true" />
        <header className="netz__head">
          <Label>homelab</Label>
          <h2 id="netz-title" className="netz__brand">
            <Mark id="mark-netz" className="netz__mark" />
            <span className="netz__word">
              <span className="netz__damioski">DAMIOSKI</span>
              <span className="netz__netzwerk">NETZWERK</span>
            </span>
          </h2>
          <p className="netz__lead" data-reveal="up">{netzwerk.lead}</p>
        </header>

        <ul className="services">
          {netzwerk.services.map((s, i) => (
            <li key={s.id} className="service" data-reveal="up" data-delay={i * 0.08}>
              <p className="service__tag mono">
                <span aria-hidden="true">({pad(i + 1)})</span> {s.tag}
              </p>
              <div className="service__logo">
                {s.logo ? (
                  <img src={`/img/netzwerk/${s.logo}-dark.svg`} alt={s.name} width={s.w} height={s.h} loading="lazy" />
                ) : (
                  <span className="service__lockup" role="img" aria-label={s.name}>
                    <Mark id={`mark-${s.id}`} className="service__mark" />
                    <span className="service__words">
                      <b>DAMIOSKI</b>
                      <i>WEBMAIL</i>
                    </span>
                  </span>
                )}
              </div>
              <p className="service__text">{s.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* PARCOURS : papier, études de cas en grandes cartes, puis la route complète */}
      <section className="route-section" data-mood="paper" id="parcours" aria-labelledby="route-title">
        <header className="head">
          <Label>parcours</Label>
          <Title id="route-title" a="La route," b="du bac à aujourd’hui" />
        </header>

        <ul className="works">
          {caseList.map((c) => (
            <li key={c.slug} className={`work${c.brand ? ` work--${c.brand}` : ''}`} data-reveal="up">
              <Link href={`/parcours/${c.slug}`} className="work__link">
                <div className="work__media">
                  <Picture {...c.image} sizes="(min-width: 1024px) 46vw, 100vw" />
                  {c.brand === 'winoa' && (
                    <span className="work__brand" aria-hidden="true">
                      <WinoaLogo className="work__logo" />
                    </span>
                  )}
                  {c.brand === 'rttb' && (
                    <>
                      <span className="work__brand work__brand--rttb" aria-hidden="true">
                        <RttbLogo className="work__logo work__logo--rttb" />
                      </span>
                      <RttbStripe className="work__stripe" />
                    </>
                  )}
                </div>
                <div className="work__meta">
                  <span className="work__org">{c.org}</span>
                  <span className="work__tags mono">
                    {c.meta[1][1].split(',')[0]} <span aria-hidden="true">•</span> {c.hop === 5 ? '2026' : '2023'}
                  </span>
                </div>
                <span className="work__title">{c.title}</span>
                <span className="work__cta mono">
                  Lire l’étude de cas <span className="work__arrow" aria-hidden="true">→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <ol className="hops">
          {hops.map((h, i) => {
            const inner = (
              <>
                <span className="hop__n mono">({pad(i + 1)})</span>
                <span className="hop__title">{h.title}</span>
                <span className="hop__where">{h.where}, {h.city}</span>
                <span className="hop__meta mono">{h.meta}</span>
                <span className="hop__kind mono">{h.kind}</span>
              </>
            );
            return (
              <li key={h.id} className={`hop${h.current ? ' hop--current' : ''}${h.case ? ' hop--case' : ''}${h.id === 'winoa' ? ' hop--winoa' : ''}${h.id === 'rttb' ? ' hop--rttb' : ''}`} data-reveal="up">
                {h.case ? (
                  <Link href={`/parcours/${h.case}`} className="hop__row">{inner}</Link>
                ) : (
                  <div className="hop__row">{inner}</div>
                )}
              </li>
            );
          })}
        </ol>

        {/* À côté des études : le commerce et le premier stage, plus discrets que la route */}
        <div className="side">
          <header className="side__head">
            <h3 className="side__title">À côté des études</h3>
            <p className="side__lead" data-reveal="up">
              En parallèle du lycée puis du BTS, des années de vente et de service client : le relationnel que j’apporte aujourd’hui aux utilisateurs.
            </p>
          </header>
          <ul className="side__list">
            {sideJobs.map((j) => (
              <li key={j.id} className="side__item" data-reveal="up">
                <p className="side__meta mono">
                  <span>{j.dates}</span>
                  <span className="side__sector">{j.sector}</span>
                </p>
                <h4 className="side__job">{j.title}</h4>
                <p className="side__org">{j.org}, {j.city}</p>
                <p className="side__text">{j.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* DISPONIBILITÉS : les créneaux libres, lus dans le calendrier Nextcloud (CalDAV) */}
      <Availability />

      {/* POSITION : dernière position du téléphone (OwnTracks), arrondie à 200 m côté serveur */}
      <WhereAmI />
    </>
  );
}
