import { describe, expect, it } from 'vitest';
import { isPlaceId, places, seat } from './places';

describe('luoghi della scrivania', () => {
  it('hanno id unici e riconoscibili', () => {
    expect(new Set(places.map((p) => p.id)).size).toBe(places.length);
    for (const p of places) expect(isPlaceId(p.id)).toBe(true);
    expect(isPlaceId('testo')).toBe(false);
  });

  it('ogni vista guarda verso la parete, davanti all oggetto', () => {
    for (const p of places) {
      expect(p.view.pos[2]).toBeGreaterThan(p.view.target[2]);
      expect(p.view.target[2]).toBeGreaterThan(-1.8);
    }
    expect(seat.limits.yaw[0]).toBeLessThan(seat.yaw);
    expect(seat.limits.yaw[1]).toBeGreaterThan(seat.yaw);
  });
});
