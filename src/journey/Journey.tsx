import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { asset } from '../asset';
import { contact, featured, jobs, method, person, releases, research } from '../data/profile';
import { BootTerminal, FlowCards, FlowSection, HubButtons, StackSection, TimelineSection } from './Interactive';
import { JourneyScene } from './JourneyScene';
import { scrollStore, stageAt, useStage } from './scroll';
import { ShowcaseSection, type ShowItem } from './ShowcaseSection';
import './journey.css';

// La pagina "dal commit al deploy": una sola scena 3D fissa dietro, le sezioni HTML scorrono sopra e ne guidano la regia.

const NAV = [
  { id: 'inizio', label: 'Inizio', short: 'Inizio', at: 0 },
  { id: 'numeri', label: 'Numeri', short: 'Numeri', at: 3 },
  { id: 'competenze', label: 'Competenze', short: 'Skill', at: 5 },
  { id: 'progetto', label: 'Progetti', short: 'Progetti', at: 6 },
  { id: 'esperienza', label: 'Esperienza', short: 'Percorso', at: 7 },
  { id: 'contatti', label: 'Contatti', short: 'Contatti', at: 8 },
];
const STATUS = ['In sviluppo', 'Metodo', 'Rilasci', 'In produzione', 'Architettura', 'Stack', 'Progetti', 'Storico', 'In ascolto'];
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

function Hud() {
  const stage = useStage((sn) => Math.min(8, Math.floor(sn.s + 0.15)));
  const alt = useStage((sn) => Math.round((sn.s / 9) * 100));
  return (
    <div className="hud" aria-hidden>
      <i className="c tl" /><i className="c tr" /><i className="c bl" /><i className="c br" />
      <div className="status"><b>main</b> {STATUS[stage]}<span className="blocks">{Array.from({ length: 8 }, (_, i) => <i key={i} className={i <= stage ? 'on' : ''} />)}</span></div>
      <div className="alt">
        {[900, 800, 700, 600, 500, 400, 300, 200, 100, 0].map((n) => <span key={n}>{n}</span>)}
        <em style={{ top: `${100 - alt}%` }} />
      </div>
    </div>
  );
}

const METHOD: ShowItem[] = method.phases.map((p) => ({ tag: p.tag, title: p.title, text: p.text, where: p.where }));
const RELEASES: ShowItem[] = releases.items.map((r) => ({ tag: r.ctx.split(' · ')[0].replace('Progetto personale', 'Personale'), title: r.name, text: r.lines.join('. ') + '.', where: r.stack, links: r.links }));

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
      {!loaded && <BootTerminal ready={ready} reduced={reduced} onDone={onDone} />}

      <header className="top">
        <a href="#inizio" className="logo">NICOLÒ MEGHA</a>
        <a className="pill sm2" href={asset(person.cv)} download>CV</a>
        <button className={`plus${menu ? ' open' : ''}`} aria-label={menu ? 'Chiudi il menu' : 'Apri il menu'} aria-expanded={menu} onClick={() => setMenu((m) => !m)}><i /><i /></button>
      </header>
      <Menu open={menu} close={closeMenu} />
      <Hud />
      <div className="anchors">
        <HubButtons />
        <FlowCards />
      </div>
      <Nav />

      <main ref={main}>
        <section id="inizio" className="s-hero">
          <div className="hero-id" data-reveal>
            <img src={asset(person.photo)} alt={`Foto di ${person.name}`} width={88} height={88} />
            <p className="kicker">Portfolio · {person.role}<span>{person.facts[0]}</span></p>
          </div>
          <h1 className="outline" data-reveal><span>Nicolò</span> <span>Megha</span></h1>
          <p className="sub" data-reveal>Dall'interfaccia al database, fino in produzione. Oggi in ricerca e sviluppo su AI, computer vision e cybersecurity.</p>
          <div className="j-acts" data-reveal>
            <a className="pill solid" href={asset(person.cv)} download>Scarica il CV</a>
            <a className="pill" href="#contatti">Scrivimi</a>
          </div>
          <p className="scroll-hint" aria-hidden>Scorri: il codice va in produzione</p>
        </section>

        <ShowcaseSection id="metodo" sec={1} kicker={method.kicker} title={method.title} lead={method.lead} items={METHOD} whereLabel="Dove l'ho fatto" />

        <ShowcaseSection id="rilasci" sec={2} kicker={releases.kicker} title={releases.title} lead={releases.lead} items={RELEASES} whereLabel="Con" />

        <section id="numeri" className="s-stats" aria-labelledby="numeri-t">
          <h2 id="numeri-t" className="sr-only">In numeri</h2>
          <ul>
            <li data-reveal><b><Counter to={years} suffix="+" /></b><div><h3>Anni</h3><p>di sviluppo web, dal primo sito WordPress alla ricerca</p></div></li>
            <li data-reveal><b><Counter to={jobs.length} /></b><div><h3>Esperienze</h3><p>tra azienda, ricerca e sviluppo e freelance</p></div></li>
            <li data-reveal><b><Counter to={research.items.length} /></b><div><h3>Progetti R&amp;D</h3><p>in Prisma, tra AI, visione artificiale e sicurezza</p></div></li>
          </ul>
        </section>

        <FlowSection />

        <StackSection />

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

        <TimelineSection />

        <section id="contatti" className="s-contact" aria-labelledby="contatti-t">
          <p className="prompt" aria-hidden data-reveal><span>$</span> nuovo-messaggio --a nicolo<i /></p>
          <h2 id="contatti-t" className="display outline-sm" data-reveal>{contact.title}</h2>
          <div className="contact-me" data-reveal>
            <img src={asset(person.photo)} alt="" width={56} height={56} loading="lazy" />
            <p><b>{person.name}</b><span>{person.role} · {person.area}</span></p>
          </div>
          <p data-reveal>{contact.text}</p>
          <a className="mail" href={`mailto:${person.email}`} data-reveal>{person.email}</a>
          <div className="j-acts" data-reveal>
            <a className="pill" href={person.links.linkedin.href} target="_blank" rel="noreferrer">LinkedIn</a>
            <a className="pill" href={person.links.github.href} target="_blank" rel="noreferrer">GitHub</a>
            <a className="pill solid" href={asset(person.cv)} download>Scarica il CV</a>
          </div>
          <footer>
            <span>{person.area}</span>
            <span>{person.role}</span>
          </footer>
        </section>
      </main>
    </div>
  );
}
