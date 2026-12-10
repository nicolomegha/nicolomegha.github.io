// Tutti i contenuti del sito in un unico posto: per aggiornare il portfolio di solito basta modificare questo file.

export type Link = { label: string; href: string };
export type Shot = { file: string; caption: string; alt: string };
export type ResearchItem = { area: string; title: string; text: string; tags: string[] };
// from e to sono anno-mese (AAAA-MM); senza to l'esperienza è in corso. Servono alla linea del tempo.
export type Job = { period: string; from: string; to?: string; role: string; place: string; text: string; current?: boolean };
export type SkillGroup = { title: string; items: string[] };
export type Degree = { grade: string; title: string; place: string };

export const person = {
  name: 'Nicolò Megha',
  role: 'Full Stack Developer',
  lead: "Costruisco applicazioni web dall'interfaccia al database. In Prisma S.r.l. lavoro in ricerca e sviluppo su progetti di AI, computer vision e cybersecurity.",
  facts: ['Software Developer R&D in Prisma', 'Galatina, Lecce'],
  photo: 'img/foto.webp',
  email: 'nico030702@gmail.com',
  area: 'Galatina, Lecce · disponibile anche da remoto',
  cv: 'cv/CV-Nicolo-Megha.pdf',
  links: {
    github: { label: 'github.com/nicolomegha', href: 'https://github.com/nicolomegha' },
    linkedin: { label: 'linkedin.com/in/nicolomegha', href: 'https://www.linkedin.com/in/nicolomegha' },
  } satisfies Record<string, Link>,
};

export const featured = {
  kicker: 'Progetto personale · dal 2026',
  title: 'FormaAI, coach di allenamento e alimentazione',
  text: "Una web app installabile sul telefono che mette insieme diario dei pasti, allenamento e andamento del peso, e impara dai dati dell'utente. L'ho progettata e sviluppata da solo, dal database all'interfaccia.",
  points: [
    'Pasti registrati con una foto, stimata da un modello di visione, o con il codice a barre',
    'Allenamento guidato con i carichi della volta scorsa e suggerimento di progressione',
    'Check-in settimanale che ricalcola il fabbisogno reale e propone fino a 4 consigli',
    'Coach in chat basato sui dati; le modifiche al menu si applicano solo dopo conferma',
    'Privacy by design: consensi separati per dati sanitari e AI, export e cancellazione dei dati',
    'Sessioni con token a rotazione e notifiche Web Push implementate senza librerie',
  ],
  stack: ['Java 21', 'Spring Boot 3.4', 'Spring Security', 'PostgreSQL', 'Flyway', 'React 19', 'TypeScript', 'Vite', 'Vitest', 'Playwright', 'Testcontainers', 'Docker', 'GitHub Actions'],
  links: [{ label: 'Codice su GitHub', href: 'https://github.com/nicolomegha/ai-fitness-coach' }] as Link[],
  shots: [
    { file: 'img/phone-home.webp', caption: 'Oggi', alt: 'Pagina Oggi con calorie, proteine e allenamenti' },
    { file: 'img/phone-checkin.webp', caption: 'Check-in settimanale', alt: 'Check-in settimanale con peso medio e consigli' },
    { file: 'img/phone-workout.webp', caption: 'Allenamento guidato', alt: 'Allenamento in corso con carichi e progressione' },
    { file: 'img/phone-diary.webp', caption: 'Diario', alt: 'Diario alimentare con calorie e macronutrienti' },
    { file: 'img/phone-chat.webp', caption: 'Coach in chat', alt: 'Chat con il coach e domande suggerite' },
  ] as Shot[],
};

// "Come lavoro": le fasi del metodo, ognuna con i progetti in cui l'ho applicata davvero.
export type Phase = { id: 'design' | 'build' | 'ai' | 'secure' | 'test' | 'ship'; tag: string; title: string; text: string; where: string[] };
export const method = {
  kicker: 'Come lavoro',
  title: "Dall'idea al rilascio",
  lead: 'Seguo un prodotto dal primo wireframe alla messa online. Ogni fase viene da un progetto su cui ho lavorato.',
  phases: [
    { id: 'design', tag: 'Progetto', title: 'Disegno prima di scrivere codice', text: 'Wireframe, mockup ad alta fedeltà e prototipi in Figma, pensati per chi userà lo strumento ogni giorno.', where: ['SIRIO · Quality Workstation', 'Vidyasoft · design system'] },
    { id: 'build', tag: 'Sviluppo', title: 'Dal frontend al database', text: 'React 19 e TypeScript per l’interfaccia, Java 21 e Spring Boot 3 per le API REST, PostgreSQL con migrazioni Flyway.', where: ['FormaAI', 'Vidyasoft · flussi CRUD'] },
    { id: 'ai', tag: 'AI', title: 'Integro l’AI dove serve davvero', text: 'LLM e modelli di visione con consenso esplicito e quote giornaliere, applicazioni RAG, agenti di sviluppo orchestrati con un revisore indipendente.', where: ['FormaAI · coach', 'Prisma · RAG e agenti'] },
    { id: 'secure', tag: 'Sicurezza', title: 'Sicuro e rispettoso dei dati', text: 'Spring Security con JWT e refresh token a rotazione in cookie HttpOnly; privacy by design con consensi versionati, export e cancellazione.', where: ['FormaAI', 'AIRES · CVSS, EPSS, KEV'] },
    { id: 'test', tag: 'Test', title: 'Testo mentre sviluppo', text: 'JUnit e Testcontainers sul backend, Vitest e Testing Library sui componenti, Playwright end-to-end; regression check dopo ogni correzione.', where: ['FormaAI', 'Prisma · app RAG'] },
    { id: 'ship', tag: 'Rilascio', title: 'Rilascio automatico, poi manutenzione', text: 'CI su GitHub Actions e ambienti con Docker Compose; dopo il rilascio curo performance, sicurezza e SEO.', where: ['FormaAI · CI', 'EvolveLab · siti WordPress'] },
  ] as Phase[],
};

