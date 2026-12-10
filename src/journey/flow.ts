// "Dal browser al database": il viaggio di una richiesta in una web app, passo per passo.
// I nodi sono, nell'ordine: 0 browser, 1 API, 2 database. Ogni passo sta su un nodo (at) o si muove da un nodo all'altro.

export const FLOW_NODES = [
  { name: 'Browser', tech: 'React · TypeScript' },
  { name: 'API', tech: 'Spring Boot · Spring Security' },
  { name: 'Database', tech: 'PostgreSQL' },
];

export type FlowStep = { at?: number; from?: number; to?: number; label: string };

export const FLOW_STEPS: FlowStep[] = [
  { at: 0, label: "L'interfaccia prepara la richiesta" },
  { from: 0, to: 1, label: 'La richiesta HTTP viaggia verso le API' },
  { at: 1, label: 'Il backend controlla la richiesta e applica le regole' },
  { from: 1, to: 2, label: 'Parte la query SQL' },
  { at: 2, label: 'Il database esegue la query' },
  { from: 2, to: 1, label: 'Le righe tornano al backend' },
  { from: 1, to: 0, label: 'La risposta JSON torna al browser' },
  { at: 0, label: "L'interfaccia si aggiorna" },
];

/** Quanto dura un passo: chi lavora su un nodo ha il tempo di farsi leggere, i messaggi viaggiano più in fretta. */
export const stepMs = (step: number) => (FLOW_STEPS[step]?.at !== undefined ? 1900 : 900);
/** Avanzamento (0–1) del passo in corso, dato l'istante in cui è iniziato. */
export const stepT = (step: number, at: number, now = performance.now()) => Math.min(1, Math.max(0, (now - at) / stepMs(step)));

/** Un messaggio che viaggia tra due nodi: titolo (metodo e percorso, SQL, stato) e corpo. */
export type FlowMsg = { head: string; body: string };

export type FlowAction = {
  label: string;
  kind: 'login' | 'search' | 'order';
  url: string;
  /** Una riga per passo, nello stesso ordine di FLOW_STEPS (lettori di schermo, telefono). */
  lines: string[];
  /** I messaggi dei passi in movimento: 1 richiesta, 3 query, 5 righe, 6 risposta. */
  msgs: Record<1 | 3 | 5 | 6, FlowMsg>;
  /** Il log del backend: [passo in cui compare, testo]. */
  log: Array<[number, string]>;
  table: { name: string; cols: string[]; rows: string[][]; hits: number[]; insert?: string[] };
};

