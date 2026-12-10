// Elementi HTML agganciati a punti della scena 3D (le aree del grafo, le schede dei nodi della richiesta):
// la pagina li registra con il loro id, la scena a ogni fotogramma ne calcola la posizione sullo schermo.

export const anchorEls = new Map<string, HTMLElement>();

/** ref da mettere sull'elemento: lo registra finché è montato. */
export const anchorRef = (id: string) => (el: HTMLElement | null) => {
  if (el) anchorEls.set(id, el);
  else anchorEls.delete(id);
};
