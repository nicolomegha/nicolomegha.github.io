import type { ShapeId, Vec } from './keyframes';
import { expand, graphExtent, graph as stackGraph } from './stackGraph';
import { jobs } from '../data/profile';
import { ringPose } from './showcase';

// Le forme che compongono le particelle di codice. Ogni forma ha una posizione per ogni particella (pos);
// quelle animate (flussi, rotazioni) la ricalcolano a ogni fotogramma con fill(tempo).
// Le coordinate sono locali: dove si trova la forma nella scena lo decide `layout`.

export type Shape = { pos: Float32Array; fill?: (time: number) => void };

export const layout: Record<ShapeId, { at: Vec; scale: number }> = {
  dust: { at: [0, 0, 0], scale: 1 },
  stream: { at: [2.9, -2.75, -0.6], scale: 0.42 },
  orbit: { at: [2.75, 0.05, -0.5], scale: 0.8 },
  chart: { at: [3.7, -0.2, -0.5], scale: 0.9 },
  stack: { at: [0, -1.35, -0.5], scale: 1.25 },
  graph: { at: [-3.2, 0, -0.5], scale: 0.86 },
  phone: { at: [3.7, 0.1, -0.5], scale: 1 },
  git: { at: [3.6, 0, -0.5], scale: 0.95 },
  globe: { at: [0, -6.6, -7], scale: 1 },
};

export type View = { width: number; height: number };

/** Dove sta la forma nella scena: sul telefono si stringe verso il centro e rimpicciolisce. */
export function place(id: ShapeId, portrait: boolean, view?: View) {
  if (id === 'graph' && !portrait && view) return placeGraph(view);
  // sul telefono le tre finestre stanno sotto al riquadro grande della sezione, piccole e intere
  if (id === 'stack' && portrait) return { x: 0, y: -5.3, z: -0.5, scale: 0.6 };
  // sotto al terminale e, nel deploy, sotto al testo
  if (id === 'stream' && portrait) return { x: 0, y: -4.3, z: -0.6, scale: 0.42 };
  // l'orbita gira attorno al carosello dei rilasci, ovunque esso sia
  if (id === 'orbit') { const p = ringPose(portrait, view ?? { width: 16, height: 9 }); return { x: p.x, y: p.y, z: p.z, scale: p.sc }; }
  const l = layout[id];
  const k = portrait ? 0.72 : 1;
  return { x: l.at[0] * (portrait ? 0.32 : 1), y: l.at[1], z: l.at[2], scale: l.scale * k };
}

/** Il grafo dello stack occupa lo spazio libero a sinistra della colonna delle competenze (larga al massimo 720 px,
 * con il margine della pagina a destra): lo misura in pixel e lo converte in unità della scena alla sua profondità. */
function placeGraph({ width, height }: View) {
  const z = layout.graph.at[2];
  const halfH = Math.tan((20 * Math.PI) / 180) * (9.5 - z); // camera a z 9.5, campo visivo di 40°
  const halfW = halfH * (width / height);
  const colLeft = width - Math.max(width * 0.06, 24) - Math.min(720, width);
  const toX = (px: number) => (px / width) * 2 - 1;
  const left = toX(Math.max(24, width * 0.025)) * halfW;
  const right = toX(colLeft - 28) * halfW;
  const free = Math.max(right - left, halfW * 0.6);
  const top = halfH * (1 - 150 / height), bottom = -halfH * (1 - 110 / height); // spazio per la barra in alto e le pillole in basso
  const scale = Math.max(0.42, Math.min(1, free / (2 * graphExtent.x), (top - bottom) / (2 * graphExtent.y)));
  // centrato nello spazio libero; se non ci sta, appoggiato al margine sinistro così resta intero
  return { x: Math.max(left + graphExtent.x * scale, (left + right) / 2), y: (top + bottom) / 2, z, scale };
}

