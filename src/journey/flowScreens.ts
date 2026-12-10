// Le schermate della richiesta "dal browser al database": cosa si vede davvero in ogni nodo a ogni passo.
// Browser: la pagina con il form, il caricamento e il risultato. API: il log del backend. Database: la tabella
// con le righe trovate o inserite. In più il messaggio (HTTP o SQL) che viaggia tra un nodo e l'altro.
// Disegna su un canvas 2D qualsiasi: lo usano le texture della scena 3D e il riquadro per il telefono.
import { FLOW_ACTIONS, FLOW_NODES, FLOW_STEPS, type FlowAction } from './flow';

export const SCREEN_W = 512;
export const SCREEN_H = 344;
export const MSG_W = 512;
export const MSG_H = 150;

export type FlowView = { action: number; step: number; t: number; now: number };

const MONO = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';
const SANS = '"Inter", "Segoe UI", system-ui, sans-serif';
const C = {
  bg: '#0b0d15',
  bar: '#141826',
  edge: 'rgba(255,255,255,0.14)',
  ink: '#f2efec',
  soft: '#9a97a6',
  dim: '#5d5b68',
  red: '#ff4a1c',
  teal: '#8fd6c4',
  blue: '#7aa2ff',
  yellow: '#ffd479',
};
const HEAD = 58; // altezza della barra in alto, come la linea delle particelle

type G = CanvasRenderingContext2D;

