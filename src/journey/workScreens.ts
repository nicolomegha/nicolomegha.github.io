import { method, releases, type Phase, type Release } from '../data/profile';

// Le schermate dentro alle carte 3D delle sezioni "Come lavoro" e "Deploy", disegnate su canvas.
// Ogni funzione riceve t, i secondi da quando la carta è arrivata davanti: le animazioni ripartono a ogni arrivo,
// e con t grande mostrano lo stato finale (così le carte dietro restano leggibili e ferme).

export const CARD_W = 1024, CARD_H = 680;

const MONO = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';
const SANS = '"Instrument Sans", system-ui, sans-serif';
const INK = '#f2efec', SOFT = '#8a8796', DIM = '#4a4856', RED = '#ff6a40', TEAL = '#8fd6c4', BLUE = '#8fb4ff', FIG = '#5aa9ff';
const LINE = 'rgba(255,255,255,0.14)', PANEL = 'rgba(255,255,255,0.045)';
const TAU = Math.PI * 2;

type G = CanvasRenderingContext2D;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

function box(g: G, x: number, y: number, w: number, h: number, r: number | number[], fill?: string, stroke?: string, lw = 2) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}

function text(g: G, s: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = 'left') {
  g.font = font;
  g.fillStyle = color;
  g.textAlign = align;
  g.fillText(s, x, y);
  g.textAlign = 'left';
}

/** Testo a capo entro maxW; restituisce la y dopo l'ultima riga. */
function wrap(g: G, s: string, x: number, y: number, maxW: number, lh: number, font: string, color: string) {
  g.font = font;
  g.fillStyle = color;
  let line = '';
  for (const w of s.split(' ')) {
    const next = line ? `${line} ${w}` : w;
    if (g.measureText(next).width > maxW && line) { g.fillText(line, x, y); y += lh; line = w; } else line = next;
  }
  if (line) { g.fillText(line, x, y); y += lh; }
  return y;
}

function chips(g: G, items: string[], x: number, y: number, color = INK) {
  g.font = `600 19px ${MONO}`;
  for (const it of items) {
    const w = g.measureText(it).width + 28;
    box(g, x, y - 26, w, 38, 19, 'rgba(255,255,255,0.06)', 'rgba(255,255,255,0.2)');
    g.fillStyle = color;
    g.fillText(it, x + 14, y);
    x += w + 10;
  }
}

/** La finestra: fondo scuro, barra con i tre pallini e il titolo. */
function frame(g: G, title: string, right?: string) {
  g.clearRect(0, 0, CARD_W, CARD_H);
  box(g, 2, 2, CARD_W - 4, CARD_H - 4, 26, 'rgba(9,11,18,0.985)', 'rgba(255,255,255,0.16)');
  g.fillStyle = 'rgba(255,255,255,0.05)';
  g.beginPath();
  g.roundRect(2, 2, CARD_W - 4, 58, [26, 26, 0, 0]);
  g.fill();
  ['#ff4a1c', '#5b5868', '#5b5868'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(34 + i * 26, 31, 8, 0, TAU); g.fill(); });
  text(g, title, CARD_W / 2, 39, `500 22px ${MONO}`, SOFT, 'center');
  if (right) text(g, right, CARD_W - 30, 39, `600 18px ${MONO}`, DIM, 'right');
}

const spinner = (t: number) => '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏'[Math.floor(t * 10) % 10];

/* ---------- Come lavoro ---------- */

