import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { featured, jobs, person, research, route, sections } from './profile';

// I test partono dalla cartella del progetto (npm test).
const publicFile = (file: string) => resolve(process.cwd(), 'public', file);

describe('contenuti del portfolio', () => {
  it('ogni file citato esiste in public/', () => {
    const files = [person.photo, person.cv, ...featured.shots.map((s) => s.file)];
    for (const f of files) expect(existsSync(publicFile(f)), f).toBe(true);
  });

  it('i link esterni sono https', () => {
    const links = [...Object.values(person.links), ...featured.links];
    for (const l of links) expect(l.href).toMatch(/^https:\/\//);
  });

  it('il percorso ha cinque tappe con codici distinti', () => {
    expect(route).toHaveLength(5);
    expect(new Set(route.map((s) => s.code)).size).toBe(5);
  });

  it('le esperienze hanno periodo, ruolo e luogo', () => {
    for (const j of jobs) {
      expect(j.period).not.toBe('');
      expect(j.role).not.toBe('');
      expect(j.place).not.toBe('');
    }
  });

  it('le sezioni del menu hanno id unici', () => {
    expect(new Set(sections.map((s) => s.id)).size).toBe(sections.length);
    expect(research.items.length).toBeGreaterThan(0);
  });
});
