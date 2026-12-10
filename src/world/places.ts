// I luoghi della scrivania 3D: ogni oggetto apre una sezione del portfolio.
// view = dove va la telecamera (pos) e cosa guarda (target) quando ci si avvicina all'oggetto.

export type Vec3 = [number, number, number];
export type PlaceId = 'progetto' | 'schermate' | 'ricerca' | 'esperienza' | 'competenze' | 'formazione' | 'contatti';
export type Place = { id: PlaceId; label: string; object: string; label3d: Vec3; view: { pos: Vec3; target: Vec3 } };

// Visuale in prima persona: seduti alla scrivania, all'altezza degli occhi, rivolti verso il monitor.
// yaw e pitch in radianti; i limiti tengono lo sguardo dentro la stanza.
export const seat = {
  pos: [-0.1, 1.22, -0.12] as Vec3,
  yaw: 0.08,
  pitch: -0.12,
  limits: { yaw: [-1.25, 1.15] as [number, number], pitch: [-0.75, 0.55] as [number, number] },
};

export const places: Place[] = [
  { id: 'progetto', label: 'Progetti', object: 'monitor', label3d: [-0.25, 1.52, -1.42], view: { pos: [-0.25, 1.2, -0.55], target: [-0.25, 1.16, -1.46] } },
  { id: 'schermate', label: "L'app FormaAI", object: 'telefono', label3d: [0.52, 1.02, -1.0], view: { pos: [0.5, 1.12, -0.6], target: [0.52, 0.86, -1.02] } },
  { id: 'ricerca', label: 'Ricerca', object: 'braccio robotico', label3d: [0.98, 1.4, -1.35], view: { pos: [1.45, 1.3, -0.45], target: [0.92, 0.98, -1.32] } },
  { id: 'esperienza', label: 'Esperienza', object: 'raccoglitori', label3d: [1.55, 2.0, -1.62], view: { pos: [1.45, 1.72, -0.45], target: [1.55, 1.7, -1.72] } },
  { id: 'competenze', label: 'Competenze', object: 'bacheca', label3d: [-1.35, 2.0, -1.66], view: { pos: [-1.25, 1.6, -0.5], target: [-1.35, 1.58, -1.74] } },
  { id: 'formazione', label: 'Formazione', object: 'diplomi', label3d: [0.12, 2.25, -1.66], view: { pos: [0.12, 1.98, -0.85], target: [0.12, 1.98, -1.74] } },
  { id: 'contatti', label: 'Contatti', object: 'biglietto da visita', label3d: [-0.82, 0.98, -0.9], view: { pos: [-0.78, 1.08, -0.55], target: [-0.82, 0.86, -0.92] } },
];

export const isPlaceId = (v: string): v is PlaceId => places.some((p) => p.id === v);
export const placeById = (id: PlaceId) => places.find((p) => p.id === id)!;