/** Progetto: il mockup della Quality Workstation in Figma, prima a fil di ferro e poi ad alta fedeltà. */
function design(g: G, t: number) {
  frame(g, 'quality-workstation.fig', 'tablet');
  const hi = clamp((t - 1.2) / 0.8);
  const wire = (fill: string) => (hi > 0 ? fill : 'rgba(255,255,255,0.03)');
  // coda di revisione
  box(g, 34, 84, 250, 560, 16, wire(PANEL), LINE);
  text(g, 'Coda di revisione', 54, 122, `700 21px ${SANS}`, hi > 0 ? INK : SOFT);
  const queue = [['PN-2041', '3 difetti'], ['PN-2042', '1 difetto'], ['PN-2045', 'nessuno'], ['PN-2047', '2 difetti'], ['PN-2050', 'in attesa']];
  queue.forEach(([id, d], i) => {
    const y = 146 + i * 76;
    box(g, 50, y, 218, 62, 12, i === 0 && hi > 0 ? 'rgba(255,106,64,0.16)' : wire('rgba(255,255,255,0.04)'), i === 0 && hi > 0 ? 'rgba(255,106,64,0.6)' : LINE);
    if (hi > 0) {
      text(g, id, 66, y + 27, `600 19px ${MONO}`, INK);
      text(g, d, 66, y + 51, `500 17px ${SANS}`, i === 0 ? RED : SOFT);
    } else { box(g, 66, y + 14, 110, 12, 6, 'rgba(255,255,255,0.12)'); box(g, 66, y + 36, 70, 10, 5, 'rgba(255,255,255,0.08)'); }
  });
  // scansione dello pneumatico con i difetti
  box(g, 300, 84, 400, 560, 16, wire('rgba(0,0,0,0.35)'), LINE);
  const cx = 500, cy = 352;
  [170, 132, 96, 60].forEach((r, i) => {
    g.strokeStyle = hi > 0 ? `rgba(242,239,236,${0.5 - i * 0.08})` : 'rgba(255,255,255,0.15)';
    g.lineWidth = i === 0 ? 26 * hi + 2 : 2;
    g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
  });
  if (hi > 0) {
    [[0.6, 150, 'D1 bolla'], [2.4, 112, 'D2 taglio'], [4.3, 168, 'D3 usura']].forEach(([a, r, l], i) => {
      const x = cx + Math.cos(a as number) * (r as number), y = cy + Math.sin(a as number) * (r as number);
      const pulse = 1 + Math.sin(t * 4 + i) * 0.25;
      g.fillStyle = `rgba(255,74,28,${0.25 * hi})`; g.beginPath(); g.arc(x, y, 20 * pulse, 0, TAU); g.fill();
      g.fillStyle = RED; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill();
      text(g, l as string, x + 14, y - 14, `600 16px ${MONO}`, INK);
    });
    text(g, 'Scansione 3D · illuminazione multiluce', 320, 624, `500 16px ${SANS}`, SOFT);
  }
  // esito e decisione
  box(g, 716, 84, 274, 330, 16, wire(PANEL), LINE);
  text(g, 'Esito NDT', 736, 122, `700 21px ${SANS}`, hi > 0 ? INK : SOFT);
  [['Shearografia', 'conforme'], ['Ultrasuoni', 'da verificare']].forEach(([k, v], i) => {
    const y = 160 + i * 52;
    if (hi > 0) { text(g, k, 736, y, `500 18px ${SANS}`, SOFT); text(g, v, 970, y, `600 18px ${SANS}`, i === 0 ? TEAL : RED, 'right'); }
    else box(g, 736, y - 14, 220, 12, 6, 'rgba(255,255,255,0.1)');
  });
  [['Accetta', TEAL], ['Scarta', RED], ['Rimanda a test', SOFT]].forEach(([l, c], i) => {
    const y = 268 + i * 46;
    box(g, 736, y, 234, 38, 10, hi > 0 ? `${c}22` : 'rgba(255,255,255,0.03)', hi > 0 ? c : LINE);
    if (hi > 0) text(g, l, 853, y + 26, `700 18px ${SANS}`, c, 'center');
  });
  box(g, 716, 430, 274, 214, 16, wire(PANEL), LINE);
  text(g, 'Firma e storico', 736, 466, `700 21px ${SANS}`, hi > 0 ? INK : SOFT);
  ['10:42 · scansione', '10:44 · NDT', '10:51 · in revisione'].forEach((l, i) => {
    if (hi > 0) text(g, l, 736, 504 + i * 34, `500 17px ${MONO}`, SOFT);
    else box(g, 736, 492 + i * 34, 180, 10, 5, 'rgba(255,255,255,0.08)');
  });
  // la selezione di Figma passa da un componente all'altro
  const sel = [[34, 84, 250, 560], [300, 84, 400, 560], [736, 268, 234, 130], [716, 430, 274, 214]];
  const k = Math.floor(t / 1.6) % sel.length;
  const [sx, sy, sw, sh] = sel[k];
  g.strokeStyle = FIG; g.lineWidth = 3; g.strokeRect(sx - 4, sy - 4, sw + 8, sh + 8);
  g.fillStyle = INK;
  [[sx - 4, sy - 4], [sx + sw + 4, sy - 4], [sx - 4, sy + sh + 4], [sx + sw + 4, sy + sh + 4]].forEach(([x, y]) => { g.fillRect(x - 6, y - 6, 12, 12); g.strokeRect(x - 6, y - 6, 12, 12); });
  const lbl = `${sw} × ${sh}`;
  g.font = `600 16px ${MONO}`;
  const lw = g.measureText(lbl).width + 16;
  box(g, sx + sw / 2 - lw / 2, sy + sh + 12, lw, 26, 6, FIG);
  text(g, lbl, sx + sw / 2, sy + sh + 31, `600 16px ${MONO}`, '#06101f', 'center');
  // il cursore
  const px = sx + sw * 0.7, py = sy + sh * 0.35;
  g.fillStyle = INK; g.strokeStyle = '#06101f'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(px, py); g.lineTo(px, py + 30); g.lineTo(px + 8, py + 23); g.lineTo(px + 20, py + 22); g.closePath(); g.fill(); g.stroke();
}

