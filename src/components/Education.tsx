import { courses, degrees, languages } from '../data/profile';

export function Education() {
  return (
    <section className="band edu" id="formazione" aria-labelledby="t-edu">
      <div className="wrap">
        <h2 id="t-edu">Formazione</h2>
        <div className="grid">
          {degrees.map((d) => (
            <div key={d.title}>
              <span className="big">{d.grade}</span>
              <b>{d.title}</b>
              <span className="soft">{d.place}</span>
            </div>
          ))}
          <div>
            <b>Corsi e certificazioni</b>
            <ul>{courses.map((c) => <li key={c}>{c}</li>)}</ul>
            <b className="gap">Lingue</b>
            <span>{languages}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
