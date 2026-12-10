import { useSyncExternalStore } from 'react';

// Lo stato delle parti interattive, condiviso tra la pagina (React) e la scena 3D (che lo legge a ogni fotogramma).

export type UiState = {
  /** quando è finita la compilazione d'apertura (performance.now), 0 se non ancora */
  bootAt: number;
  /** area del grafo dello stack aperta, -1 se nessuna */
  open: number;
  /** richiesta dal browser al database: azione scelta, passo corrente (-1 ferma) e quando è iniziato il passo */
  flow: { action: number; step: number; at: number };
  /** esperienza selezionata nella linea del tempo (indice in ordine cronologico) */
  job: number;
};

let state: UiState = { bootAt: 0, open: -1, flow: { action: 0, step: -1, at: 0 }, job: 0 };
const subs = new Set<() => void>();

export const ui = {
  get: () => state,
  set(patch: Partial<UiState>) {
    state = { ...state, ...patch };
    subs.forEach((fn) => fn());
  },
  subscribe(fn: () => void) {
    subs.add(fn);
    return () => { subs.delete(fn); };
  },
};

export function useUi<T>(pick: (s: UiState) => T): T {
  return useSyncExternalStore(ui.subscribe, () => pick(ui.get()));
}
