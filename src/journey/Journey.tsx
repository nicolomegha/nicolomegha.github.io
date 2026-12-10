import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { asset } from '../asset';
import { basics, contact, courses, degrees, featured, jobs, languages, person, research, skills } from '../data/profile';
import { JourneyScene } from './JourneyScene';
import { local, scrollStore, stageAt, useStage } from './scroll';
import './journey.css';

// La pagina "viaggio": una sola scena 3D fissa dietro, le sezioni HTML scorrono sopra e ne guidano la regia.

const NAV = [
  { id: 'lancio', label: 'Lancio', short: 'Via', at: 0 },
  { id: 'numeri', label: 'Numeri', short: 'Numeri', at: 3 },
  { id: 'competenze', label: 'Competenze', short: 'Skill', at: 5 },
  { id: 'progetto', label: 'Progetti', short: 'Progetti', at: 6 },
  { id: 'esperienza', label: 'Esperienza', short: 'Percorso', at: 7 },
  { id: 'contatti', label: 'Contatti', short: 'Contatti', at: 8 },
];
const STATUS = ['In rampa', 'Conto alla rovescia', 'In ascesa', 'In volo', 'In volo', 'In orbita', 'In orbita', 'In orbita', 'Contatto'];
const LINES = ['Compilo i componenti', 'Collego le API', 'Migro il database', 'Allineo i pixel', 'Pronto al decollo'];
const startYear = 2023;

function useWide() {
  const [wide, setWide] = useState(() => window.innerWidth >= 900);
  useEffect(() => {
    const on = () => setWide(window.innerWidth >= 900);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return wide;
}

/** Misura le sezioni e trasforma lo scroll in tappe. */
function useScrollStage(main: React.RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    let tops: number[] = [];
    let end = 0;
    let raf = 0;
    const measure = () => {
      const secs = Array.from(main.current?.children ?? []).filter((el): el is HTMLElement => el.tagName === 'SECTION');
      tops = secs.map((el) => el.getBoundingClientRect().top + window.scrollY);
      end = document.documentElement.scrollHeight - window.innerHeight;
      // L'ultima sezione non può arrivare in cima allo schermo: la sua tappa parte quando ne raggiunge la metà.
      const n = tops.length - 1;
      if (n > 0) tops[n] = Math.max(tops[n - 1] + 1, Math.min(tops[n], end) - window.innerHeight * 0.5);
      update();
    };
    const update = () => scrollStore.set({ s: stageAt(window.scrollY, tops, end), vh: window.innerHeight });
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    measure();
    const ro = new ResizeObserver(measure);
    if (main.current) ro.observe(main.current);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
    };
  }, [main]);
}

/** Gli elementi con data-reveal entrano quando arrivano a schermo. */
function useReveal(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const els = root.current?.querySelectorAll('[data-reveal]') ?? [];
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }, { threshold: 0.2 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [root]);
}

function Loader({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const [pct, setPct] = useState(0);
  const [out, setOut] = useState(false);
  const start = useRef(performance.now());
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const t = (performance.now() - start.current) / 1500;
      const cap = ready ? 100 : 90;
      setPct((p) => Math.min(cap, Math.max(p, Math.round(100 * (1 - Math.pow(1 - Math.min(t, 1), 2.2)) * (cap / 100)))));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready]);
  useEffect(() => {
    if (pct < 100) return;
    const a = setTimeout(() => setOut(true), 250);
    const b = setTimeout(onDone, 1050);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [pct, onDone]);
  return (
    <div className={`loader${out ? ' out' : ''}`} role="status" aria-label={`Caricamento ${pct}%`}>
      <div className="dots" aria-hidden><i /><i /><i /></div>
      <p className="line">{LINES[Math.min(LINES.length - 1, Math.floor(pct / 21))]}</p>
      <b className="j-pct" aria-hidden>{String(pct).padStart(2, '0')}<small>%</small></b>
      <span className="bar" style={{ transform: `scaleX(${pct / 100})` }} />
    </div>
  );
}