const KEYWORDS = new Set(['import', 'from', 'export', 'const', 'function', 'return', 'class', 'async', 'await']);

function code(g: G, lines: string[], x: number, y: number, chars: number, lh: number) {
  g.font = `500 19px ${MONO}`;
  const cw = g.measureText('M').width;
  let left = chars, cx = x, cy = y;
  lines.forEach((line, n) => {
    if (left < 0) return;
    const ly = y + n * lh;
    const tokens = line.slice(0, left).match(/@\w+|"[^"]*"?|'[^']*'?|\w+|\s+|./g) ?? [];
    let lx = x;
    tokens.forEach((tk, i) => {
      g.fillStyle = tk.startsWith('@') ? BLUE : tk.startsWith('"') || tk.startsWith("'") ? TEAL : KEYWORDS.has(tk) ? RED : /^[A-Z]/.test(tk) ? '#f3c77a' : tokens[i + 1] === '(' ? BLUE : INK;
      g.fillText(tk, lx, ly);
      lx += tk.length * cw;
    });
    cx = lx; cy = ly;
    left -= line.length + 1;
  });
  return { cx, cy };
}

const JAVA = [
  '@RestController',
  '@RequestMapping("/api/checkin")',
  'class CheckinController {',
  '  @PostMapping',
  '  Obiettivi invia(',
  '      @Valid @RequestBody Checkin c,',
  '      @AuthenticationPrincipal Utente u) {',
  '    return checkin.ricalcola(u, c);',
  '  }',
  '}',
];
const TSX = [
  'export function Checkin() {',
  '  const [peso, setPeso] = useState(0);',
  '  async function invia() {',
  '    const o = await api.post<Obiettivi>(',
  "      '/api/checkin', { peso });",
  '    setObiettivi(o);',
  '  }',
  '  return <Modulo onSubmit={invia} />;',
  '}',
];

/** Sviluppo: lo stesso pezzo di prodotto scritto in Spring Boot e in React, fianco a fianco. */
function build(g: G, t: number) {
  frame(g, 'CheckinController.java  ·  Checkin.tsx');
  g.strokeStyle = LINE; g.lineWidth = 2;
  g.beginPath(); g.moveTo(512, 60); g.lineTo(512, 600); g.stroke();
  text(g, 'BACKEND · Java 21 · Spring Boot 3', 34, 98, `700 16px ${MONO}`, DIM);
  text(g, 'FRONTEND · React 19 · TypeScript', 534, 98, `700 16px ${MONO}`, DIM);
  const n = Math.floor(t * 70);
  const a = code(g, JAVA, 34, 146, n, 40);
  const jl = JAVA.join('\n').length;
  const b = code(g, TSX, 534, 146, n - jl, 40);
  const blink = Math.floor(t * 2.5) % 2 === 0;
  if (blink) { const c = n < jl ? a : b; g.fillStyle = RED; g.fillRect(c.cx + 2, c.cy - 20, 3, 26); }
  const done = n > jl + TSX.join('\n').length;
  box(g, 2, 600, CARD_W - 4, 76, [0, 0, 24, 24], 'rgba(255,255,255,0.04)');
  text(g, done ? '✓ migrazione Flyway applicata · PostgreSQL' : `${spinner(t)} scrivo e compilo…`, 34, 646, `600 19px ${MONO}`, done ? TEAL : SOFT);
  if (done) text(g, 'API REST · JPA / Hibernate', CARD_W - 34, 646, `600 19px ${MONO}`, SOFT, 'right');
}

