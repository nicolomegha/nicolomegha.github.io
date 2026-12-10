import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { person } from './data/profile';

// In jsdom non c'è WebGL (vedi test-setup.ts): l'app mostra il biglietto da visita.
describe('App senza WebGL', () => {
  it('mostra nome, ruolo, email e CV', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: person.name })).toBeInTheDocument();
    expect(screen.getByText(person.role)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: person.email })).toHaveAttribute('href', `mailto:${person.email}`);
    expect(screen.getByRole('link', { name: 'Scarica il CV' })).toHaveAttribute('download');
  });
});
