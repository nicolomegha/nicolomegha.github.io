import { CARD_H, CARD_W } from './workScreens';

// Le due sezioni a carosello ("Come lavoro" e "Deploy"): la sezione resta ferma sullo schermo e ogni elemento
// occupa un tratto di scroll. Pagina e scena 3D usano gli stessi conti per sapere quale elemento è attivo.

/** Altezze dello schermo di scroll per ogni elemento. */
export const PER = 0.6;

/** Altezza della sezione in vh: uno schermo fermo più un tratto per elemento. */
export const sectionVh = (n: number) => Math.round((1 + n * PER) * 100);

/** La parte della sezione (0–1) in cui resta ferma: dopo, scorre via. */
export const pinned = (n: number) => (n * PER) / (1 + n * PER);

/** L'elemento attivo con l'avanzamento l (0–1) nella sezione. */
export const itemAt = (l: number, n: number) => Math.min(n - 1, Math.max(0, Math.floor((l / pinned(n)) * n)));

/** L'avanzamento a cui portare la pagina per mostrare l'elemento k. */
export const localFor = (k: number, n: number) => (pinned(n) * (k + 0.5)) / n;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Quanto è presente il carosello della sezione sec alla tappa s: entra arrivando alla sezione, esce quando scorre via. */
export const showWeight = (s: number, sec: number, n: number) => {
  const l = Math.min(1, Math.max(0, s - sec));
  return smooth(sec - 0.1, sec + 0.04, s) * (1 - smooth(pinned(n), pinned(n) + 0.12, l));
};

export type RingPose = { x: number; y: number; z: number; sc: number };
export const CARD_PLANE = { w: 4.6, h: 4.6 * (CARD_H / CARD_W) };

/** Dove sta la carta davanti: anche l'editor d'apertura ci arriva, così diventa la prima carta.
 * Su schermo largo sta a destra del testo, ma non oltre il bordo; sul telefono sotto al testo. */
export function ringPose(portrait: boolean, view: { width: number; height: number }): RingPose {
  if (portrait) return { x: 0, y: -3.2, z: -0.5, sc: 1.35 };
  const sc = 1.12;
  // metà della larghezza visibile alla profondità della carta (camera a 9,5, fov 40)
  const half = (view.width / view.height) * Math.tan((20 * Math.PI) / 180) * 10;
  return { x: Math.min(2.8, half - (CARD_PLANE.w * sc) / 2 - 0.25), y: 0.1, z: -0.5, sc };
}

