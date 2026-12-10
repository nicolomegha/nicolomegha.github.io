import { describe, expect, it } from 'vitest';
import { frameAt, keys } from './keyframes';
import { local, stageAt } from './scroll';

describe('tappe dello scroll', () => {
  const tops = [0, 1000, 3000];
  it('vale 0 in cima, cresce dentro ogni sezione e arriva al numero di sezioni in fondo', () => {
    expect(stageAt(0, tops, 4000)).toBe(0);
    expect(stageAt(500, tops, 4000)).toBe(0.5);
    expect(stageAt(2000, tops, 4000)).toBe(1.5);
    expect(stageAt(3500, tops, 4000)).toBe(2.5);
    expect(stageAt(9999, tops, 4000)).toBe(3);
  });
  it('local resta tra 0 e 1', () => {
    expect(local(0.4, 1)).toBe(0);
    expect(local(1.25, 1)).toBe(0.25);
    expect(local(3, 1)).toBe(1);
  });
});

describe('regia del viaggio', () => {
  it('le tappe sono in ordine e coprono tutte le nove sezioni', () => {
    for (let i = 1; i < keys.length; i++) expect(keys[i].s).toBeGreaterThan(keys[i - 1].s);
    expect(keys[0].s).toBe(0);
    expect(keys.at(-1)!.s).toBe(9);
  });
  it('su una tappa restituisce esattamente i suoi valori', () => {
    const k = keys[5];
    const f = frameAt(k.s);
    expect(f.rocket).toEqual(k.rocket);
    expect(f.cam).toEqual(k.cam);
    expect(f.flame).toBe(k.flame);
  });
  it('il razzo è fermo in rampa, acceso al decollo e nascosto mentre cambia posizione', () => {
    expect(frameAt(0).flame).toBe(0);
    expect(frameAt(2.1).flame).toBe(1);
    expect(frameAt(2.8).show).toBe(false);
    expect(frameAt(3.3).show).toBe(true);
  });
  it('il pianeta entra solo dopo il lancio e il razzo finisce in orbita', () => {
    expect(frameAt(1).planet[1]).toBeLessThan(-30);
    expect(frameAt(5.5).orbit).toBe(1);
  });
});