/** AI: il coach di FormaAI risponde sui dati dell'utente, e la modifica al menu aspetta la conferma. */
function ai(g: G, t: number) {
  frame(g, 'FormaAI · coach', 'Groq LLM');
  const bubble = (s: string, right: boolean, y: number, a: number) => {
    g.globalAlpha = a;
    g.font = `500 23px ${SANS}`;
    const maxW = 560;
    const words = s.split(' ');
    const rows: string[] = [];
    let line = '';
    for (const w of words) { const nx = line ? `${line} ${w}` : w; if (g.measureText(nx).width > maxW && line) { rows.push(line); line = w; } else line = nx; }
    rows.push(line);
    const w = Math.max(...rows.map((r) => g.measureText(r).width)) + 44;
    const h = rows.length * 32 + 26;
    const x = right ? CARD_W - 50 - w : 50;
    box(g, x, y, w, h, 22, right ? 'rgba(255,106,64,0.2)' : PANEL, right ? 'rgba(255,106,64,0.5)' : LINE);
    rows.forEach((r, i) => text(g, r, x + 22, y + 40 + i * 32, `500 23px ${SANS}`, INK));
    g.globalAlpha = 1;
    return y + h + 22;
  };
  let y = 96;
  y = bubble('Stasera ho poco tempo: cosa posso cenare?', true, y, clamp(t / 0.4));
  if (t > 0.9 && t < 2.2) {
    box(g, 50, y, 110, 54, 22, PANEL, LINE);
    [0, 1, 2].forEach((i) => { g.fillStyle = `rgba(242,239,236,${0.35 + 0.65 * Math.max(0, Math.sin(t * 6 - i))})`; g.beginPath(); g.arc(82 + i * 24, y + 27, 6, 0, TAU); g.fill(); });
  }
  if (t >= 2.2) y = bubble('Oggi ti mancano ancora proteine. Ti propongo un’omelette con spinaci e pane integrale: 15 minuti.', false, y, clamp((t - 2.2) / 0.4));
  if (t >= 3.2) {
    const a = clamp((t - 3.2) / 0.4);
    g.globalAlpha = a;
    box(g, 50, y, 560, 132, 18, 'rgba(143,214,196,0.08)', 'rgba(143,214,196,0.45)');
    text(g, 'Modifica al menu · cena di oggi', 74, y + 40, `700 21px ${SANS}`, TEAL);
    const press = t > 4.6 && t < 5.1;
    box(g, 74, y + 64, 130, 44, 12, press ? TEAL : 'rgba(143,214,196,0.2)', TEAL);
    text(g, t > 4.6 ? '✓ Applicata' : 'Applica', 139, y + 93, `700 18px ${SANS}`, press ? '#06101f' : TEAL, 'center');
    box(g, 216, y + 64, 120, 44, 12, undefined, LINE);
    text(g, 'Annulla', 276, y + 93, `600 18px ${SANS}`, SOFT, 'center');
    text(g, 'si applica solo se confermi', 354, y + 93, `500 17px ${SANS}`, SOFT);
    g.globalAlpha = 1;
  }
  chips(g, ['consenso AI ✓', 'quota giornaliera', 'dati dell’utente'], 50, 640, SOFT);
}