// "Deploy": le cose che ho costruito e consegnato, una per contesto di lavoro.
export type Release = { name: string; ctx: string; lines: string[]; stack: string[]; look: 'phone' | 'scan' | 'rag' | 'graph' | 'site'; links?: Link[] };
export const releases = {
  kicker: 'Deploy',
  title: 'Cosa ho costruito',
  lead: 'Prodotti, strumenti e siti consegnati tra ricerca, aziende e progetti miei.',
  items: [
    { name: 'FormaAI', ctx: 'Progetto personale · 2026', look: 'phone', lines: ['PWA installabile: diario, allenamento, check-in e coach AI', 'Da solo: database, API, interfaccia, test e CI', 'Notifiche Web Push implementate con la sola JDK'], stack: ['Java 21', 'Spring Boot', 'React 19', 'PostgreSQL'] },
    { name: 'Quality Workstation', ctx: 'SIRIO · Prisma R&D · 2026', look: 'scan', lines: ['La postazione di revisione dopo l’ispezione robotica', 'Coda, difetti sulla scansione, esiti NDT, firma e storico', 'Per PC e tablet, dai wireframe ai mockup'], stack: ['Figma', 'UX/UI', 'Design system'] },
    { name: 'App RAG', ctx: 'Prisma · 04–06/2026', look: 'rag', lines: ['Genera questionari partendo dai documenti aziendali', 'Dati, stati e feedback collegati al backend', 'Regression check dopo ogni correzione'], stack: ['React', 'TypeScript', 'RAG'] },
    { name: 'Knowledge Graph Agent', ctx: 'Prisma R&D · 2026', look: 'graph', lines: ['Porta PDF, DOCX e Markdown in una knowledge base Obsidian', 'Verifica SHA-256 e tracciabilità delle evidenze', 'Agenti AI orchestrati con revisore indipendente'], stack: ['Python', 'Node.js', 'Agenti AI'] },
    { name: 'Siti WordPress', ctx: 'EvolveLab · dal 2023', look: 'site', lines: ['Centro Studi EvolveLab: corsi, catalogo e rimando all’e-learning Moodle', 'ANIEF Puglia: notizie, servizi e formazione per la scuola', 'Child theme e plugin su misura in PHP, MySQL, SEO e performance'], stack: ['WordPress', 'PHP', 'MySQL'], links: [{ label: 'centrostudievolvelab.it', href: 'https://centrostudievolvelab.it' }, { label: 'aniefpuglia.it', href: 'https://aniefpuglia.it' }] },
  ] as Release[],
};

export const research = {
  title: 'Ricerca e sviluppo in Prisma',
  intro: 'Dal 2026 lavoro nel team R&D di Prisma S.r.l. a Lecce, su progetti che uniscono sviluppo software, intelligenza artificiale e sicurezza.',
  items: [
    { area: 'Computer vision e robotica', title: 'SIRIO', text: 'Sistema di ispezione con braccio robotico e visione artificiale che individua in automatico i difetti sugli pneumatici rigenerati e ne traccia il ciclo di vita. Ho progettato il frontend della Quality Workstation per PC e tablet: coda di revisione, difetti sulla scansione, esiti NDT, decisione con firma e storico.', tags: ['YOLO', 'Acquisizioni 2D/3D', 'UX/UI', 'Figma'] },
    { area: 'Cybersecurity', title: 'AIRES', text: 'Analisi di metodologie di vulnerability e risk assessment: metriche CVSS, EPSS e KEV, rischio che si propaga tra asset e lungo la supply chain, approcci basati su grafi e modelli probabilistici per decidere cosa trattare per primo.', tags: ['CVSS', 'EPSS', 'KEV', 'Grafi'] },
    { area: 'AI e documentazione', title: 'Knowledge Graph Agent', text: 'Modulo Python che estrae documenti PDF, DOCX e Markdown in una knowledge base Obsidian, con verifica SHA-256 e tracciabilità delle evidenze, e orchestrazione di agenti di sviluppo AI in Node.js con test e revisore indipendente.', tags: ['Python', 'Node.js', 'Agenti AI'] },
    { area: 'Frontend · 2026', title: 'Applicazione RAG', text: "Frontend di un'applicazione Retrieval-Augmented Generation per consultare documenti aziendali e generare questionari in automatico, dal prototipo UX/UI all'integrazione con il backend, con debugging e controlli di regressione.", tags: ['React', 'TypeScript', 'RAG'] },
  ] as ResearchItem[],
};

