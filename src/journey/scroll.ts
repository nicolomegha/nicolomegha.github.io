import { useSyncExternalStore } from 'react';

// Lo scroll della pagina diventa un'unica "tappa" s: 0 all'inizio della prima sezione, 1 all'inizio della seconda, e così via.
// La scena 3D la legge a ogni fotogramma, i componenti HTML si iscrivono solo al valore che li interessa.

export type Snap = { s: number; vh: number };

let snap: Snap = { s: 0, vh: 800 };
const subs = new Set<() => void>();

export const scrollStore = {
  get: () => snap,
  set(next: Snap) {
    if (next.s === snap.s && next.vh === snap.vh) return;
    snap = next;
    subs.forEach((fn) => fn());
  },
  subscribe(fn: () => void) {
    subs.add(fn);
    return () => { subs.delete(fn); };
  },
};

/** Tappa a partire dalla posizione di scroll e dall'inizio di ogni sezione (in pixel dalla cima del documento). */
export function stageAt(y: number, tops: number[], end: number) {
  if (tops.length === 0) return 0;
  if (y <= tops[0]) return 0;
  for (let i = 0; i < tops.length; i++) {
    const a = tops[i];
    const b = i + 1 < tops.length ? tops[i + 1] : Math.max(end, a + 1);
    if (y < b) return i + (y - a) / (b - a);
  }
  return tops.length;
}

/** Avanzamento 0–1 dentro la sezione i. */
export const local = (s: number, i: number) => Math.min(1, Math.max(0, s - i));

export function useStage<T>(pick: (s: Snap) => T): T {
  return useSyncExternalStore(scrollStore.subscribe, () => pick(scrollStore.get()));
}