/** Generatore pseudo-casuale con seme: le forme sono sempre uguali a ogni visita. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TAU = Math.PI * 2;
const wrap = (v: number, len: number) => ((v % len) + len) % len;

/** Un punto lungo il contorno di un rettangolo arrotondato (u da 0 a 1). */
export function roundRect(w: number, h: number, r: number, u: number): [number, number] {
  const sx = w - 2 * r, sy = h - 2 * r, arc = (Math.PI * r) / 2;
  const hw = w / 2, hh = h / 2;
  let d = wrap(u, 1) * (2 * sx + 2 * sy + 4 * arc);
  if (d < sx) return [-hw + r + d, hh]; d -= sx;
  if (d < arc) { const a = Math.PI / 2 - d / r; return [hw - r + Math.cos(a) * r, hh - r + Math.sin(a) * r]; } d -= arc;
  if (d < sy) return [hw, hh - r - d]; d -= sy;
  if (d < arc) { const a = -d / r; return [hw - r + Math.cos(a) * r, -hh + r + Math.sin(a) * r]; } d -= arc;
  if (d < sx) return [hw - r - d, -hh]; d -= sx;
  if (d < arc) { const a = -Math.PI / 2 - d / r; return [-hw + r + Math.cos(a) * r, -hh + r + Math.sin(a) * r]; } d -= arc;
  if (d < sy) return [-hw, -hh + r + d]; d -= sy;
  const a = Math.PI - d / r;
  return [-hw + r + Math.cos(a) * r, hh - r + Math.sin(a) * r];
}

const lerp3 = (a: Vec, b: Vec, u: number): Vec => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const set = (p: Float32Array, i: number, x: number, y: number, z: number) => { p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; };

/** Pulviscolo di codice che riempie lo spazio dietro l'editor. */
function dust(n: number): Shape {
  const r = rng(1);
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const z = r() < 0.75 ? -6 - r() * 18 : 1 - r() * 7;
    const spread = 1 + Math.max(0, -z) * 0.42;
    set(pos, i, (r() - 0.5) * 16 * spread, (r() - 0.5) * 10 * spread, z);
  }
  return { pos };
}

/** La pipeline: un flusso orizzontale che attraversa quattro anelli (install, lint, test, build). */
function stream(n: number): Shape {
  const r = rng(2);
  const pos = new Float32Array(n * 3);
  const gates = [-4.5, -1.5, 1.5, 4.5];
  const ring = Math.floor(n * 0.24);
  const ph = Float32Array.from({ length: n }, r);
  const sp = Float32Array.from({ length: n }, () => 0.75 + r() * 0.5);
  const jy = Float32Array.from({ length: n }, () => (r() + r() - 1) * 0.3);
  const jz = Float32Array.from({ length: n }, () => (r() + r() - 1) * 0.3);
  return {
    pos,
    fill(time) {
      for (let i = 0; i < n; i++) {
        if (i < ring) {
          const a = ph[i] * TAU + time * 0.5;
          set(pos, i, gates[i % 4] + Math.cos(a) * 0.12, Math.sin(a) * 0.6, Math.cos(a) * 0.6);
        } else {
          const x = -7.5 + wrap(ph[i] * 15 + time * 2.4 * sp[i], 15);
          set(pos, i, x, Math.sin(x * 0.8 + time * 1.4) * 0.12 + jy[i], jz[i]);
        }
      }
    },
  };
}

/** Il deploy: anelli di codice che girano attorno al carosello dei rilasci, come orbite in produzione. */
function orbit(n: number): Shape {
  const r = rng(3);
  const pos = new Float32Array(n * 3);
  const ang = Float32Array.from({ length: n }, () => r() * TAU);
  const rad = Float32Array.from({ length: n }, () => 3.1 + (r() + r() - 1) * 0.3);
  const lane = Uint8Array.from({ length: n }, () => (r() < 0.6 ? 0 : 1));
  const sp = Float32Array.from({ length: n }, () => 0.12 + r() * 0.18);
  const jit = Float32Array.from({ length: n }, () => (r() + r() - 1) * 0.07);
  return {
    pos,
    fill(time) {
      for (let i = 0; i < n; i++) {
        const l = lane[i];
        const a = ang[i] + time * sp[i] * (l === 1 ? -1 : 1);
        const x = Math.cos(a) * rad[i], s = Math.sin(a) * rad[i];
        // l'anello 0 è il piano sotto alle carte; l'1 è un alone verticale dietro alla carta davanti
        if (l === 0) set(pos, i, x * 1.1, -2.05 + jit[i], s * 0.75 - 2.4);
        else set(pos, i, x * 0.95, s * 0.62 + jit[i], -1.2 + jit[i]);
      }
    },
  };
}

