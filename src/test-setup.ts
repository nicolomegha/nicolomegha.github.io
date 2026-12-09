import '@testing-library/jest-dom/vitest';

// jsdom non ha canvas: getContext restituisce null, così la pagina sceglie la versione testo senza errori nel log.
HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
