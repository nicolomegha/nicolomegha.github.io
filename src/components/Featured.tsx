import { useRef, type KeyboardEvent } from 'react';
import { asset } from '../asset';
import { featured } from '../data/profile';

export function Featured() {
  const reel = useRef<HTMLDivElement>(null);
  const move = (dir: 1 | -1) => {
    const el = reel.current;
    const first = el?.querySelector('figure');
    if (!el || !first) return;
    el.scrollBy({ left: dir * (first.getBoundingClientRect().width + 16), behavior: 'smooth' });
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
  };

  return (
    <section className="band" id="progetto" aria-labelledby="t-feat">
      <div className="wrap feat">
        <div>
          <p className="kick">{featured.kicker}</p>
          <h2 id="t-feat">{featured.title}</h2>
          <p className="d">{featured.text}</p>
          <ul className="pts">
            {featured.points.map((p) => <li key={p}>{p}</li>)}
          </ul>
          <ul className="tags">
            {featured.stack.map((t) => <li key={t}>{t}</li>)}
          </ul>
          <div className="acts">
            {featured.links.map((l, i) => (
              <a key={l.href} className={i === 0 ? 'btn main' : 'btn'} href={l.href}>{l.label}</a>
            ))}
          </div>
        </div>
        <div className="shots">
          <div className="reel" ref={reel} tabIndex={0} aria-label="Schermate di FormaAI" onKeyDown={onKey}>
            {featured.shots.map((s) => (
              <figure key={s.file}>
                <img src={asset(s.file)} alt={s.alt} loading="lazy" width={360} height={779} />
                <figcaption>{s.caption}</figcaption>
              </figure>
            ))}
          </div>
          <div className="arrows">
            <button type="button" aria-label="Schermata precedente" onClick={() => move(-1)}>‹</button>
            <button type="button" aria-label="Schermata successiva" onClick={() => move(1)}>›</button>
          </div>
        </div>
      </div>
    </section>
  );
}
