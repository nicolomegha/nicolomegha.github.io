import { asset } from '../asset';
import { person } from '../data/profile';

export function Hero() {
  return (
    <section className="band hero-band">
      <div className="wrap hero">
        <div>
          <h1>{person.name}</h1>
          <p className="role">{person.role}</p>
          <p className="lead">{person.lead}</p>
          <div className="facts">
            {person.facts.map((f) => <span key={f}>{f}</span>)}
          </div>
        </div>
        <div className="side">
          <img src={asset(person.photo)} alt={`Foto di ${person.name}`} width={168} height={168} />
          <div className="acts">
            <a className="btn main" href="#contatti">Contattami</a>
            <a className="btn" href={person.links.github.href}>GitHub</a>
            <a className="btn" href={person.links.linkedin.href}>LinkedIn</a>
            <a className="btn" href={asset(person.cv)} download>Scarica il CV</a>
          </div>
        </div>
      </div>
    </section>
  );
}