function Hud() {
  const stage = useStage((sn) => Math.min(8, Math.floor(sn.s + 0.15)));
  const alt = useStage((sn) => Math.round((sn.s / 9) * 100));
  return (
    <div className="hud" aria-hidden>
      <i className="c tl" /><i className="c tr" /><i className="c bl" /><i className="c br" />
      <div className="status"><b>NM-01</b> {STATUS[stage]}<span className="blocks">{Array.from({ length: 8 }, (_, i) => <i key={i} className={i <= stage ? 'on' : ''} />)}</span></div>
      <div className="alt">
        {[900, 800, 700, 600, 500, 400, 300, 200, 100, 0].map((n) => <span key={n}>{n}</span>)}
        <em style={{ top: `${100 - alt}%` }} />
      </div>
    </div>
  );
}

function Countdown() {
  const n = useStage((sn) => {
    const l = local(sn.s, 1);
    return l < 0.04 ? 4 : l < 0.32 ? 3 : l < 0.6 ? 2 : l < 0.85 ? 1 : 0;
  });
  const ring = useStage((sn) => Math.round(local(sn.s, 1) * 60) / 60);
  return (
    <div className="count" aria-hidden>
      <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" /><circle cx="50" cy="50" r="46" className="run" style={{ strokeDashoffset: 289 * (1 - ring) }} /></svg>
      <b key={n} className={n === 0 ? 'go' : ''}>{n === 4 ? '' : n === 0 ? 'Via' : n}</b>
    </div>
  );
}

function LaunchText() {
  const phase = useStage((sn) => { const l = local(sn.s, 2); return l < 0.06 ? 0 : l < 0.36 ? 1 : 2; });
  return (
    <div className="launch-text">
      <p className={`big-line${phase === 1 ? ' on' : ''}`}>Ogni prodotto parte da un'idea.<br />Il mio lavoro è farla decollare.</p>
      <div className={`join${phase === 2 ? ' on' : ''}`}>
        <h2 className="display">Pronto al decollo</h2>
        <p>{person.lead}</p>
        <div className="j-acts">
          <a className="pill solid" href={asset(person.cv)} download>Scarica il CV</a>
          <a className="pill" href="#contatti">Scrivimi</a>
        </div>
      </div>
    </div>
  );
}

function Counter({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const run = () => {
        const k = Math.min(1, (performance.now() - t0) / 1400);
        setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) raf = requestAnimationFrame(run);
      };
      raf = requestAnimationFrame(run);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <span ref={ref}>{v}{suffix}</span>;
}

function Nav() {
  const active = useStage((sn) => NAV.reduce((acc, n, i) => (sn.s + 0.35 >= n.at ? i : acc), 0));
  return (
    <nav className="pills" aria-label="Sezioni">
      {NAV.map((n, i) => (
        <a key={n.id} href={`#${n.id}`} className={i === active ? 'on' : ''} aria-current={i === active ? 'true' : undefined} aria-label={n.label}><span className="long">{n.label}</span><span className="short" aria-hidden>{n.short}</span></a>
      ))}
    </nav>
  );
}

function Menu({ open, close }: { open: boolean; close: () => void }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, close]);
  if (!open) return null;
  return (
    <div className="menu" role="dialog" aria-modal="true" aria-label="Menu">
      <nav onClick={close}>
        {NAV.map((n, i) => <a key={n.id} href={`#${n.id}`}><small>0{i + 1}</small>{n.label}</a>)}
      </nav>
      <div className="menu-side">
        <a href={`mailto:${person.email}`}>{person.email}</a>
        <a href={person.links.linkedin.href} target="_blank" rel="noreferrer">LinkedIn</a>
        <a href={person.links.github.href} target="_blank" rel="noreferrer">GitHub</a>
        <a href="?versione=scrivania">Scrivania 3D</a>
        <a href="?versione=testo">Versione testo</a>
      </div>
    </div>
  );
}

