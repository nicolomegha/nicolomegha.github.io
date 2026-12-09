// I luoghi della scrivania 3D: ogni oggetto apre una sezione del portfolio.
// view = dove va la telecamera (pos) e cosa guarda (target) quando il luogo è aperto.

export type Vec3 = [number, number, number];
export type PlaceId = 'progetto' | 'schermate' | 'ricerca' | 'esperienza' | 'competenze' | 'formazione' | 'contatti';
export type Place = { id: PlaceId; label: string; object: string; label3d: Vec3; view: { pos: Vec3; target: Vec3 } };

export const overview = { pos: [2.9, 2.05, 2.55] as Vec3, target: [0.05, 1.12, -1.25] as Vec3 };
// Sul telefono la scena è più stretta: telecamera più lontana e più frontale.
export const overviewNarrow = { pos: [0.9, 2.6, 5.4] as Vec3, target: [0.05, 1.25, -1.25] as Vec3 };

export const places: Place[] = [
  { id: 'progetto', label: 'Progetti', object: 'monitor', label3d: [-0.25, 1.52, -1.42], view: { pos: [-0.25, 1.22, -0.25], target: [-0.25, 1.16, -1.45] } },
  { id: 'schermate', label: "L'app FormaAI", object: 'telefono', label3d: [0.52, 1.06, -1.0], view: { pos: [0.58, 1.28, -0.45], target: [0.52, 0.86, -1.02] } },
  { id: 'ricerca', label: 'Ricerca', object: 'braccio robotico', label3d: [0.98, 1.42, -1.35], view: { pos: [1.75, 1.32, -0.35], target: [0.98, 1.0, -1.35] } },
  { id: 'esperienza', label: 'Esperienza', object: 'raccoglitori', label3d: [1.55, 2.05, -1.62], view: { pos: [1.55, 1.75, 0.05], target: [1.55, 1.72, -1.72] } },
  { id: 'competenze', label: 'Competenze', object: 'bacheca', label3d: [-1.35, 2.02, -1.66], view: { pos: [-1.35, 1.6, -0.15], target: [-1.35, 1.58, -1.74] } },
  { id: 'formazione', label: 'Formazione', object: 'diplomi', label3d: [0.12, 2.28, -1.66], view: { pos: [0.12, 2.0, -0.55], target: [0.12, 1.98, -1.74] } },
  { id: 'contatti', label: 'Contatti', object: 'biglietto da visita', label3d: [-0.82, 0.98, -0.88], view: { pos: [-0.82, 1.2, -0.3], target: [-0.82, 0.8, -0.88] } },
];

export const isPlaceId = (v: string): v is PlaceId => places.some((p) => p.id === v);
export const placeById = (id: PlaceId) => places.find((p) => p.id === id)!;
