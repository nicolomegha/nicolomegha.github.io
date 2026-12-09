import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { person } from '../data/profile';
import { places } from '../world/places';
import { PanelContent } from './Panel';

describe('pannelli della scrivania', () => {
  it.each(places.map((p) => p.id))('il pannello %s ha un titolo', (id) => {
    render(<PanelContent id={id} />);
    expect(screen.getAllByRole('heading', { level: 2 }).length).toBeGreaterThan(0);
  });

  it('il pannello contatti mostra email e CV', () => {
    render(<PanelContent id="contatti" />);
    expect(screen.getByRole('link', { name: person.email })).toHaveAttribute('href', `mailto:${person.email}`);
    expect(screen.getByRole('link', { name: 'Scarica il CV' })).toHaveAttribute('download');
  });
});
