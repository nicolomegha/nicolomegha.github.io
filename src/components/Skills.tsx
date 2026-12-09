import { basics, skills } from '../data/profile';

export function Skills() {
  return (
    <section className="band" id="competenze" aria-labelledby="t-sk">
      <div className="wrap">
        <h2 id="t-sk">Competenze</h2>
        <div className="sk">
          {skills.map((g) => (
            <div key={g.title}>
              <h3>{g.title}</h3>
              <ul>{g.items.map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
          ))}
        </div>
        <p className="base soft">{basics}</p>
      </div>
    </section>
  );
}
