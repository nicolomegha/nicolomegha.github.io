// La regia del viaggio "dal commit al deploy".
// Le sezioni sono, in ordine: 0 apertura, 1 come lavoro, 2 deploy (cosa ho costruito), 3 numeri, 4 architettura, 5 competenze, 6 progetti, 7 esperienza, 8 contatti.
// Per ogni tappa: dove guarda la camera, quanto si illumina il cielo e quale forma compongono le particelle di codice.

export type Vec = [number, number, number];
export type Key = { s: number; cam: Vec; look: Vec; glow: number };
export type Frame = Omit<Key, 's'>;

export type ShapeId = 'dust' | 'stream' | 'orbit' | 'chart' | 'stack' | 'graph' | 'phone' | 'git' | 'globe';

const base: Frame = { cam: [0, 0, 9.5], look: [0, 0, 0], glow: 0.2 };

// Ogni tappa eredita dalla precedente: si scrive solo ciò che cambia.
const steps: Array<Partial<Key> & { s: number }> = [
  { s: 0, cam: [0.6, 0, 9.5], look: [0.6, 0, 0], glow: 0.25 },
  { s: 1, cam: [0, 0, 9.5], look: [0, 0, 0] },
  { s: 1.85, glow: 0.25 },
  { s: 2.1, glow: 0.45 },
  { s: 2.75, glow: 0.45 },
  { s: 3.15, glow: 0.2 },
  { s: 7.8, glow: 0.2 },
  { s: 8.35, cam: [0, 0.4, 9.5], look: [0, 0.2, 0], glow: 0.55 },
  { s: 9 },
];

export const keys: Key[] = steps.reduce<Key[]>((acc, st) => {
  const prev = acc.length ? acc[acc.length - 1] : { ...base, s: 0 };
  acc.push({ ...prev, ...st });
  return acc;
}, []);

// Le forme: ognuna resta ferma per gran parte della sua sezione e si trasforma nella successiva verso la fine.
export const shapeKeys: Array<{ s: number; shape: ShapeId }> = [
  { s: 0, shape: 'dust' },
  { s: 0.7, shape: 'dust' },
  { s: 1.05, shape: 'stream' },
  { s: 1.78, shape: 'stream' },
  { s: 2.08, shape: 'orbit' },
  { s: 2.8, shape: 'orbit' },
  { s: 3.2, shape: 'chart' },
  { s: 3.75, shape: 'chart' },
  { s: 4.1, shape: 'stack' },
  { s: 4.7, shape: 'stack' },
  { s: 5.05, shape: 'graph' },
  { s: 5.75, shape: 'graph' },
  { s: 6.1, shape: 'phone' },
  { s: 6.75, shape: 'phone' },
  { s: 7.05, shape: 'git' },
  { s: 7.75, shape: 'git' },
  { s: 8.3, shape: 'globe' },
  { s: 9, shape: 'globe' },
];

const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixV = (a: Vec, b: Vec, t: number): Vec => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** Camera e cielo alla tappa s. */
export function frameAt(s: number, list: Key[] = keys): Frame {
  let i = 0;
  while (i < list.length - 2 && s >= list[i + 1].s) i++;
  const a = list[i];
  const b = list[Math.min(i + 1, list.length - 1)];
  const t = b.s === a.s ? 0 : smooth(Math.min(1, Math.max(0, (s - a.s) / (b.s - a.s))));
  return { cam: mixV(a.cam, b.cam, t), look: mixV(a.look, b.look, t), glow: mix(a.glow, b.glow, t) };
}

/** Le due forme tra cui si trovano le particelle alla tappa s, e quanto si è avanzati dalla prima alla seconda (0–1). */
export function shapeAt(s: number, list = shapeKeys): { a: ShapeId; b: ShapeId; t: number } {
  if (s <= list[0].s) return { a: list[0].shape, b: list[0].shape, t: 0 };
  for (let i = 0; i < list.length - 1; i++) {
    const k = list[i];
    const n = list[i + 1];
    if (s < n.s) {
      if (k.shape === n.shape) return { a: k.shape, b: k.shape, t: 0 };
      return { a: k.shape, b: n.shape, t: (s - k.s) / (n.s - k.s) };
    }
  }
  const last = list[list.length - 1].shape;
  return { a: last, b: last, t: 0 };
}

/** Quanto la forma id è presente alla tappa s (0–1): serve a far comparire etichette e schermate insieme alla forma. */
export function shapeWeight(id: ShapeId, s: number) {
  const { a, b, t } = shapeAt(s);
  return (a === id ? 1 - t : 0) + (b === id ? t : 0);
}
