import { jobs } from '../data/profile';

export function Experience() {
  return (
    <section className="band xp" id="esperienza" aria-labelledby="t-xp">
      <div className="wrap">
        <h2 id="t-xp">Esperienza</h2>
        <ol className="rows">
          {jobs.map((j) => (
            <li key={j.role + j.period} className={j.current ? 'now' : undefined}>
              <time>{j.period}</time>
              <div><b>{j.role}</b><span className="soft">{j.place}</span></div>
              <p>{j.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
