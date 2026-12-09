import { asset } from '../asset';
import { basics, contact, courses, degrees, featured, jobs, languages, person, research, skills } from '../data/profile';
import type { PlaceId } from '../world/places';

// Il contenuto che si apre quando si clicca un oggetto della scrivania.
export function PanelContent({ id }: { id: PlaceId }) {
  switch (id) {
    case 'progetto':
      return (
        <>
          <p className="kick">{featured.kicker}</p>
          <h2>{featured.title}</h2>
          <p>{featured.text}</p>
          <ul className="pts">{featured.points.map((p) => <li key={p}>{p}</li>)}</ul>
          <ul className="tags">{featured.stack.map((t) => <li key={t}>{t}</li>)}</ul>
          <div className="acts">{featured.links.map((l) => <a key={l.href} className="btn main" href={l.href}>{l.label}</a>)}</div>
        </>
      );
    case 'schermate':
      return (
        <>
          <p className="kick">FormaAI</p>
          <h2>L'app sul telefono</h2>
          <div className="mini-reel" tabIndex={0} aria-label="Schermate di FormaAI">
            {featured.shots.map((s) => (
              <figure key={s.file}><img src={asset(s.file)} alt={s.alt} loading="lazy" width={360} height={779} /><figcaption>{s.caption}</figcaption></figure>
            ))}
          </div>
        </>
      );
    case 'ricerca':
      return (
        <>
          <p className="kick">Prisma S.r.l. · R&amp;D</p>
          <h2>{research.title}</h2>
          <p>{research.intro}</p>
          {research.items.map((r) => (
            <article className="pcard" key={r.title}>
              <p className="soft small">{r.area}</p>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
              <ul className="tags">{r.tags.map((t) => <li key={t}>{t}</li>)}</ul>
            </article>
          ))}
        </>
      );
    case 'esperienza':
      return (
        <>
          <h2>Esperienza</h2>
          <ol className="plist">
            {jobs.map((j) => (
              <li key={j.role + j.period} className={j.current ? 'now' : undefined}>
                <time>{j.period}</time>
                <b>{j.role}</b>
                <span className="soft">{j.place}</span>
                <p>{j.text}</p>
              </li>
            ))}
          </ol>
        </>
      );
    case 'competenze':
      return (
        <>
          <h2>Competenze</h2>
          <div className="pskills">
            {skills.map((g) => (
              <div key={g.title}><h3>{g.title}</h3><ul>{g.items.map((i) => <li key={i}>{i}</li>)}</ul></div>
            ))}
          </div>
          <p className="soft small">{basics}</p>
        </>
      );
    case 'formazione':
      return (
        <>
          <h2>Formazione</h2>
          {degrees.map((d) => (
            <div className="pdeg" key={d.title}><span className="big">{d.grade}</span><b>{d.title}</b><span className="soft">{d.place}</span></div>
          ))}
          <h3>Corsi e certificazioni</h3>
          <ul>{courses.map((c) => <li key={c}>{c}</li>)}</ul>
          <h3>Lingue</h3>
          <p>{languages}</p>
        </>
      );
    case 'contatti':
      return (
        <>
          <h2>{contact.title}</h2>
          <p>{contact.text}</p>
          <dl className="pct">
            <dt>Email</dt><dd><a href={`mailto:${person.email}`}>{person.email}</a></dd>
            <dt>LinkedIn</dt><dd><a href={person.links.linkedin.href}>{person.links.linkedin.label}</a></dd>
            <dt>GitHub</dt><dd><a href={person.links.github.href}>{person.links.github.label}</a></dd>
            <dt>Zona</dt><dd>{person.area}</dd>
          </dl>
          <div className="acts"><a className="btn main" href={asset(person.cv)} download>Scarica il CV</a></div>
        </>
      );
  }
}
