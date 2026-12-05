import { useEffect, useState } from 'react';
import { site } from '../data/site';
import Mark from './Mark';

const empty = { name: '', email: '', message: '' };

export default function Footer() {
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [error, setError] = useState('');

  // La section « Quand suis-je disponible ? » pré-remplit le message avec le jour choisi.
  useEffect(() => {
    const prefill = (e) => {
      setForm((f) => ({ ...f, message: e.detail }));
      setStatus('idle');
      setTimeout(() => document.getElementById('f-name')?.focus({ preventScroll: true }), 900);
    };
    window.addEventListener('contact:prefill', prefill);
    return () => window.removeEventListener('contact:prefill', prefill);
  }, []);

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    setError('');
    try {
      const res = await fetch('/api/sendMail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Le message n’est pas parti.');
      setStatus('sent');
      setForm(empty);
    } catch (err) {
      setStatus('error');
      setError(`${err.message} Vous pouvez écrire directement à ${site.email}.`);
    }
  };

  const year = 2026;

  return (
    <footer className="contact" id="contact" aria-labelledby="contact-title" data-anchor="contact" data-mood="noir">
      <div className="contact__head">
        <p className="label mono" aria-hidden="true">{'{contact}'}</p>
        <h2 id="contact-title" className="title contact__title">
          <span className="title__a">Parlons</span>
          <span className="title__b">réseau.</span>
        </h2>
        <p className="contact__lead">
          Une alternance, un poste, une question sur un réseau : je réponds sous quelques jours.
        </p>
        <a className="contact__email" href={`mailto:${site.email}`}>
          <span className="contact__email-text">{site.email}</span>
          <span className="contact__arrow" aria-hidden="true">↗</span>
        </a>
      </div>

      <form className="form" onSubmit={submit} noValidate={false}>
        <div className="form__row">
          <label htmlFor="f-name">Nom</label>
          <input id="f-name" name="name" type="text" autoComplete="name" required value={form.name} onChange={change} disabled={status === 'sending'} />
        </div>
        <div className="form__row">
          <label htmlFor="f-email">Email</label>
          <input id="f-email" name="email" type="email" autoComplete="email" required value={form.email} onChange={change} disabled={status === 'sending'} />
        </div>
        <div className="form__row">
          <label htmlFor="f-message">Message</label>
          <textarea id="f-message" name="message" rows="4" required value={form.message} onChange={change} disabled={status === 'sending'} />
        </div>
        <div className="form__foot">
          <button type="submit" className="btn btn--solid" data-fill disabled={status === 'sending'}>
            <span className="btn__fill" aria-hidden="true" />
            <span className="btn__label">{status === 'sending' ? 'Envoi…' : 'Envoyer le message'}</span>
          </button>
          <p className="form__status mono" role="status" aria-live="polite">
            {status === 'sent' && 'Message reçu. Réponse sous quelques jours.'}
            {status === 'error' && error}
          </p>
        </div>
      </form>

      <div className="contact__base">
        <p className="contact__brand">
          <Mark id="mark-foot" className="contact__mark" />
          <span>DAMIOSKI <span className="mono">· {site.host}</span></span>
        </p>
        <ul className="contact__socials">
          {site.socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>
            </li>
          ))}
        </ul>
        <p className="contact__small mono">
          © {year} {site.signature}, alias {site.handle}. Composé en Geist et Geist Mono.
        </p>
      </div>
    </footer>
  );
}
