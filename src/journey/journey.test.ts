import { describe, expect, it } from 'vitest';
import { frameAt, keys, shapeAt, shapeKeys, shapeWeight } from './keyframes';
import { makeShapes, place } from './shapes';
import { graph, stackGroups } from './stackGraph';
import { jobs, method, releases, skills } from '../data/profile';
import { itemAt, localFor, showWeight } from './showcase';
import { activeNode, FLOW_ACTIONS, FLOW_STEPS, packetAt } from './flow';
import { month, timeline } from './timeline';
import { local, stageAt } from './scroll';

describe('tappe dello scroll', () => {
  const tops = [0, 1000, 3000];
  it('vale 0 in cima, cresce dentro ogni sezione e arriva al numero di sezioni in fondo', () => {
    expect(stageAt(0, tops, 4000)).toBe(0);
    expect(stageAt(500, tops, 4000)).toBe(0.5);
    expect(stageAt(2000, tops, 4000)).toBe(1.5);
    expect(stageAt(3500, tops, 4000)).toBe(2.5);
    expect(stageAt(9999, tops, 4000)).toBe(3);
  });
  it('local resta tra 0 e 1', () => {
    expect(local(0.4, 1)).toBe(0);
    expect(local(1.25, 1)).toBe(0.25);
    expect(local(3, 1)).toBe(1);
  });
});

describe('regia del viaggio', () => {
  it('le tappe della camera e delle forme sono in ordine e coprono tutte le nove sezioni', () => {
    for (const list of [keys, shapeKeys]) {
      for (let i = 1; i < list.length; i++) expect(list[i].s).toBeGreaterThan(list[i - 1].s);
      expect(list[0].s).toBe(0);
      expect(list.at(-1)!.s).toBe(9);
    }
  });
  it('su una tappa la camera ha esattamente i suoi valori', () => {
    const k = keys[3];
    expect(frameAt(k.s).cam).toEqual(k.cam);
    expect(frameAt(k.s).glow).toBe(k.glow);
  });
  it('le particelle passano da una forma all\'altra nell\'ordine del racconto', () => {
    expect(shapeAt(0.2)).toEqual({ a: 'dust', b: 'dust', t: 0 });
    expect(shapeAt(1.4).a).toBe('stream');
    const mid = shapeAt(1.93);
    expect([mid.a, mid.b]).toEqual(['stream', 'orbit']);
    expect(mid.t).toBeCloseTo(0.5);
    expect(shapeAt(2.4).a).toBe('orbit');
    expect(shapeAt(5.4).a).toBe('graph');
    expect(shapeAt(6.4).a).toBe('phone');
    expect(shapeAt(9).a).toBe('globe');
  });
  it('il peso di una forma sale da 0 a 1 mentre compare', () => {
    expect(shapeWeight('graph', 4.9)).toBeGreaterThan(0);
    expect(shapeWeight('graph', 4.9)).toBeLessThan(1);
    expect(shapeWeight('graph', 5.4)).toBe(1);
    expect(shapeWeight('graph', 7)).toBe(0);
  });
  it('ogni forma dà una posizione finita a ogni particella', () => {
    const n = 500;
    for (const [id, sh] of Object.entries(makeShapes(n))) {
      sh.fill?.(3.7);
      expect(sh.pos.length, id).toBe(n * 3);
      expect(sh.pos.every(Number.isFinite), id).toBe(true);
    }
  });
});

describe('grafo dello stack', () => {
  it('ha una categoria per ogni gruppo di competenze, nello stesso ordine', () => {
    expect(stackGroups.map((g) => g.title)).toEqual(skills.map((s) => s.title));
  });
  it('ogni tecnologia ha un nodo, e i loghi hanno colore e disegno', () => {
    const total = stackGroups.reduce((n, g) => n + g.items.length, 0);
    expect(graph.leaves).toHaveLength(total);
    for (const g of stackGroups) for (const t of g.items) if (t.icon) {
      expect(t.icon.hex, t.name).toMatch(/^[0-9A-F]{6}$/i);
      expect(t.icon.path.length, t.name).toBeGreaterThan(10);
    }
  });
  it('su schermo largo resta a sinistra della colonna delle competenze', () => {
    const p = place('graph', false, { width: 1440, height: 860 });
    expect(p.x).toBeLessThan(-2);
    expect(p.scale).toBeGreaterThan(0.6);
  });
});