/** Sicurezza: la sessione con refresh token a rotazione, e i consensi separati. */
function secure(g: G, t: number) {
  frame(g, 'auth · sessione', 'Spring Security');
  const bx = 90, ax = 560;
  [[bx, 'Browser'], [ax, 'API']].forEach(([x, l]) => {
    text(g, l as string, x as number, 104, `700 20px ${MONO}`, INK, 'center');
    g.strokeStyle = LINE; g.lineWidth = 2; g.setLineDash([6, 8]);
    g.beginPath(); g.moveTo(x as number, 120); g.lineTo(x as number, 600); g.stroke(); g.setLineDash([]);
  });
  const msgs: Array<[boolean, string, string, string]> = [
    [true, 'POST /auth/login', '', INK],
    [false, 'access token · breve durata', 'Set-Cookie: refresh · HttpOnly · Secure', TEAL],
    [true, 'POST /auth/refresh', 'il cookie viaggia da solo', INK],
    [false, 'nuovo refresh token', 'il vecchio è revocato: rotazione', RED],
  ];
  msgs.forEach(([right, a, b, c], i) => {
    const k = clamp((t - i * 0.9) / 0.6);
    if (k <= 0) return;
    const y = 170 + i * 110;
    const x0 = right ? bx : ax, x1 = right ? ax : bx;
    const xe = x0 + (x1 - x0) * k;
    g.strokeStyle = c; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x0, y); g.lineTo(xe, y); g.stroke();
    const d = right ? 1 : -1;
    g.fillStyle = c; g.beginPath(); g.moveTo(xe, y); g.lineTo(xe - d * 14, y - 8); g.lineTo(xe - d * 14, y + 8); g.closePath(); g.fill();
    g.globalAlpha = k;
    text(g, a, (bx + ax) / 2, y - 14, `600 19px ${MONO}`, c, 'center');
    if (b) text(g, b, (bx + ax) / 2, y + 32, `500 17px ${MONO}`, SOFT, 'center');
    g.globalAlpha = 1;
  });
  // privacy by design
  const px = 660;
  box(g, px, 84, 330, 380, 16, PANEL, LINE);
  text(g, 'Privacy by design', px + 22, 124, `700 22px ${SANS}`, INK);
  [['Dati sanitari', 3.4], ['Uso dell’AI', 3.8]].forEach(([l, at], i) => {
    const y = 160 + i * 58;
    const on = t > (at as number);
    box(g, px + 22, y, 286, 46, 12, on ? 'rgba(143,214,196,0.12)' : 'rgba(255,255,255,0.03)', on ? 'rgba(143,214,196,0.5)' : LINE);
    text(g, l as string, px + 40, y + 30, `600 19px ${SANS}`, INK);
    box(g, px + 246, y + 11, 46, 24, 12, on ? TEAL : 'rgba(255,255,255,0.15)');
    g.fillStyle = '#06101f'; g.beginPath(); g.arc(px + (on ? 280 : 258), y + 23, 9, 0, TAU); g.fill();
  });
  text(g, 'consensi separati e versionati', px + 22, 306, `500 17px ${SANS}`, SOFT);
  box(g, px + 22, 330, 286, 44, 12, undefined, LINE);
  text(g, 'Esporta i miei dati', px + 165, 359, `600 18px ${SANS}`, INK, 'center');
  box(g, px + 22, 386, 286, 44, 12, 'rgba(255,74,28,0.1)', 'rgba(255,74,28,0.5)');
  text(g, 'Cancella l’account', px + 165, 415, `600 18px ${SANS}`, RED, 'center');
  box(g, px, 482, 330, 118, 16, PANEL, LINE);
  text(g, 'In Prisma · AIRES', px + 22, 520, `700 18px ${MONO}`, SOFT);
  chips(g, ['CVSS', 'EPSS', 'KEV'], px + 22, 572, INK);
}

const TESTS: Array<[string, string]> = [
  ['$ mvn verify', 'cmd'],
  ['Testcontainers · PostgreSQL avviato', 'info'],
  ['✓ AuthServiceTest', 'ok'],
  ['✓ RefreshTokenRotationIT', 'ok'],
  ['✓ CheckinControllerIT', 'ok'],
  ['$ npm run test', 'cmd'],
  ['✓ Diario.test.tsx', 'ok'],
  ['✓ Checkin.test.tsx', 'ok'],
  ['$ npx playwright test', 'cmd'],
  ['✓ accesso › diario › check-in', 'ok'],
  ['✓ funziona anche offline', 'ok'],
];

/** Test: backend, componenti ed end-to-end, uno dopo l'altro. */
function test(g: G, t: number) {
  frame(g, 'terminale · test', 'JUnit · Vitest · Playwright');
  const shown = Math.min(TESTS.length, Math.floor(t / 0.38) + 1);
  TESTS.slice(0, shown).forEach(([l, kind], i) => {
    const y = 108 + i * 42;
    const last = i === shown - 1 && shown < TESTS.length;
    const c = kind === 'cmd' ? TEAL : kind === 'info' ? SOFT : INK;
    const s = last && kind === 'ok' ? `${spinner(t)} ${l.slice(2)}` : l;
    text(g, kind === 'cmd' ? s : `  ${s}`, 40, y, `500 22px ${MONO}`, last && kind === 'ok' ? SOFT : c);
    if (kind === 'ok' && !last) { g.fillStyle = TEAL; g.font = `500 22px ${MONO}`; g.fillText('  ✓', 40, y); }
  });
  if (shown >= TESTS.length && t > TESTS.length * 0.38 + 0.3) {
    box(g, 30, 590, CARD_W - 60, 58, 14, 'rgba(143,214,196,0.12)', 'rgba(143,214,196,0.5)');
    text(g, 'tutto verde · pronto per il merge', 54, 628, `700 22px ${MONO}`, TEAL);
    text(g, 'regression check ✓', CARD_W - 54, 628, `600 19px ${MONO}`, SOFT, 'right');
  }
}