/** I numeri: un grafico a barre in crescita con la sua linea di tendenza. */
function chart(n: number): Shape {
  const r = rng(5);
  const pos = new Float32Array(n * 3);
  const heights = [1.1, 1.6, 1.4, 2.2, 2, 2.8, 2.5, 3.4];
  const bw = 0.38, gap = 0.2, x0 = -((heights.length * (bw + gap)) - gap) / 2, base = -1.7;
  const kind = new Uint8Array(n), bar = new Uint8Array(n);
  const u = Float32Array.from({ length: n }, r), v = Float32Array.from({ length: n }, r), w = Float32Array.from({ length: n }, r);
  for (let i = 0; i < n; i++) {
    const k = r();
    kind[i] = k < 0.72 ? 0 : k < 0.86 ? 1 : 2; // 0 barre, 1 linea, 2 assi
    bar[i] = Math.floor(r() * heights.length);
  }
  const top = (b: number, time: number) => heights[b] * (0.95 + 0.05 * Math.sin(time * 1.3 + b));
  return {
    pos,
    fill(time) {
      for (let i = 0; i < n; i++) {
        if (kind[i] === 0) {
          const b = bar[i];
          set(pos, i, x0 + b * (bw + gap) + u[i] * bw, base + v[i] * top(b, time), (w[i] - 0.5) * 0.3);
        } else if (kind[i] === 1) {
          const f = u[i] * (heights.length - 1), b = Math.floor(f), t = f - b;
          const y = base + 0.45 + top(b, time) + (top(Math.min(b + 1, heights.length - 1), time) - top(b, time)) * t;
          set(pos, i, x0 + bw / 2 + f * (bw + gap), y, 0.2);
        } else if (u[i] < 0.6) {
          set(pos, i, x0 - 0.25 + v[i] * (heights.length * (bw + gap) + 0.3), base - 0.08, 0);
        } else {
          set(pos, i, x0 - 0.25, base + v[i] * 4.2, 0);
        }
      }
    },
  };
}

/** Dal browser al database: finestra del browser, server e database collegati da pacchetti in viaggio. */
/** Dal browser al database: tre finestre (browser, API, database) larghe come le schermate che contengono,
 * e sotto il cavo su cui viaggiano i messaggi, collegato a ogni finestra. */
export const FLOW_X = [-3.25, 0, 3.25];
export const FLOW_WIN = { w: 2.3, h: 1.55, head: 0.48 };
export const FLOW_BUS_Y = -1.0;
function stack(n: number): Shape {
  const r = rng(6);
  const pos = new Float32Array(n * 3);
  const flow = Math.floor(n * 0.2);
  const ph = Float32Array.from({ length: n }, r);
  const lane = Float32Array.from({ length: n }, () => (r() < 0.5 ? 1 : -1));
  const { w, h, head } = FLOW_WIN;
  for (let i = flow; i < n; i++) {
    const k = Math.floor(r() * 3), u = r();
    let x = 0, y = 0;
    if (u < 0.8) [x, y] = roundRect(w, h, 0.12, u / 0.8);
    else if (u < 0.92) { x = -w / 2 + ((u - 0.8) / 0.12) * w; y = head; }
    else if (k === 0) { const d = Math.floor(((u - 0.92) / 0.08) * 3); const a = r() * TAU; x = -0.95 + d * 0.2 + Math.cos(a) * 0.05; y = 0.63 + Math.sin(a) * 0.05; }
    else if (k === 1) { const a = r() * TAU; x = 0.85 + Math.cos(a) * 0.05; y = 0.63 + Math.sin(a) * 0.05; }
    else { const a = r() * TAU, e = Math.floor(r() * 2); x = -0.95 + Math.cos(a) * 0.1; y = 0.68 - e * 0.1 + Math.sin(a) * 0.035; }
    set(pos, i, x + FLOW_X[k], y, (r() - 0.5) * 0.06);
  }
  const drop = Math.floor(flow * 0.25);
  return {
    pos,
    fill(time) {
      for (let i = 0; i < flow; i++) {
        if (i < drop) {
          // i tre cavetti che scendono da ogni finestra al cavo
          const k = i % 3, t = wrap(ph[i] + time * 0.3 * lane[i], 1);
          set(pos, i, FLOW_X[k] + lane[i] * 0.04, -h / 2 + (FLOW_BUS_Y + h / 2) * t, 0);
        } else {
          const t = wrap(ph[i] + time * 0.12 * lane[i], 1);
          set(pos, i, FLOW_X[0] + t * (FLOW_X[2] - FLOW_X[0]), FLOW_BUS_Y + lane[i] * 0.05 + Math.sin(t * 40 + i) * 0.015, 0);
        }
      }
    },
  };
}

