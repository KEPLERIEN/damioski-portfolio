import { Link, useRouter } from '../router';
import { site } from '../data/site';

export default function NotFound() {
  const { path } = useRouter();
  return (
    <section className="lost" aria-labelledby="lost-title" data-mood="night">
      <pre className="lost__out mono" aria-label={`traceroute vers ${path} : aucune réponse après le premier saut`}>
{`$ traceroute ${site.host}${path}
 1  portfolio.damioski.de
 2  * * *
 3  * * *
 4  * * *`}
      </pre>
      <h1 id="lost-title" className="lost__title">
        Destination injoignable
      </h1>
      <p className="lost__text" data-reveal="up" data-intro data-delay="0.3">
        Cette adresse ne répond pas. La route commence ailleurs.
      </p>
      <Link href="/" className="btn btn--solid" data-fill data-reveal="up" data-intro data-delay="0.4">
        <span className="btn__fill" aria-hidden="true" />
        <span className="btn__label">Revenir au premier saut</span>
      </Link>
    </section>
  );
}
