import { person, sections } from '../data/profile';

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
      </div>
    </header>
  );
}