/** Lo stack come grafo: le aree sono cerchi di caratteri; quella aperta si allarga a ventaglio verso i suoi loghi.
 * I pacchetti scorrono sui collegamenti tra le aree e, nell'area aperta, dal centro a ogni tecnologia. */
function graph(n: number): Shape {
  const r = rng(7);
  const pos = new Float32Array(n * 3);
  const { hubs, leaves, links } = stackGraph;
  const hubN = Math.floor(n * 0.14), haloN = Math.floor(n * 0.3), spokeN = Math.floor(n * 0.24);
  const ph = Float32Array.from({ length: n }, r);
  const leaf = Uint16Array.from({ length: n }, () => Math.floor(r() * leaves.length));
  const link = Uint16Array.from({ length: n }, () => Math.floor(r() * links.length));
  const dir = Float32Array.from({ length: n }, () => (r() < 0.5 ? 1 : -1));
  const jit = Float32Array.from({ length: n }, () => r() * 2 - 1);
  for (let i = 0; i < hubN; i++) {
    const c = hubs[i % hubs.length];
    const u = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - u * u), rad = 0.12 + r() * 0.12;
    set(pos, i, c[0] + s * Math.cos(a) * rad, c[1] + u * rad, c[2] + s * Math.sin(a) * rad);
  }
  return {
    pos,
    fill(time) {
      for (let i = hubN; i < hubN + haloN; i++) {
        // aloni: sul cerchio dell'area chiusa, oppure attorno al logo quando l'area si apre
        const L = leaves[leaf[i]], e = expand[L.group];
        const cx = L.ring[0] + (L.pos[0] - L.ring[0]) * e, cy = L.ring[1] + (L.pos[1] - L.ring[1]) * e, cz = L.ring[2] + (L.pos[2] - L.ring[2]) * e;
        const a = ph[i] * TAU + time * 0.6 * dir[i], rad = 0.1 + 0.2 * e + jit[i] * 0.03;
        set(pos, i, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, cz - 0.02);
      }
      for (let i = hubN + haloN; i < hubN + haloN + spokeN; i++) {
        // raggi: dal centro dell'area al logo (corti finché l'area è chiusa)
        const L = leaves[leaf[i]], e = expand[L.group], h = hubs[L.group];
        const ex = L.ring[0] + (L.pos[0] - L.ring[0]) * e, ey = L.ring[1] + (L.pos[1] - L.ring[1]) * e, ez = L.ring[2] + (L.pos[2] - L.ring[2]) * e;
        const t = wrap(ph[i] + time * 0.35 * dir[i], 1);
        set(pos, i, h[0] + (ex - h[0]) * t, h[1] + (ey - h[1]) * t, h[2] + (ez - h[2]) * t);
      }
      for (let i = hubN + haloN + spokeN; i < n; i++) {
        const [a, b] = links[link[i]];
        const p = lerp3(a, b, wrap(ph[i] + time * 0.12 * dir[i], 1));
        set(pos, i, p[0], p[1], p[2]);
      }
    },
  };
}

/** Il telefono di FormaAI: la cornice disegnata dal codice e un alone di caratteri che gli gira attorno. */
export const phoneSize = { w: 2, h: 4.1 };
function phone(n: number): Shape {
  const r = rng(8);
  const pos = new Float32Array(n * 3);
  const frame = Math.floor(n * 0.66);
  for (let i = 0; i < frame; i++) {
    const u = r();
    if (u < 0.92) {
      const [x, y] = roundRect(phoneSize.w, phoneSize.h, 0.3, r());
      set(pos, i, x, y, r() < 0.5 ? -0.08 : 0.08);
    } else {
      set(pos, i, -0.3 + r() * 0.6, phoneSize.h / 2 - 0.16, 0.08);
    }
  }
  const ph = Float32Array.from({ length: n }, r);
  const rad = Float32Array.from({ length: n }, () => 1.6 + r() * 0.9);
  const hy = Float32Array.from({ length: n }, () => (r() - 0.5) * 4.4);
  return {
    pos,
    fill(time) {
      for (let i = frame; i < n; i++) {
        const a = ph[i] * TAU + time * 0.25;
        set(pos, i, Math.cos(a) * rad[i], hy[i] + Math.sin(a * 2) * 0.1, Math.sin(a) * rad[i] * 0.5 - 0.4);
      }
    },
  };
}