export const FLOW_ACTIONS: FlowAction[] = [
  {
    label: 'Accedi',
    kind: 'login',
    url: 'shop.esempio.it/accedi',
    lines: [
      'login({ email, password })',
      'POST /api/auth/login',
      'AuthController.login() · @Valid',
      'SELECT id, password_hash FROM users WHERE email = ?',
      '1 riga · 2 ms',
      'BCrypt.matches ✓ · JWT firmato',
      '200 OK { accessToken }',
      'Bentornata, Giulia → /area-personale',
    ],
    msgs: {
      1: { head: 'POST /api/auth/login', body: '{"email":"giulia@esempio.it","password":"••••••"}' },
      3: { head: 'SQL', body: 'SELECT id, nome, password_hash FROM users WHERE email = $1' },
      5: { head: '1 riga · 2 ms', body: '{ id: 2, nome: "Giulia", hash: "$2a$10$Xk…" }' },
      6: { head: '200 OK', body: '{"accessToken":"eyJhbGciOiJIUzI1NiJ9…","nome":"Giulia"}' },
    },
    log: [
      [1, 'POST /api/auth/login'],
      [2, 'SecurityFilterChain · rotta pubblica'],
      [2, 'AuthController.login(LoginDto)'],
      [2, '@Valid LoginDto ✓'],
      [3, 'UserRepository.findByEmail()'],
      [5, 'BCrypt.matches(password, hash) ✓'],
      [5, 'JwtService.sign(sub=2, exp=15m)'],
      [6, '200 OK · 41 ms'],
    ],
    table: {
      name: 'users',
      cols: ['id', 'email', 'nome'],
      rows: [['1', 'marco@esempio.it', 'Marco'], ['2', 'giulia@esempio.it', 'Giulia'], ['3', 'luca@esempio.it', 'Luca'], ['4', 'sara@esempio.it', 'Sara']],
      hits: [1],
    },
  },
  {
    label: 'Cerca un prodotto',
    kind: 'search',
    url: 'shop.esempio.it/cerca',
    lines: [
      "search('running')",
      'GET /api/products?q=running',
      'ProductController.search() · Pageable',
      "SELECT … FROM products WHERE name ILIKE '%running%'",
      '3 righe · 6 ms',
      'List<ProductDto> · cache 60 s',
      '200 OK { items: 3 }',
      'Griglia aggiornata · 3 risultati',
    ],
    msgs: {
      1: { head: 'GET /api/products?q=running', body: 'Accept: application/json' },
      3: { head: 'SQL', body: "SELECT id, nome, prezzo FROM products WHERE nome ILIKE '%running%'" },
      5: { head: '3 righe · 6 ms', body: '[ {id:11, "Scarpa Running X"}, {id:14, …}, {id:15, …} ]' },
      6: { head: '200 OK', body: '{"items":[{"nome":"Scarpa Running X","prezzo":89.9}, …],"total":3}' },
    },
    log: [
      [1, 'GET /api/products?q=running'],
      [2, 'ProductController.search("running")'],
      [2, 'cache: mancante → database'],
      [3, 'ProductRepository.search(q, page 0)'],
      [5, 'mappa 3 righe → ProductDto'],
      [5, 'cache: salvato per 60 s'],
      [6, '200 OK · 18 ms'],
    ],
    table: {
      name: 'products',
      cols: ['id', 'nome', 'prezzo'],
      rows: [['10', 'Borraccia 750 ml', '12,00'], ['11', 'Scarpa Running X', '89,90'], ['12', 'Zaino trekking', '59,00'], ['14', 'Calze running', '9,90'], ['15', 'Giacca running', '74,00']],
      hits: [1, 3, 4],
    },
  },
  {
    label: 'Invia un ordine',
    kind: 'order',
    url: 'shop.esempio.it/carrello',
    lines: [
      'checkout({ carrello, indirizzo })',
      'POST /api/orders · Bearer JWT',
      'OrderService.create() · @Transactional',
      'INSERT INTO orders … ; UPDATE products SET stock = stock - 1',
      'commit · id 5821 · 9 ms',
      'ordine salvato · email in coda',
      '201 Created { id: 5821 }',
      'Ordine n. 5821 confermato',
    ],
    msgs: {
      1: { head: 'POST /api/orders', body: 'Authorization: Bearer eyJhb…  {"items":[11,14],"totale":99.8}' },
      3: { head: 'SQL · transazione', body: 'INSERT INTO orders (user_id, totale) VALUES (2, 99.80) RETURNING id' },
      5: { head: 'commit · 9 ms', body: '{ id: 5821, stato: "CONFERMATO" }' },
      6: { head: '201 Created', body: '{"id":5821,"stato":"CONFERMATO","totale":99.8}' },
    },
    log: [
      [1, 'POST /api/orders'],
      [2, 'JwtAuthFilter · utente 2 ✓'],
      [2, 'OrderController.create(OrderDto)'],
      [2, 'OrderService · disponibilità ✓'],
      [3, 'BEGIN · orderRepository.save()'],
      [5, 'COMMIT · ordine 5821'],
      [5, 'MailQueue.push(conferma)'],
      [6, '201 Created · 57 ms'],
    ],
    table: {
      name: 'orders',
      cols: ['id', 'user_id', 'totale', 'stato'],
      rows: [['5818', '4', '24,50', 'SPEDITO'], ['5819', '1', '140,00', 'SPEDITO'], ['5820', '3', '59,00', 'IN PREPARAZIONE']],
      hits: [],
      insert: ['5821', '2', '99,80', 'CONFERMATO'],
    },
  },
];

/** Dove si trova il pacchetto lungo la linea dei nodi (0 browser … 2 database) al passo step, avanzato di t (0–1). */
export function packetAt(step: number, t: number) {
  const st = FLOW_STEPS[step];
  if (!st) return 0;
  if (st.at !== undefined) return st.at;
  const e = t * t * (3 - 2 * t);
  return st.from! + (st.to! - st.from!) * e;
}

/** Il nodo che sta lavorando al passo step (per i passi in movimento, quello d'arrivo). */
export const activeNode = (step: number) => {
  const st = FLOW_STEPS[step];
  return st ? (st.at ?? st.to!) : -1;
};
