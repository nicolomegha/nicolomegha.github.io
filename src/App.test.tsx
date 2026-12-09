import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { person, sections } from './data/profile';

describe('App', () => {
  it('mostra nome, ruolo e tutte le sezioni del menu', () => {
    const { container } = render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: person.name })).toBeInTheDocument();
    expect(screen.getByText(person.role, { selector: '.role' })).toBeInTheDocument();
    for (const s of sections) {
      expect(screen.getByRole('link', { name: s.label })).toHaveAttribute('href', `#${s.id}`);
      expect(container.querySelector(`#${s.id}`), s.id).not.toBeNull();
    }
  });

  it('offre il CV da scaricare e il contatto email', () => {
    render(<App />);
    expect(screen.getByRole('link', { name: 'Scarica il CV' })).toHaveAttribute('download');
    expect(screen.getByRole('link', { name: person.email })).toHaveAttribute('href', `mailto:${person.email}`);
  });
});