/** L'esperienza come storia di git: il ramo principale, un commit per ogni lavoro e un ramo che si riunisce. */
export const gitCommits = jobs.length;
/** Dove sta il commit k (0 il più vecchio, in basso) nella storia di git, in coordinate locali. */
export const gitCommitPos = (k: number): Vec => [0, -2.75 + k * (5.5 / Math.max(1, gitCommits - 1)), 0.05];
function git(n: number): Shape {
  const r = rng(9);
  const pos = new Float32Array(n * 3);
  const branch = (t: number): Vec => {
    // da (0,-2.2) esce a destra, sale e rientra a (0,1.4)
    const y = -2.2 + t * 3.6;
    const x = Math.sin(Math.min(1, Math.max(0, t)) * Math.PI) * 1.1;
    return [x, y, 0];
  };
  const kind = new Uint8Array(n);
  const ph = Float32Array.from({ length: n }, r);
  const ring = Float32Array.from({ length: n }, () => r() * TAU);
  const node = Uint8Array.from({ length: n }, () => Math.floor(r() * gitCommits));
  for (let i = 0; i < n; i++) { const k = r(); kind[i] = k < 0.45 ? 0 : k < 0.7 ? 1 : 2; } // 0 ramo principale, 1 ramo laterale, 2 commit
  return {
    pos,
    fill(time) {
      for (let i = 0; i < n; i++) {
        if (kind[i] === 0) {
          set(pos, i, Math.sin(ph[i] * 91) * 0.07, -3.3 + wrap(ph[i] * 6.6 + time * 0.5, 6.6), Math.cos(ph[i] * 57) * 0.07);
        } else if (kind[i] === 1) {
          const p = branch(wrap(ph[i] + time * 0.07, 1));
          set(pos, i, p[0], p[1], p[2]);
        } else {
          const y = gitCommitPos(node[i])[1], a = ring[i] + time * 0.8;
          set(pos, i, Math.cos(a) * 0.2, y + Math.sin(a) * 0.2, 0.05);
        }
      }
    },
  };
}

/** I contatti: un globo di nodi collegati, con i messaggi che viaggiano sugli archi. */
function globe(n: number): Shape {
  const r = rng(10);
  const pos = new Float32Array(n * 3);
  const R = 4.4;
  const surf = Math.floor(n * 0.66);
  const base = new Float32Array(n * 3);
  for (let i = 0; i < surf; i++) {
    const y = 1 - (2 * (i + 0.5)) / surf, rad = Math.sqrt(1 - y * y), th = i * 2.399963;
    set(base, i, Math.cos(th) * rad * R, y * R, Math.sin(th) * rad * R);
  }
  const arcs = Array.from({ length: 18 }, () => {
    const pick = (): Vec => { const u = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - u * u); return [s * Math.cos(a), u, s * Math.sin(a)]; };
    return [pick(), pick()] as [Vec, Vec];
  });
  const arc = Uint8Array.from({ length: n }, () => Math.floor(r() * arcs.length));
  const ph = Float32Array.from({ length: n }, r);
  return {
    pos,
    fill(time) {
      const a = time * 0.06, c = Math.cos(a), s = Math.sin(a);
      for (let i = 0; i < surf; i++) {
        const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2];
        set(pos, i, x * c + z * s, y, -x * s + z * c);
      }
      for (let i = surf; i < n; i++) {
        const [p, q] = arcs[arc[i]];
        const t = wrap(ph[i] + time * 0.15, 1);
        const m = lerp3(p, q, t);
        const len = Math.hypot(m[0], m[1], m[2]) || 1;
        const h = R * (1 + Math.sin(t * Math.PI) * 0.18) / len;
        const x = m[0] * h, y = m[1] * h, z = m[2] * h;
        set(pos, i, x * c + z * s, y, -x * s + z * c);
      }
    },
  };
}

export function makeShapes(n: number): Record<ShapeId, Shape> {
  return { dust: dust(n), stream: stream(n), orbit: orbit(n), chart: chart(n), stack: stack(n), graph: graph(n), phone: phone(n), git: git(n), globe: globe(n) };
}
