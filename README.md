# Portfolio · Nicolò Megha

**Sito personale di Nicolò Megha, Full Stack Developer, raccontato come un viaggio dal commit al deploy.** All'apertura un terminale compila il sito (`install → lint → test → build → deploy`, con il build che aspetta la scena 3D), poi si sposta a destra ed entrano titolo e descrizione accanto a un editor che scrive il codice da solo. Scorrendo, l'editor diventa la prima carta di un carosello 3D: **Come lavoro** mostra le sei fasi del metodo (progetto, sviluppo, AI, sicurezza, test, rilascio), ognuna con una schermata animata presa da un progetto vero (il mockup della Quality Workstation, il codice Spring e React, il coach di FormaAI, la sessione con refresh token, i test, la CI); **Cosa ho costruito** fa girare le carte dei lavori consegnati, con un'orbita di codice attorno. Le carte avanzano scorrendo, con un clic sull'elenco, con le frecce o trascinandole. Migliaia di caratteri di codice si ricompongono a ogni sezione, e le tappe principali sono interattive: in **Dal browser al database** scegli un'azione di una web app (accesso, ricerca, ordine) e la vedi passo per passo dentro tre finestre: la pagina che si compila e si aggiorna, il log del backend Spring, la tabella PostgreSQL con le righe trovate o inserite, e sul cavo sotto la richiesta HTTP, la query e la risposta che viaggiano tra i nodi; lo **stack** è un grafo di aree che si aprono al clic con loghi e dettagli; il **percorso** è una linea del tempo a barre che si sceglie scorrendo o con un clic, con il commit corrispondente acceso sul ramo di git. Una cornice da HUD e una barra a pillola in basso portano a ogni sezione (link diretti come `#contatti`).

Sui browser senza WebGL compare solo un biglietto da visita con nome, email e CV.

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
| `npm run test:e2e` | test end-to-end su desktop e telefono, viaggio 3D e parti interattive compresi (Playwright, dopo `npm run build`; la prima volta `npx playwright install chromium`) |

## Struttura

```
src/
  data/profile.ts      tutti i contenuti: profilo, progetti, esperienze, competenze, formazione
  journey/             il viaggio 3D guidato dallo scroll (pagina principale)
    keyframes.ts       la regia: camera, bagliore del cielo e forma delle particelle a ogni tappa
    shapes.ts          le forme che compongono le particelle (flusso, orbita, grafico, grafo, telefono, git, globo) e dove stanno
    Glyphs.tsx         le particelle-carattere e la trasformazione da una forma all'altra
    Editor.tsx         l'editor che scrive il codice in apertura
    Ring.tsx           il carosello 3D di carte di "Come lavoro" e "Cosa ho costruito"
    ShowcaseSection.tsx l'elenco, il dettaglio, le frecce e il trascinamento dei caroselli
    showcase.ts        quale carta è attiva a ogni punto dello scroll, e dove sta il carosello
    workScreens.ts     disegna le schermate delle carte (fasi del metodo e lavori consegnati)
    stackGraph.ts      il grafo dello stack: categorie e tecnologie con i loghi (Simple Icons, CC0) o una sigla
    Props.tsx          loghi del grafo, pacchetto della richiesta, commit acceso, schermate del telefono, aggancio HTML ↔ 3D
    Interactive.tsx    terminale d'apertura, richiesta dal browser al database, aree dello stack, linea del tempo
    flow.ts            i passi delle richieste: messaggi HTTP/SQL, log del backend, tabelle, durate
    flowScreens.ts     disegna le schermate di browser, API e database a ogni passo (scena 3D e telefono)
    timeline.ts        le esperienze come barre su un asse di mesi
    ui.ts, anchors.ts  stato condiviso tra pagina e scena, elementi HTML agganciati a punti della scena
    Space.tsx          il cielo di fondo
  App.tsx              avvia il viaggio, o il biglietto da visita se manca WebGL
  styles.css           stile di base e biglietto da visita
public/
  img/                 foto e schermate di FormaAI (WebP)
  cv/                  CV-Nicolo-Megha.pdf, scaricabile dal pulsante in alto
e2e/                   test Playwright
.github/workflows/     ci.yml (test e build a ogni push) e deploy.yml (pubblicazione su GitHub Pages)
```

## Aggiornare i contenuti

- **Loghi del grafo dello stack:** aggiungi o togli tecnologie in `src/journey/stackGraph.ts` (i loghi si importano da `simple-icons`, es. `siAngular`; senza logo basta `tag('Nome')`).
- **Metodo e lavori consegnati:** testi in `method` e `releases` di `src/data/profile.ts`; le schermate delle carte in `src/journey/workScreens.ts`.
- **Richieste simulate:** azioni, messaggi, log e tabelle in `src/journey/flow.ts`; l'aspetto delle pagine nel browser in `src/journey/flowScreens.ts`.
- **Linea del tempo:** ogni esperienza in `src/data/profile.ts` ha `from` e, se è finita, `to` (anno-mese, es. `2025-07`).
- **Testi, progetti, esperienze:** modifica `src/data/profile.ts`; i test controllano che link e file citati esistano.
- **CV:** sostituisci `public/cv/CV-Nicolo-Megha.pdf` mantenendo lo stesso nome.
- **Nuove schermate:** mettile in `public/img/` (WebP, circa 360×780) e aggiungile a `featured.shots`.
- **Cambiare la regia:** quando compare ogni forma in `src/journey/keyframes.ts`, dove sta e com'è fatta in `src/journey/shapes.ts`, il codice scritto nell'editor in `src/journey/Editor.tsx`.

## Pubblicazione su GitHub Pages

1. Crea su GitHub il repository **`nicolomegha.github.io`** (pubblico, vuoto).
2. Collega e invia:
   ```powershell
   git remote add origin https://github.com/nicolomegha/nicolomegha.github.io.git
   git push -u origin main
   ```
3. Su GitHub: **Settings → Pages → Source: GitHub Actions**.

Da quel momento ogni push su `main` esegue i test e pubblica il sito. Con un repository dal nome diverso (es. `portfolio`) il workflow pubblica in automatico nella sottocartella `/portfolio/`.
