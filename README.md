# Portfolio · Nicolò Megha

**Sito personale di Nicolò Megha, Full Stack Developer, costruito come una scrivania 3D da esplorare.** Ogni oggetto apre una sezione: il monitor il progetto FormaAI, il telefono le schermate dell'app, il braccio robotico la ricerca in Prisma, i raccoglitori le esperienze, la bacheca le competenze, i diplomi la formazione, il biglietto da visita i contatti. La telecamera vola sull'oggetto e accanto si apre un pannello leggibile; ogni sezione ha un link diretto (es. `#contatti`).

C'è anche una **versione testo** (`?versione=testo`), che si apre da sola sui browser senza WebGL.

Online su **https://nicolomegha.github.io** (dopo la prima pubblicazione, vedi sotto).

## Stack

React 19 · TypeScript · Vite · three.js con React Three Fiber e drei · Vitest + Testing Library · Playwright · GitHub Actions · GitHub Pages.

Nessun backend: è un sito statico. Tutti i testi stanno in un solo file tipizzato, `src/data/profile.ts`.

## Avvio rapido (Windows)

Doppio clic su `avvia-portfolio.cmd`, oppure da PowerShell:

```powershell
cd "$HOME\Desktop\portfolio-nicolomegha"
npm install        # solo la prima volta
npm run dev        # http://localhost:5173, si ricarica a ogni salvataggio
```

## Comandi

| Comando | Cosa fa |
|---|---|
| `npm run dev` | server di sviluppo con ricarica automatica |
| `npm test` | test dei contenuti e dei componenti (Vitest) |
| `npm run build` | controllo dei tipi e build di produzione in `dist/` |
| `npm run preview` | serve la build su http://localhost:4173 |
| `npm run test:e2e` | test end-to-end su desktop e telefono, scrivania 3D compresa (Playwright, dopo `npm run build`; la prima volta `npx playwright install chromium`) |

## Struttura

```
src/
  data/profile.ts      tutti i contenuti: profilo, progetti, esperienze, competenze, formazione
  world/               la scrivania 3D
    places.ts          i luoghi: quale sezione apre ogni oggetto e dove va la telecamera
    Scene.tsx          stanza, scrivania e oggetti, fatti con forme semplici (nessun modello da scaricare)
    CameraRig.tsx      volo della telecamera e inquadratura accanto al pannello
    World.tsx          scena, barra in alto, presentazione e pannello
  panels/Panel.tsx     il contenuto di ogni pannello
  components/          le sezioni della versione testo (Hero, Route, Featured, ...)
  ClassicPage.tsx      la versione testo completa
  styles.css           stile unico: bianco, nero e vermiglio, titoli Sofia Sans Condensed
public/
  img/                 foto e schermate di FormaAI (WebP)
  cv/                  CV-Nicolo-Megha.pdf, scaricabile dal pulsante in alto
e2e/                   test Playwright
.github/workflows/     ci.yml (test e build a ogni push) e deploy.yml (pubblicazione su GitHub Pages)
```

## Aggiornare i contenuti

- **Testi, progetti, esperienze:** modifica `src/data/profile.ts`; i test controllano che link e file citati esistano.
- **CV:** sostituisci `public/cv/CV-Nicolo-Megha.pdf` mantenendo lo stesso nome.
- **Nuove schermate:** mettile in `public/img/` (WebP, circa 360×780) e aggiungile a `featured.shots`.
- **Spostare un oggetto o la sua inquadratura:** posizione dell'oggetto in `src/world/Scene.tsx`, vista della telecamera ed etichetta in `src/world/places.ts` (unità in metri, la parete di fondo è a z = −1,8).

## Pubblicazione su GitHub Pages

1. Crea su GitHub il repository **`nicolomegha.github.io`** (pubblico, vuoto).
2. Collega e invia:
   ```powershell
   git remote add origin https://github.com/nicolomegha/nicolomegha.github.io.git
   git push -u origin main
   ```
3. Su GitHub: **Settings → Pages → Source: GitHub Actions**.

Da quel momento ogni push su `main` esegue i test e pubblica il sito. Con un repository dal nome diverso (es. `portfolio`) il workflow pubblica in automatico nella sottocartella `/portfolio/`.