describe('richiesta dal browser al database', () => {
  it('ogni azione ha una riga per ogni passo', () => {
    for (const a of FLOW_ACTIONS) expect(a.lines, a.label).toHaveLength(FLOW_STEPS.length);
    for (const a of FLOW_ACTIONS) {
      // ogni passo in movimento ha il suo messaggio, ogni riga trovata esiste nella tabella
      FLOW_STEPS.forEach((st, i) => expect(!!a.msgs[i as 1 | 3 | 5 | 6], `${a.label} passo ${i}`).toBe(st.at === undefined));
      for (const h of a.table.hits) expect(h).toBeLessThan(a.table.rows.length);
      for (const r of [...a.table.rows, ...(a.table.insert ? [a.table.insert] : [])]) expect(r).toHaveLength(a.table.cols.length);
      for (const [st] of a.log) expect(FLOW_STEPS[st]).toBeDefined();
    }
  });
  it('il pacchetto parte dal browser, arriva al database e torna indietro', () => {
    expect(packetAt(0, 0)).toBe(0);
    expect(packetAt(1, 0.5)).toBeCloseTo(0.5);
    expect(packetAt(4, 0)).toBe(2);
    expect(packetAt(6, 1)).toBe(0);
    expect(activeNode(3)).toBe(2);
  });
});

describe('linea del tempo', () => {
  const tl = timeline(jobs, new Date(2026, 11, 10));
  it('mette le esperienze in ordine cronologico, dentro l\'asse', () => {
    for (let i = 1; i < tl.bars.length; i++) expect(tl.bars[i].start).toBeGreaterThanOrEqual(tl.bars[i - 1].start);
    for (const b of tl.bars) {
      expect(b.left).toBeGreaterThanOrEqual(0);
      expect(b.left + b.width).toBeLessThanOrEqual(1.0001);
      expect(b.end).toBeGreaterThan(b.start);
    }
  });
  it('le esperienze in corso arrivano a oggi, le altre al loro ultimo mese', () => {
    const wp = tl.bars.find((b) => b.job.from === '2023-09')!;
    expect(wp.end).toBe(month('2026-12') + 1);
    const intern = tl.bars.find((b) => b.job.from === '2025-01')!;
    expect(intern.end - intern.start).toBe(7);
    expect(tl.years.map((y) => y.year)).toEqual([2023, 2024, 2025, 2026]);
  });
});

describe('caroselli del metodo e dei rilasci', () => {
  it('ogni elemento ha il suo tratto di scroll, e sceglierlo porta proprio lì', () => {
    for (const n of [method.phases.length, releases.items.length]) {
      for (let k = 0; k < n; k++) expect(itemAt(localFor(k, n), n)).toBe(k);
      expect(itemAt(0, n)).toBe(0);
      expect(itemAt(1, n)).toBe(n - 1);
    }
  });
  it('il carosello si vede solo nella sua sezione', () => {
    const n = method.phases.length;
    expect(showWeight(0.3, 1, n)).toBe(0);
    expect(showWeight(1.3, 1, n)).toBe(1);
    expect(showWeight(2.5, 1, n)).toBe(0);
    expect(showWeight(2.4, 2, releases.items.length)).toBe(1);
  });
  it('ogni fase e ogni rilascio hanno testo e riferimenti', () => {
    for (const p of method.phases) { expect(p.text.length).toBeGreaterThan(40); expect(p.where.length).toBeGreaterThan(0); }
    for (const r of releases.items) { expect(r.lines).toHaveLength(3); expect(r.stack.length).toBeGreaterThan(1); }
  });
});
