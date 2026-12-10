// La regia del viaggio: per ogni tappa dove stanno razzo, pianeta e camera. Tra due tappe i valori si raccordano.
// Le sezioni sono, in ordine: 0 apertura, 1 conto alla rovescia, 2 lancio, 3 numeri, 4 viaggio, 5 competenze, 6 progetti, 7 esperienza, 8 contatti.

export type Vec = [number, number, number];
export type Key = {
  s: number;
  rocket: Vec; rot: Vec; scale: number; flame: number; show?: boolean;
  planet: Vec; pscale: number; orbit: number;
  cam: Vec; look: Vec;
  pad: number; navy: number; nebula: number;
};
export type Frame = Omit<Key, 's'> & { show: boolean };

const base: Omit<Key, 's'> = {
  rocket: [0, 0, 0], rot: [0, 0, 0], scale: 1, flame: 0,
  planet: [0, -40, -60], pscale: 4, orbit: 0,
  cam: [0, 0, 8.5], look: [0, 0, 0],
  pad: 1, navy: 0, nebula: 0,
};

// Ogni tappa eredita dalla precedente: si scrive solo ciò che cambia.
const steps: Array<Partial<Key> & { s: number }> = [
  { s: 0, cam: [-2.7, 0.4, 9], look: [-2.7, 0.2, 0] },
  { s: 0.6, cam: [-1.6, 0.1, 8.2], look: [-1.6, 0.4, 0] },
  { s: 1, cam: [0, -0.9, 7.4], look: [0, 0.8, 0] },
  { s: 1.6, flame: 0, cam: [0, -1.1, 6.8], look: [0, 0.9, 0] },
  { s: 1.85, flame: 0.35 },
  { s: 2, flame: 1, rocket: [0, 0, 0], cam: [0, -1.2, 7.4], look: [0, 1, 0] },
  { s: 2.3, rocket: [0, 1.4, 0], cam: [0, -0.9, 8], look: [0, 2.2, 0], navy: 0.25 },
  { s: 2.72, rocket: [0, 16, 0], cam: [0, 0, 8.4], look: [0, 4.5, 0], pad: 0.2, navy: 1 },
  { s: 2.74, show: false, pad: 0 },
  { s: 2.86, show: false, rocket: [6.5, -6, -3], rot: [0.25, 0, -0.75], scale: 0.55, cam: [0, 0, 8.4], look: [0, 0, 0] },
  { s: 2.88, show: true },
  { s: 3.3, rocket: [3.5, 0.2, -1.5] },
  { s: 3.85, rocket: [3.4, 0.9, -1.5], navy: 0.85 },
  { s: 4.15, rocket: [5.5, 5, -4], navy: 0.15, nebula: 0.55, planet: [0, -9.5, -12] },
  { s: 4.6, planet: [0, -5, -9], orbit: 0.4, cam: [0, 0.4, 8.4] },
  { s: 5.05, planet: [-3.4, -0.4, -7], pscale: 3, orbit: 1, navy: 0, nebula: 0.5, cam: [0, 0, 8.4] },
  { s: 5.8, planet: [-3.8, -0.2, -7.5] },
  { s: 6.2, planet: [6, 1.8, -15], nebula: 0.35 },
  { s: 7, planet: [4.2, -1.2, -9.5], pscale: 3.4, nebula: 0.6 },
  { s: 7.8, planet: [4, -1.4, -9.5] },
  { s: 8.35, planet: [0, -6.2, -8.5], pscale: 4.6, nebula: 0.85, cam: [0, 0.6, 8.4], look: [0, 0.2, 0] },
  { s: 9, planet: [0, -6, -8.5] },
];

export const keys: Key[] = steps.reduce<Key[]>((acc, st) => {
  const prev = acc.length ? acc[acc.length - 1] : { ...base, s: 0 };
  acc.push({ ...prev, show: st.show ?? (prev.show === false ? false : undefined), ...st });
  return acc;
}, []);

const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixV = (a: Vec, b: Vec, t: number): Vec => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** Lo stato della scena alla tappa s. */
export function frameAt(s: number, list: Key[] = keys): Frame {
  let i = 0;
  while (i < list.length - 2 && s >= list[i + 1].s) i++;
  const a = list[i];
  const b = list[i + 1] ?? a;
  const t = b.s === a.s ? 0 : smooth(Math.min(1, Math.max(0, (s - a.s) / (b.s - a.s))));
  return {
    rocket: mixV(a.rocket, b.rocket, t), rot: mixV(a.rot, b.rot, t), scale: mix(a.scale, b.scale, t),
    flame: mix(a.flame, b.flame, t), show: a.show !== false,
    planet: mixV(a.planet, b.planet, t), pscale: mix(a.pscale, b.pscale, t), orbit: mix(a.orbit, b.orbit, t),
    cam: mixV(a.cam, b.cam, t), look: mixV(a.look, b.look, t),
    pad: mix(a.pad, b.pad, t), navy: mix(a.navy, b.navy, t), nebula: mix(a.nebula, b.nebula, t),
  };
}
