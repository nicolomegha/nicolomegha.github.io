import { useState } from 'react';
import { contact, person } from '../data/profile';

export function Contact() {
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied('ok');
    } catch {
      setCopied('fail');
    }
    setTimeout(() => setCopied('idle'), 2000);
  };

  return (
    <>
      <section className="band ct" id="contatti" aria-labelledby="t-ct">
        <div className="wrap">
          <div>
            <h2 id="t-ct">{contact.title}</h2>
            <p>{contact.text}</p>
          </div>
          <div className="list">
            <div className="row">
              <span>Email</span>
              <a href={`mailto:${person.email}`}>{person.email}</a>
              <button className="btn" type="button" onClick={copy}>
                {copied === 'ok' ? 'Copiata' : copied === 'fail' ? 'Copia a mano' : 'Copia'}
              </button>
            </div>
            <div className="row"><span>LinkedIn</span><a href={person.links.linkedin.href}>{person.links.linkedin.label}</a></div>
            <div className="row"><span>GitHub</span><a href={person.links.github.href}>{person.links.github.label}</a></div>
            <div className="row"><span>Zona</span><strong>{person.area}</strong></div>
          </div>
        </div>
      </section>
      <footer>
        <span>© {new Date().getFullYear()} {person.name}</span>
        <span className="soft">{person.role} · Lecce</span>
      </footer>
    </>
  );
}