/** Rilascio: i job della CI su GitHub Actions, poi gli ambienti con Docker Compose. */
function ship(g: G, t: number) {
  frame(g, 'GitHub Actions · ci.yml', 'push su main');
  const jobs = [['backend', 'JUnit + Testcontainers'], ['frontend', 'Vitest'], ['e2e', 'Playwright'], ['immagine', 'Docker']];
  const bw = 214, gap = 24, x0 = 34, y0 = 100;
  jobs.forEach(([n, d], i) => {
    const x = x0 + i * (bw + gap);
    const st = t > 0.6 + i * 1.0 + 0.9 ? 'ok' : t > 0.6 + i * 1.0 ? 'run' : 'wait';
    if (i > 0) { g.strokeStyle = st === 'wait' ? LINE : TEAL; g.lineWidth = 3; g.beginPath(); g.moveTo(x - gap, y0 + 60); g.lineTo(x, y0 + 60); g.stroke(); }
    box(g, x, y0, bw, 120, 16, st === 'ok' ? 'rgba(143,214,196,0.1)' : PANEL, st === 'ok' ? 'rgba(143,214,196,0.6)' : st === 'run' ? 'rgba(255,106,64,0.6)' : LINE);
    text(g, st === 'ok' ? '✓' : st === 'run' ? spinner(t) : '○', x + 20, y0 + 44, `700 24px ${MONO}`, st === 'ok' ? TEAL : st === 'run' ? RED : DIM);
    text(g, n, x + 52, y0 + 44, `700 22px ${MONO}`, INK);
    text(g, d, x + 20, y0 + 88, `500 18px ${SANS}`, SOFT);
  });
  const k = t - 4.8;
  box(g, 34, 262, CARD_W - 68, 250, 16, 'rgba(0,0,0,0.35)', LINE);
  text(g, '$ docker compose up -d', 58, 304, `600 22px ${MONO}`, k > 0 ? TEAL : DIM);
  [['db', 'PostgreSQL', 'healthy'], ['api', 'Spring Boot', 'healthy'], ['web', 'React · PWA', 'pronto']].forEach(([n, d, s], i) => {
    if (k < 0.3 + i * 0.5) return;
    const y = 352 + i * 46;
    text(g, `  ${n.padEnd(5, ' ')}`, 58, y, `500 22px ${MONO}`, INK);
    text(g, d, 200, y, `500 21px ${SANS}`, SOFT);
    text(g, `✓ ${s}`, CARD_W - 60, y, `600 21px ${MONO}`, TEAL, 'right');
  });
  if (k > 2) text(g, '➜ online', 58, 492, `700 22px ${MONO}`, RED);
  chips(g, ['performance', 'sicurezza', 'SEO', 'manutenzione'], 34, 590, SOFT);
}

const PHASES: Record<Phase['id'], (g: G, t: number) => void> = { design, build, ai, secure, test, ship };

export function drawPhase(g: G, i: number, t: number) {
  PHASES[method.phases[i].id](g, t);
}

/* ---------- Deploy ---------- */

