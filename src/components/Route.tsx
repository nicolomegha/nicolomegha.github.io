import { route } from '../data/profile';

export function Route() {
  return (
    <section className="band route" aria-labelledby="t-route">
      <div className="wrap">
        <h2 id="t-route">Come porto un'idea fino al rilascio</h2>
        <div className="track">
          <div className="rail" aria-hidden="true" />
          <div className="tok" aria-hidden="true" />
          <ol className="stops">
            {route.map((s) => (
              <li key={s.code}>
                <span className="dot">{s.code}</span>
                <b>{s.title}</b>
                <small>{s.tools}</small>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
