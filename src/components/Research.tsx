import { research } from '../data/profile';

export function Research() {
  return (
    <section className="band rd" id="ricerca" aria-labelledby="t-rd">
      <div className="wrap">
        <div className="head">
          <h2 id="t-rd">{research.title}</h2>
          <p className="soft">{research.intro}</p>
        </div>
        <div className="cards">
          {research.items.map((r) => (
            <article className="card" key={r.title}>
              <p className="who">{r.area}</p>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
              <ul className="tags">{r.tags.map((t) => <li key={t}>{t}</li>)}</ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