export default function Journey() {
  const main = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [menu, setMenu] = useState(false);
  const wide = useWide();
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  useScrollStage(main);
  useReveal(main);
  const onReady = useCallback(() => setReady(true), []);
  const onDone = useCallback(() => setLoaded(true), []);
  const closeMenu = useCallback(() => setMenu(false), []);

  // Un link diretto (#competenze…) porta alla sezione appena la pagina è pronta.
  useEffect(() => {
    if (!loaded || !location.hash) return;
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [loaded]);
  useEffect(() => {
    document.documentElement.classList.add('journey-root');
    return () => document.documentElement.classList.remove('journey-root');
  }, []);
  useEffect(() => { document.documentElement.classList.toggle('locked', !loaded); }, [loaded]);

  const years = new Date().getFullYear() - startYear;

  return (
    <div className={`journey${loaded ? ' ready' : ''}`}>
      <div className="stage" aria-hidden>
        <Canvas dpr={[1, wide ? 1.75 : 1.4]} camera={{ fov: 40, near: 0.1, far: 800, position: [0, 0, 9] }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
          <JourneyScene reduced={reduced} onReady={onReady} />
          {wide && (
            <EffectComposer multisampling={0}>
              <Bloom intensity={0.9} luminanceThreshold={0.75} luminanceSmoothing={0.2} mipmapBlur />
              <ToneMapping mode={ToneMappingMode.AGX} />
              <Vignette eskil={false} offset={0.25} darkness={0.7} />
            </EffectComposer>
          )}
        </Canvas>
      </div>
      {!loaded && <Loader ready={ready} onDone={onDone} />}

      <header className="top">
        <a href="#lancio" className="logo">NICOLÒ MEGHA</a>
        <a className="pill sm2" href={asset(person.cv)} download>CV</a>
        <button className={`plus${menu ? ' open' : ''}`} aria-label={menu ? 'Chiudi il menu' : 'Apri il menu'} aria-expanded={menu} onClick={() => setMenu((m) => !m)}><i /><i /></button>
      </header>
      <Menu open={menu} close={closeMenu} />
      <Hud />
      <Nav />

      <main ref={main}>
        <section id="lancio" className="s-hero">
          <p className="kicker" data-reveal>Portfolio · {person.role}</p>
          <h1 className="outline" data-reveal><span>Nicolò</span> <span>Megha</span></h1>
          <p className="sub" data-reveal>Dall'interfaccia al database, fino in produzione. Oggi in ricerca e sviluppo su AI, computer vision e cybersecurity.</p>
          <p className="scroll-hint" aria-hidden>Scorri per il lancio</p>
        </section>

        <section className="s-count" aria-label="Conto alla rovescia">
          <div className="sticky"><Countdown /></div>
        </section>

        <section className="s-launch">
          <div className="sticky"><LaunchText /></div>
        </section>

        <section id="numeri" className="s-stats" aria-labelledby="numeri-t">
          <h2 id="numeri-t" className="sr-only">In numeri</h2>
          <ul>
            <li data-reveal><b><Counter to={years} suffix="+" /></b><div><h3>Anni</h3><p>di sviluppo web, dal primo sito WordPress alla ricerca</p></div></li>
            <li data-reveal><b><Counter to={jobs.length} /></b><div><h3>Esperienze</h3><p>tra azienda, ricerca e sviluppo e freelance</p></div></li>
            <li data-reveal><b><Counter to={research.items.length} /></b><div><h3>Progetti R&amp;D</h3><p>in Prisma, tra AI, visione artificiale e sicurezza</p></div></li>
            <li data-reveal><b><Counter to={110} /></b><div><h3>Su 110</h3><p>il voto del diploma ITS in sviluppo di applicazioni</p></div></li>
          </ul>
        </section>

        <section className="s-real">
          <div className="sticky">
            <h2 className="display blur" data-reveal>Dal browser<br />al database</h2>
            <p data-reveal>Interfaccia, API, dati, intelligenza artificiale e rilascio: seguo un prodotto in ogni fase.</p>
          </div>
        </section>

        <section id="competenze" className="s-skills" aria-labelledby="competenze-t">
          <div className="col">
            <p className="kicker" data-reveal>Competenze</p>
            <h2 id="competenze-t" className="display sm" data-reveal>Cosa porto a bordo</h2>
            <ol>
              {skills.map((g, i) => (
                <li key={g.title} data-reveal>
                  <span className="n">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{g.title}</h3>
                  <ul className="chips">{g.items.map((it) => <li key={it}>{it}</li>)}</ul>
                </li>
              ))}
            </ol>
            <p className="note" data-reveal>{basics}</p>
          </div>
        </section>

        <section id="progetto" className="s-work" aria-labelledby="progetto-t">
          <div className="j-feat" data-reveal>
            <p className="kicker">{featured.kicker}</p>
            <h2 id="progetto-t" className="display sm">{featured.title}</h2>
            <p className="j-lead">{featured.text}</p>
            <ul className="points">{featured.points.slice(0, 4).map((p) => <li key={p}>{p}</li>)}</ul>
            <ul className="chips">{featured.stack.map((s) => <li key={s}>{s}</li>)}</ul>
            <div className="j-acts">{featured.links.map((l) => <a key={l.href} className="pill solid" href={l.href} target="_blank" rel="noreferrer">{l.label}</a>)}</div>
          </div>
          <div className="phones" data-reveal>
            {featured.shots.map((sh) => (
              <figure key={sh.file}><img src={asset(sh.file)} alt={sh.alt} loading="lazy" width={300} height={650} /><figcaption>{sh.caption}</figcaption></figure>
            ))}
          </div>
          <div id="ricerca" className="research">
            <p className="kicker" data-reveal>{research.title}</p>
            <p className="j-intro" data-reveal>{research.intro}</p>
            <div className="j-cards">
              {research.items.map((r) => (
                <article key={r.title} className="j-card" data-reveal>
                  <p className="area">{r.area}</p>
                  <h3>{r.title}</h3>
                  <p>{r.text}</p>
                  <ul className="chips">{r.tags.map((t) => <li key={t}>{t}</li>)}</ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="esperienza" className="s-exp" aria-labelledby="esperienza-t">
          <div className="col">
            <p className="kicker" data-reveal>Esperienza</p>
            <h2 id="esperienza-t" className="display sm" data-reveal>Il percorso finora</h2>
            <ol className="timeline">
              {jobs.map((j) => (
                <li key={j.role + j.period} data-reveal className={j.current ? 'now' : ''}>
                  <span className="when">{j.period}</span>
                  <div><h3>{j.role}</h3><p className="where">{j.place}</p><p>{j.text}</p></div>
                </li>
              ))}
            </ol>
            <div id="formazione" className="j-edu">
              <p className="kicker" data-reveal>Formazione</p>
              {degrees.map((d) => (
                <div key={d.title} className="deg" data-reveal><b>{d.grade}</b><div><h3>{d.title}</h3><p>{d.place}</p></div></div>
              ))}
              <p className="note" data-reveal>Corsi: {courses.join(' · ')}. {languages}.</p>
            </div>
          </div>
        </section>

        <section id="contatti" className="s-contact" aria-labelledby="contatti-t">
          <h2 id="contatti-t" className="display outline-sm" data-reveal>{contact.title}</h2>
          <p data-reveal>{contact.text}</p>
          <a className="mail" href={`mailto:${person.email}`} data-reveal>{person.email}</a>
          <div className="j-acts" data-reveal>
            <a className="pill" href={person.links.linkedin.href} target="_blank" rel="noreferrer">LinkedIn</a>
            <a className="pill" href={person.links.github.href} target="_blank" rel="noreferrer">GitHub</a>
            <a className="pill solid" href={asset(person.cv)} download>Scarica il CV</a>
          </div>
          <footer>
            <span>{person.area}</span>
            <span><a href="?versione=scrivania">Scrivania 3D</a> · <a href="?versione=testo">Versione testo</a></span>
          </footer>
        </section>
      </main>
    </div>
  );
}