function preview(g: G, look: Release['look'], t: number, x: number, y: number, w: number, h: number) {
  box(g, x, y, w, h, 18, 'rgba(0,0,0,0.3)', LINE);
  const cx = x + w / 2, cy = y + h / 2;
  if (look === 'phone') {
    box(g, cx - 92, y + 30, 184, h - 60, 26, 'rgba(255,255,255,0.04)', 'rgba(255,255,255,0.4)', 3);
    text(g, 'Oggi', cx - 66, y + 82, `700 20px ${SANS}`, INK);
    const k = clamp(t / 1.4);
    g.lineWidth = 14; g.strokeStyle = 'rgba(255,255,255,0.1)';
    g.beginPath(); g.arc(cx, y + 170, 56, 0, TAU); g.stroke();
    g.strokeStyle = RED; g.beginPath(); g.arc(cx, y + 170, 56, -Math.PI / 2, -Math.PI / 2 + TAU * 0.72 * k); g.stroke();
    text(g, `${Math.round(1640 * k)}`, cx, y + 178, `700 24px ${MONO}`, INK, 'center');
    text(g, 'kcal', cx, y + 202, `500 14px ${SANS}`, SOFT, 'center');
    [['Proteine', 0.62, TEAL], ['Carboidrati', 0.8, BLUE], ['Grassi', 0.45, '#f3c77a']].forEach(([l, v, c], i) => {
      const yy = y + 262 + i * 44;
      text(g, l as string, cx - 66, yy, `500 15px ${SANS}`, SOFT);
      box(g, cx - 66, yy + 8, 132, 8, 4, 'rgba(255,255,255,0.1)');
      box(g, cx - 66, yy + 8, 132 * (v as number) * k, 8, 4, c as string);
    });
  } else if (look === 'scan') {
    [110, 84, 58, 34].forEach((r, i) => { g.strokeStyle = `rgba(242,239,236,${0.5 - i * 0.1})`; g.lineWidth = i === 0 ? 18 : 2; g.beginPath(); g.arc(cx, cy - 20, r, 0, TAU); g.stroke(); });
    const sweep = (t * 1.4) % TAU;
    g.strokeStyle = 'rgba(90,169,255,0.8)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(cx, cy - 20); g.lineTo(cx + Math.cos(sweep) * 124, cy - 20 + Math.sin(sweep) * 124); g.stroke();
    [[0.7, 100], [2.6, 70], [4.4, 108]].forEach(([a, r], i) => {
      if (t < 0.6 + i * 0.5) return;
      g.fillStyle = RED; g.beginPath(); g.arc(cx + Math.cos(a) * r, cy - 20 + Math.sin(a) * r, 8, 0, TAU); g.fill();
    });
    [['Accetta', TEAL], ['Scarta', RED]].forEach(([l, c], i) => {
      box(g, cx - 120 + i * 124, y + h - 70, 116, 40, 10, `${c}22`, c);
      text(g, l, cx - 62 + i * 124, y + h - 43, `700 17px ${SANS}`, c, 'center');
    });
  } else if (look === 'rag') {
    ['PDF', 'DOCX', 'MD'].forEach((d, i) => {
      const dx = x + 26, dy = y + 40 + i * 80;
      box(g, dx, dy, 74, 60, 8, PANEL, 'rgba(255,255,255,0.3)');
      text(g, d, dx + 37, dy + 37, `700 15px ${MONO}`, SOFT, 'center');
    });
    const k = (t * 0.8) % 1;
    g.fillStyle = RED; g.beginPath(); g.arc(x + 112 + k * 40, cy - 40, 6, 0, TAU); g.fill();
    text(g, '→', x + 132, cy - 30, `700 30px ${MONO}`, SOFT, 'center');
    const qx = x + 160, qw = w - 184;
    box(g, qx, y + 30, qw, h - 60, 14, 'rgba(255,255,255,0.04)', LINE);
    text(g, 'Questionario', qx + 18, y + 66, `700 19px ${SANS}`, INK);
    for (let i = 0; i < 5; i++) {
      if (t < 0.4 + i * 0.45) break;
      const yy = y + 100 + i * 52;
      box(g, qx + 18, yy, 22, 22, 6, i < 3 ? TEAL : undefined, i < 3 ? undefined : 'rgba(255,255,255,0.4)');
      box(g, qx + 52, yy + 4, qw - 90 - (i % 2) * 40, 12, 6, 'rgba(255,255,255,0.18)');
    }
  } else if (look === 'graph') {
    const nodes: Array<[number, number, string]> = [[0, 0, 'KB'], [-100, -110, 'PDF'], [105, -100, 'DOCX'], [-120, 90, 'MD'], [110, 110, 'SHA'], [0, 150, ''], [-10, -170, '']];
    nodes.forEach(([nx, ny], i) => {
      if (i === 0) return;
      g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + nx, cy + ny); g.stroke();
      const k = (t * 0.6 + i * 0.17) % 1;
      g.fillStyle = TEAL; g.beginPath(); g.arc(cx + nx * (1 - k), cy + ny * (1 - k), 4, 0, TAU); g.fill();
    });
    nodes.forEach(([nx, ny, l], i) => {
      const r = i === 0 ? 40 : l ? 30 : 12;
      g.fillStyle = i === 0 ? 'rgba(255,106,64,0.25)' : 'rgba(9,11,18,1)';
      g.strokeStyle = i === 0 ? RED : 'rgba(255,255,255,0.5)'; g.lineWidth = 2;
      g.beginPath(); g.arc(cx + nx, cy + ny, r, 0, TAU); g.fill(); g.stroke();
      if (l) text(g, l, cx + nx, cy + ny + 6, `700 ${i === 0 ? 18 : 14}px ${MONO}`, i === 0 ? INK : SOFT, 'center');
    });
  } else {
    // i due siti si alternano nella stessa finestra del browser: corsi da una parte, notizie dall'altra
    const k = Math.floor(t / 3) % 2;
    box(g, x + 22, y + 22, w - 44, h - 44, 12, 'rgba(255,255,255,0.03)', LINE);
    box(g, x + 22, y + 22, w - 44, 44, [12, 12, 0, 0], 'rgba(255,255,255,0.08)');
    box(g, x + 38, y + 32, w - 76, 24, 12, 'rgba(0,0,0,0.35)');
    text(g, k === 0 ? 'centrostudievolvelab.it' : 'aniefpuglia.it', cx, y + 50, `600 14px ${MONO}`, SOFT, 'center');
    text(g, k === 0 ? 'Corsi e formazione' : 'Notizie dal territorio', x + 42, y + 100, `700 18px ${SANS}`, INK);
    box(g, x + 42, y + 116, w - 84, 70, 10, k === 0 ? 'rgba(255,106,64,0.2)' : 'rgba(90,169,255,0.2)');
    if (k === 0) {
      ['Concorsi', 'Digitale', 'Lingue', 'E-learning'].forEach((l, i) => {
        const gx = x + 42 + (i % 2) * ((w - 84) / 2 + 6), gy = y + 202 + Math.floor(i / 2) * 104;
        const on = Math.floor(t / 0.8) % 4 === i;
        box(g, gx, gy, (w - 84) / 2 - 6, 92, 10, on ? 'rgba(143,214,196,0.15)' : PANEL, on ? TEAL : LINE);
        box(g, gx + 12, gy + 14, 30, 30, 8, on ? TEAL : 'rgba(255,255,255,0.12)');
        text(g, l, gx + 12, gy + 74, `600 15px ${SANS}`, on ? INK : SOFT);
      });
    } else {
      for (let i = 0; i < 4; i++) {
        const gy = y + 202 + i * 52;
        const on = Math.floor(t / 0.8) % 4 === i;
        box(g, x + 42, gy, 56, 40, 8, on ? 'rgba(90,169,255,0.5)' : 'rgba(255,255,255,0.12)');
        box(g, x + 110, gy + 6, w - 170 - (i % 2) * 40, 10, 5, on ? 'rgba(242,239,236,0.6)' : 'rgba(255,255,255,0.2)');
        box(g, x + 110, gy + 24, w - 220, 8, 4, 'rgba(255,255,255,0.1)');
      }
    }
    [0, 1].forEach((i) => { g.fillStyle = i === k ? INK : DIM; g.beginPath(); g.arc(cx - 10 + i * 20, y + h - 46, 6, 0, TAU); g.fill(); });
  }
}

export function drawRelease(g: G, i: number, t: number) {
  const r = releases.items[i];
  frame(g, `rilascio ${String(i + 1).padStart(2, '0')} / ${String(releases.items.length).padStart(2, '0')}`);
  text(g, r.ctx.toUpperCase(), 50, 118, `700 18px ${MONO}`, TEAL);
  let y = wrap(g, r.name, 50, 176, 540, 56, `700 50px ${SANS}`, INK) + 6;
  r.lines.forEach((l, k) => {
    const a = clamp((t - 0.2 - k * 0.25) / 0.4);
    g.globalAlpha = a;
    g.fillStyle = RED;
    g.fillRect(50, y - 12, 10, 3);
    y = wrap(g, l, 76, y, 520, 32, `500 24px ${SANS}`, '#d8d4dc') + 14;
    g.globalAlpha = 1;
  });
  chips(g, r.stack, 50, 628);
  preview(g, r.look, t, 640, 96, 350, 500);
}
