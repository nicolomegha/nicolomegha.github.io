import { person, sections } from '../data/profile';
import { hasWebGL } from '../world/webgl';

export function Header() {
  return (
    <header className="nav band">
      <div className="wrap">
        <b>{person.name}</b>
        <nav aria-label="Sezioni">
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`}>{s.label}</a>
          ))}
        </nav>
        {hasWebGL() && <a className="to3d" href="./">Versione 3D</a>}
      </div>
    </header>
  );
}