export const jobs: Job[] = [
  { period: '10/2026 – oggi', from: '2026-10', role: 'Software Developer · R&D', place: 'Prisma S.r.l., Lecce', text: 'Sviluppo e analisi tecnica sui progetti SIRIO, AIRES e Knowledge Graph Agent; documentazione per i team R&D, Quality e Process.', current: true },
  { period: '04 – 06/2026', from: '2026-04', to: '2026-06', role: 'Frontend Developer · app RAG', place: 'Prisma S.r.l., da remoto', text: "Interfaccia, integrazione con il backend e controlli di regressione su un'applicazione di AI generativa." },
  { period: '01 – 04/2026', from: '2026-01', to: '2026-04', role: 'Shopify Developer', place: 'QCF Store', text: 'Sezioni Liquid personalizzate, una sezione Saldi dinamica senza ricarica della pagina, ottimizzazione di UX, SEO e funnel.' },
  { period: '12/2025 – 06/2026', from: '2025-12', to: '2026-06', role: 'Social Media Manager e Graphic Designer', place: 'Freelance', text: 'Content strategy, piano editoriale, copywriting e visual coerenti con la brand identity.' },
  { period: '01 – 07/2025', from: '2025-01', to: '2025-07', role: 'Frontend Developer Intern', place: 'Vidyasoft S.r.l., Lecce', text: 'UX/UI in Figma, React e TypeScript, API REST e flussi CRUD, backend in Java e Spring Boot, lavoro in team Agile.' },
  { period: '09/2023 – oggi', from: '2023-09', role: 'Web Developer · WordPress', place: 'EvolveLab Education Training · oggi occasionale', text: 'Siti WordPress con temi e plugin in PHP, integrazioni API, e-commerce e LMS, MySQL, sicurezza e performance.', current: true },
];

export const skills: SkillGroup[] = [
  { title: 'Frontend', items: ['React 19 e Next.js', 'TypeScript, JavaScript', 'HTML5, CSS3, Tailwind CSS', 'PWA, Vite, Redux / Zustand'] },
  { title: 'Backend', items: ['Java 21, Spring Boot', 'Spring Security, JWT', 'API REST', 'Python, Node.js, PHP'] },
  { title: 'Dati', items: ['PostgreSQL, MySQL', 'JPA / Hibernate', 'Flyway, SQL', 'Modellazione entità e relazioni'] },
  { title: 'AI e visione', items: ['LLM, RAG e agenti', 'Modelli di visione, YOLO', 'Ispezione industriale 2D/3D', 'Strumenti AI per lo sviluppo'] },
  { title: 'Qualità e DevOps', items: ['JUnit, Testcontainers', 'Vitest, Playwright, Postman', 'Docker, GitHub Actions', 'Git, Maven, Agile'] },
  { title: 'Design', items: ['Figma: wireframe e prototipi', 'Design system', 'UX/UI e accessibilità', 'Graphic design, brand identity'] },
  { title: 'CMS ed e-commerce', items: ['WordPress, temi e plugin', 'Shopify e Liquid', 'SEO tecnica e CRO', 'Performance e sicurezza'] },
  { title: 'Cybersecurity', items: ['Vulnerability e risk assessment', 'CVSS, EPSS, KEV', 'Autenticazione sicura', 'Privacy by design'] },
];
export const basics = 'Conoscenze di base: Kotlin con Ktor, C e C++, C# e .NET, cloud computing.';

export const degrees: Degree[] = [
  { grade: '110/110', title: 'Tecnico Superiore per lo Sviluppo di Applicazioni e Sistemi Digitali', place: 'ITS Apulia Digital Maker, Lecce · 2023 – 2025 · EQF 5' },
  { grade: '100/100', title: 'Diploma tecnico in Informatica e Telecomunicazioni', place: 'I.I.S.S. Laporta / Falcone-Borsellino, Galatina · 2016 – 2021' },
];
export const courses = ['React.js avanzato, TypeScript per React', 'Spring Boot e API REST', 'Tailwind CSS, Ktor (Kotlin)', 'ICDL Full Standard, AICA'];
export const languages = 'Italiano madrelingua · Inglese B1';

export const contact = {
  title: 'Lavoriamo insieme',
  text: 'Mi interessano ruoli full stack in contesti di ricerca e sviluppo, AI o prodotto. Scrivimi per una posizione, un progetto o anche solo per conoscerci.',
};