function rr(g: G, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

function fit(g: G, text: string, max: number) {
  if (g.measureText(text).width <= max) return text;
  let s = text;
  while (s.length > 1 && g.measureText(`${s}…`).width > max) s = s.slice(0, -1);
  return `${s}…`;
}

/** Il testo che si sta scrivendo: i primi caratteri in base all'avanzamento p (0–1). */
const typed = (text: string, p: number) => text.slice(0, Math.round(text.length * Math.min(1, Math.max(0, p))));

function frame(g: G, title: string, node: number, live: boolean) {
  g.clearRect(0, 0, SCREEN_W, SCREEN_H);
  g.fillStyle = C.bg;
  rr(g, 0, 0, SCREEN_W, SCREEN_H, 18);
  g.fill();
  g.fillStyle = C.bar;
  g.fillRect(0, 0, SCREEN_W, HEAD);
  g.fillStyle = live ? C.red : C.dim;
  g.beginPath();
  g.arc(SCREEN_W - 26, HEAD / 2, 5, 0, Math.PI * 2);
  g.fill();
  g.font = `600 17px ${MONO}`;
  g.fillStyle = C.soft;
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  const left = node === 0 ? 150 : 24;
  g.fillText(fit(g, title, SCREEN_W - left - 50), left + (node === 0 ? 14 : 0), HEAD / 2);
  if (node === 0) {
    g.strokeStyle = C.edge;
    g.lineWidth = 1.5;
    rr(g, 140, 13, SCREEN_W - 190, HEAD - 26, 16);
    g.stroke();
  }
}

/* ---------- Browser ---------- */

function field(g: G, x: number, y: number, w: number, label: string, value: string, focus: boolean, caret: boolean) {
  g.font = `500 14px ${SANS}`;
  g.fillStyle = C.soft;
  g.fillText(label, x, y);
  g.strokeStyle = focus ? C.blue : C.edge;
  g.lineWidth = focus ? 2 : 1.5;
  rr(g, x, y + 12, w, 38, 9);
  g.stroke();
  g.font = `500 17px ${SANS}`;
  g.fillStyle = C.ink;
  g.fillText(value, x + 12, y + 32);
  if (caret) {
    const cx = x + 13 + g.measureText(value).width;
    g.fillRect(cx, y + 21, 2, 22);
  }
}

function button(g: G, x: number, y: number, w: number, label: string, state: 'idle' | 'press' | 'wait', now: number) {
  g.fillStyle = state === 'press' ? '#c7350f' : C.red;
  g.globalAlpha = state === 'wait' ? 0.6 : 1;
  rr(g, x, y, w, 42, 21);
  g.fill();
  g.globalAlpha = 1;
  g.fillStyle = '#fff';
  g.font = `700 16px ${SANS}`;
  g.textAlign = 'center';
  if (state === 'wait') {
    g.strokeStyle = '#fff';
    g.lineWidth = 2.5;
    const a = now / 140;
    g.beginPath();
    g.arc(x + w / 2 - 52, y + 21, 8, a, a + 4.2);
    g.stroke();
    g.fillText('Attendi…', x + w / 2 + 10, y + 22);
  } else g.fillText(label, x + w / 2, y + 22);
  g.textAlign = 'left';
}

function skeleton(g: G, x: number, y: number, w: number, h: number, now: number) {
  g.fillStyle = `rgba(255,255,255,${0.06 + 0.04 * Math.sin(now / 200 + x / 60)})`;
  rr(g, x, y, w, h, 10);
  g.fill();
}

function browser(g: G, a: FlowAction, v: FlowView) {
  const { step, t, now } = v;
  const done = step === FLOW_STEPS.length - 1;
  const waiting = step >= 1 && !done;
  const blink = Math.floor(now / 450) % 2 === 0;
  frame(g, done && a.kind === 'login' ? 'shop.esempio.it/area-personale' : a.url, 0, step === 0 || done);
  const x = 36, w = SCREEN_W - 72;
  if (a.kind === 'login') {
    if (done) {
      g.font = `800 26px ${SANS}`;
      g.fillStyle = C.ink;
      g.fillText(typed('Bentornata, Giulia', t * 3), x, 104);
      g.font = `500 15px ${SANS}`;
      g.fillStyle = C.teal;
      g.fillText('✓ accesso eseguito · token salvato', x, 138);
      ['I tuoi ordini', 'Indirizzi', 'Preferiti'].forEach((l, i) => {
        g.strokeStyle = C.edge;
        rr(g, x + i * 148, 170, 136, 120, 12);
        g.stroke();
        g.fillStyle = C.soft;
        g.fillText(l, x + 14 + i * 148, 196);
        skeleton(g, x + 14 + i * 148, 214, 100, 12, 0);
        skeleton(g, x + 14 + i * 148, 236, 70, 12, 0);
      });
      return;
    }
    const email = 'giulia@esempio.it';
    const p = step < 0 ? 0 : step === 0 ? t : 1;
    g.font = `800 22px ${SANS}`;
    g.fillStyle = C.ink;
    g.fillText('Accedi al tuo account', x, 92);
    field(g, x, 118, w, 'Email', typed(email, p / 0.6), step === 0 && p < 0.6, step === 0 && p < 0.6 && blink);
    field(g, x, 184, w, 'Password', '•'.repeat(Math.round(6 * Math.min(1, Math.max(0, (p - 0.6) / 0.25)))), step === 0 && p >= 0.6 && p < 0.85, false);
    button(g, x, 264, w, 'Accedi', waiting ? 'wait' : step === 0 && p > 0.88 ? 'press' : 'idle', now);
    return;
  }
  if (a.kind === 'search') {
    const q = 'running';
    const p = step < 0 ? 0 : step === 0 ? t : 1;
    g.strokeStyle = step === 0 ? C.blue : C.edge;
    g.lineWidth = step === 0 ? 2 : 1.5;
    rr(g, x, 78, w, 44, 22);
    g.stroke();
    g.font = `500 18px ${SANS}`;
    g.fillStyle = C.soft;
    g.fillText('⌕', x + 16, 101);
    g.fillStyle = C.ink;
    const val = typed(q, p / 0.8);
    g.fillText(val, x + 42, 101);
    if (step === 0 && blink) g.fillRect(x + 43 + g.measureText(val).width, 89, 2, 24);
    const cw = (w - 24) / 3;
    if (!done) {
      for (let i = 0; i < 3; i++) {
        if (waiting) {
          skeleton(g, x + i * (cw + 12), 142, cw, 110, now + i * 120);
          skeleton(g, x + i * (cw + 12), 262, cw * 0.8, 14, now);
          skeleton(g, x + i * (cw + 12), 286, cw * 0.4, 14, now);
        } else {
          g.strokeStyle = C.edge;
          g.setLineDash([5, 5]);
          rr(g, x + i * (cw + 12), 142, cw, 168, 12);
          g.stroke();
          g.setLineDash([]);
        }
      }
      if (!waiting) {
        g.font = `500 14px ${SANS}`;
        g.fillStyle = C.dim;
        g.fillText('Scrivi cosa cerchi e premi invio', x + 12, 230);
      }
      return;
    }
    g.font = `500 14px ${SANS}`;
    g.fillStyle = C.teal;
    g.fillText('3 risultati per "running"', x, 146);
    const items: Array<[string, string]> = [['Scarpa Running X', '€ 89,90'], ['Calze running', '€ 9,90'], ['Giacca running', '€ 74,00']];
    items.forEach(([n, pr], i) => {
      const k = Math.min(1, Math.max(0, t * 3 - i * 0.5));
      g.globalAlpha = k;
      const cx = x + i * (cw + 12), cy = 160 + (1 - k) * 14;
      g.strokeStyle = C.edge;
      rr(g, cx, cy, cw, 156, 12);
      g.stroke();
      const grd = g.createLinearGradient(cx, cy, cx + cw, cy + 90);
      grd.addColorStop(0, ['#3a2a52', '#1f3b44', '#4a2a1f'][i]);
      grd.addColorStop(1, '#141826');
      g.fillStyle = grd;
      rr(g, cx + 8, cy + 8, cw - 16, 82, 8);
      g.fill();
      g.font = `600 13.5px ${SANS}`;
      g.fillStyle = C.ink;
      g.fillText(fit(g, n, cw - 20), cx + 10, cy + 112);
      g.font = `700 15px ${SANS}`;
      g.fillStyle = C.yellow;
      g.fillText(pr, cx + 10, cy + 136);
      g.globalAlpha = 1;
    });
    return;
  }
  // ordine
  if (done) {
    g.fillStyle = 'rgba(143,214,196,0.12)';
    g.beginPath();
    g.arc(SCREEN_W / 2, 140, 40 * Math.min(1, t * 3), 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = C.teal;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(SCREEN_W / 2 - 16, 140);
    g.lineTo(SCREEN_W / 2 - 4, 153);
    g.lineTo(SCREEN_W / 2 + 18, 127);
    g.stroke();
    g.textAlign = 'center';
    g.font = `800 24px ${SANS}`;
    g.fillStyle = C.ink;
    g.fillText('Ordine n. 5821 confermato', SCREEN_W / 2, 222);
    g.font = `500 15px ${SANS}`;
    g.fillStyle = C.soft;
    g.fillText('Totale € 99,80 · riceverai una email di conferma', SCREEN_W / 2, 256);
    g.textAlign = 'left';
    return;
  }
  g.font = `800 22px ${SANS}`;
  g.fillStyle = C.ink;
  g.fillText('Il tuo carrello', x, 92);
  const rows: Array<[string, string]> = [['Scarpa Running X', '€ 89,90'], ['Calze running', '€ 9,90']];
  g.font = `500 16px ${SANS}`;
  rows.forEach(([n, pr], i) => {
    g.fillStyle = C.ink;
    g.fillText(`1 × ${n}`, x, 132 + i * 34);
    g.textAlign = 'right';
    g.fillStyle = C.soft;
    g.fillText(pr, x + w, 132 + i * 34);
    g.textAlign = 'left';
  });
  g.strokeStyle = C.edge;
  g.beginPath();
  g.moveTo(x, 190);
  g.lineTo(x + w, 190);
  g.stroke();
  g.font = `700 17px ${SANS}`;
  g.fillStyle = C.ink;
  g.fillText('Totale', x, 218);
  g.textAlign = 'right';
  g.fillText('€ 99,80', x + w, 218);
  g.textAlign = 'left';
  const press = step === 0 && t > 0.7;
  button(g, x, 258, w, 'Conferma ordine', waiting ? 'wait' : press ? 'press' : 'idle', now);
  if (step === 0) {
    // il puntatore va sul pulsante
    const k = Math.min(1, t / 0.7);
    const px = x + w * 0.2 + (w * 0.5 - w * 0.2) * k, py = 150 + (279 - 150) * k;
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(px, py + 20);
    g.lineTo(px + 5, py + 15);
    g.lineTo(px + 13, py + 15);
    g.closePath();
    g.fill();
  }
}

/* ---------- API ---------- */

function api(g: G, a: FlowAction, v: FlowView) {
  const { step, t, now } = v;
  const live = step >= 0 && FLOW_STEPS[step].at === 1;
  frame(g, `api · ${FLOW_NODES[1].tech}`, 1, live || step === 1 || step === 3 || step === 5);
  g.font = `500 15.5px ${MONO}`;
  const lines: Array<{ text: string; p: number; cur: boolean }> = [];
  const shown = a.log.filter(([s]) => s <= step);
  const byStep = new Map<number, number>();
  for (const [s] of a.log) byStep.set(s, (byStep.get(s) ?? 0) + 1);
  const seen = new Map<number, number>();
  for (const [s, text] of shown) {
    const k = seen.get(s) ?? 0;
    seen.set(s, k + 1);
    const n = byStep.get(s)!;
    // le righe del passo in corso compaiono una dopo l'altra; quelle di passo 1 quando la richiesta arriva
    const p = s < step ? 1 : s === 1 ? (t - 0.85) / 0.15 : (t * n - k) * 1.4;
    if (p <= 0) continue;
    lines.push({ text, p, cur: s === step && p < 1.4 });
  }
  if (!lines.length) {
    g.fillStyle = C.dim;
    g.fillText('Tomcat avviato sulla porta 8080', 24, HEAD + 34);
    g.fillText('in ascolto…', 24, HEAD + 62);
    return;
  }
  const lh = 30, max = Math.floor((SCREEN_H - HEAD - 20) / lh);
  const vis = lines.slice(-max);
  vis.forEach((l, i) => {
    const y = HEAD + 30 + i * lh;
    const time = `12:04:0${Math.min(9, i + 1)}`;
    g.fillStyle = C.dim;
    g.fillText(time, 20, y);
    const ok = /✓|200|201/.test(l.text);
    const io = i === 0 && step >= 1 && l.text.startsWith(a.msgs[1].head.split(' ')[0]);
    g.fillStyle = l.cur ? C.ink : ok ? C.teal : io ? C.yellow : '#c9c5d2';
    g.fillText(fit(g, typed(l.text, l.p), SCREEN_W - 130), 112, y);
    if (l.cur && Math.floor(now / 400) % 2 === 0) {
      g.fillRect(113 + g.measureText(typed(l.text, l.p)).width, y - 9, 8, 18);
    }
  });
}

/* ---------- Database ---------- */

function db(g: G, a: FlowAction, v: FlowView) {
  const { step, t, now } = v;
  const tb = a.table;
  const live = step === 4;
  frame(g, `postgres › ${tb.name}`, 2, live);
  const x = 18, w = SCREEN_W - 36;
  const top = HEAD + 14;
  // la query in alto, da quando arriva
  let qy = top;
  if (step >= 4 || (step === 3 && t > 0.9)) {
    g.font = `500 13.5px ${MONO}`;
    g.fillStyle = C.blue;
    const q = a.msgs[3].body;
    g.fillText(fit(g, q, w), x, qy + 8);
    qy += 26;
  }
  const cols = tb.cols.length;
  const widths = cols === 3 ? [0.14, 0.58, 0.28] : [0.18, 0.18, 0.22, 0.42];
  const rows = tb.insert && (step > 4 || (step === 4 && t > 0.5)) ? [...tb.rows, tb.insert] : tb.rows;
  const rh = Math.min(36, (SCREEN_H - qy - 44) / (tb.rows.length + (tb.insert ? 2 : 1)));
  const drawRow = (cells: string[], y: number, head: boolean) => {
    let cx = x + 12;
    cells.forEach((c, i) => {
      g.font = head ? `700 13px ${MONO}` : `500 14.5px ${MONO}`;
      g.fillText(fit(g, c, widths[i] * w - 14), cx, y + rh / 2);
      cx += widths[i] * w;
    });
  };
  g.fillStyle = C.soft;
  drawRow(tb.cols, qy + 4, true);
  g.strokeStyle = C.edge;
  g.beginPath();
  g.moveTo(x, qy + rh + 4);
  g.lineTo(x + w, qy + rh + 4);
  g.stroke();
  // al passo 4 la scansione scende tra le righe e si ferma su quelle che rispondono alla query
  const scan = step === 4 && !tb.insert ? Math.min(tb.rows.length - 1, Math.floor(t * 1.6 * tb.rows.length)) : -1;
  rows.forEach((r, i) => {
    const y = qy + rh + 6 + i * rh;
    const isNew = !!tb.insert && i === tb.rows.length;
    const found = tb.hits.includes(i) && (step > 4 || (step === 4 && scan >= i));
    if (i === scan || found || isNew) {
      const flash = isNew && step === 4 ? 0.35 + 0.25 * Math.sin(now / 90) : 0;
      g.fillStyle = found || isNew ? `rgba(143,214,196,${(step >= 5 ? 0.14 : 0.22) + flash})` : 'rgba(122,162,255,0.16)';
      rr(g, x, y + 2, w, rh - 4, 7);
      g.fill();
    }
    g.fillStyle = found || isNew ? C.ink : '#bdb9c7';
    drawRow(r, y, false);
  });
  const fy = qy + rh + 10 + rows.length * rh + 10;
  g.font = `500 13.5px ${MONO}`;
  if (step >= 5 || (step === 4 && t > 0.7)) {
    g.fillStyle = C.teal;
    g.fillText(tb.insert ? 'INSERT 0 1 · UPDATE 2 · COMMIT' : `(${tb.hits.length} ${tb.hits.length === 1 ? 'riga' : 'righe'})`, x, Math.min(SCREEN_H - 16, fy));
  } else if (step < 3) {
    g.fillStyle = C.dim;
    g.fillText(`${tb.rows.length} righe · in attesa di query`, x, Math.min(SCREEN_H - 16, fy));
  }
}

/** Disegna la schermata del nodo (0 browser, 1 API, 2 database) allo stato v. */
export function drawScreen(g: G, node: number, v: FlowView) {
  const a = FLOW_ACTIONS[v.action];
  g.save();
  if (node === 0) browser(g, a, v);
  else if (node === 1) api(g, a, v);
  else db(g, a, v);
  g.restore();
}

/** Il messaggio del passo in movimento (richiesta HTTP, query, righe, risposta), o null se il passo sta su un nodo. */
export function stepMsg(action: number, step: number) {
  const m = FLOW_ACTIONS[action].msgs[step as 1 | 3 | 5 | 6];
  if (!m) return null;
  const st = FLOW_STEPS[step];
  return { ...m, back: st.to! < st.from!, from: FLOW_NODES[st.from!].name, to: FLOW_NODES[st.to!].name };
}

/** Disegna la "busta" del messaggio in viaggio: titolo colorato (rosso all'andata, verde al ritorno) e corpo. */
export function drawMsg(g: G, action: number, step: number) {
  const m = stepMsg(action, step);
  g.clearRect(0, 0, MSG_W, MSG_H);
  if (!m) return;
  const col = m.back ? C.teal : C.red;
  g.fillStyle = 'rgba(11,13,21,0.96)';
  rr(g, 3, 3, MSG_W - 6, MSG_H - 6, 16);
  g.fill();
  g.strokeStyle = col;
  g.lineWidth = 3;
  g.stroke();
  g.textBaseline = 'middle';
  g.font = `600 14px ${MONO}`;
  g.fillStyle = C.soft;
  g.fillText(`${m.from} → ${m.to}`, 22, 30);
  g.font = `700 24px ${MONO}`;
  g.fillStyle = col;
  g.fillText(fit(g, m.head, MSG_W - 44), 22, 66);
  g.font = `500 16px ${MONO}`;
  g.fillStyle = '#d8d4dc';
  g.fillText(fit(g, m.body, MSG_W - 44), 22, 108);
}
