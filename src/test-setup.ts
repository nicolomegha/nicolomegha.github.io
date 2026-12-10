import '@testing-library/jest-dom/vitest';

// jsdom non ha canvas: getContext restituisce null, così l'app mostra il biglietto da visita senza errori nel log.
HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
