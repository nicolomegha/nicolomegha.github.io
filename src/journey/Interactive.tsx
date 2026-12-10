import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { basics, degrees, courses, jobs, languages, skills } from '../data/profile';
import { anchorRef } from './anchors';
import { activeNode, FLOW_ACTIONS, FLOW_NODES, FLOW_STEPS, stepMs, stepT } from './flow';
import { drawMsg, drawScreen, MSG_H, MSG_W, SCREEN_H, SCREEN_W, stepMsg } from './flowScreens';
import { stackGroups, type Tech } from './stackGraph';
import { timeline } from './timeline';
import { ui, useUi } from './ui';

// Le parti interattive della pagina: il terminale d'apertura, la richiesta dal browser al database,
// le aree dello stack e la linea del tempo del percorso.

/* ---------- Apertura: il terminale che compila ---------- */

const BOOT = [
  { id: 'install', ok: '312 pacchetti · 1,2 s' },
  { id: 'lint', ok: 'nessun problema' },
  { id: 'test', ok: '128 superati' },
  { id: 'build', ok: 'scena 3D compilata' },
  { id: 'deploy', ok: 'online' },
];
const SPIN = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
const BOOT_STEP = 420;

/** Sostituisce la schermata di caricamento: il build aspetta che la scena 3D sia davvero pronta. */
export function BootTerminal({ ready, reduced, onDone }: { ready: boolean; reduced: boolean; onDone: () => void }) {
  const [now, setNow] = useState(0);
  const [out, setOut] = useState(false);
  const [done, setDone] = useState(reduced ? BOOT.length : 0);
  const readyRef = useRef(ready);
  readyRef.current = ready;
  useEffect(() => {
    const id = setInterval(() => setNow(performance.now()), 80);
    return () => clearInterval(id);
  }, []);
  // una fase ogni BOOT_STEP ms; finché la scena non è pronta il build resta "in corso"
  useEffect(() => {
    if (reduced) return;
    let t = 0;
    const tick = () => {
      setDone((d) => (d < 3 || readyRef.current ? Math.min(BOOT.length, d + 1) : d));
      t = window.setTimeout(tick, BOOT_STEP);
    };
    t = window.setTimeout(tick, 650);
    return () => clearTimeout(t);
  }, [reduced]);
  const finished = done >= BOOT.length;
  useEffect(() => {
    if (!finished) return;
    const a = setTimeout(() => { setOut(true); ui.set({ bootAt: performance.now() }); }, reduced ? 0 : 650);
    const b = setTimeout(onDone, reduced ? 300 : 1500);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [finished, onDone, reduced]);
  const spin = SPIN[Math.floor(now / 80) % SPIN.length];
  return (
    <div className={`loader${out ? ' out' : ''}`} role="status" aria-label={finished ? 'Pronto' : `Compilazione: ${BOOT[Math.min(done, BOOT.length - 1)].id}`}>
      <div className="boot-term" aria-hidden>
        <div className="bar"><i /><i /><i /><span>terminale · nicolomegha</span></div>
        <pre>
          <span className="cmd">$ npm run deploy</span>
          {BOOT.map((b, i) => (i <= done && i < BOOT.length ? (
            <span key={b.id} className="row">
              <span className="soft">▸ </span>{b.id.padEnd(9, ' ')}
              {i < done ? <span className={b.id === 'deploy' ? 'red' : 'ok'}>✓ {b.ok}</span> : <span className="soft">{spin} in corso</span>}
            </span>
          ) : null))}
          {finished && <span className="row final">➜ pronto · <span className="ok">nicolomegha.dev</span><i className="cur" /></span>}
        </pre>
      </div>
    </div>
  );
}

/* ---------- Dal browser al database ---------- */

/** Le tre schede sopra ai nodi della richiesta (solo su schermo largo): ogni nodo mostra l'ultima cosa che ha fatto. */
export function FlowCards() {
  const step = useUi((s) => s.flow.step);
  return (
    <>
      {FLOW_NODES.map((n, i) => {
        const live = step >= 0 && FLOW_STEPS[step].at === i;
        return (
          <div key={n.name} ref={anchorRef(`flow-${i}`)} className="anchor">
            <div className={`flow-card${live ? ' live' : ''}`}>
              <b>{n.name}</b><span>{n.tech}</span>
            </div>
          </div>
        );
      })}
    </>
  );
}

/** Sul telefono le finestre 3D sono piccole: qui si vede in grande la schermata del nodo al lavoro, o il messaggio in viaggio. */
function FlowMini() {
  const ref = useRef<HTMLCanvasElement>(null);
  const tall = useMedia('(max-aspect-ratio: 9/10)');
  useEffect(() => {
    const c = ref.current;
    if (!c || !tall) return;
    const g = c.getContext('2d')!;
    const msg = document.createElement('canvas');
    msg.width = MSG_W;
    msg.height = MSG_H;
    const mg = msg.getContext('2d')!;
    let raf = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (c.getBoundingClientRect().bottom < 0) return;
      const { action, step, at } = ui.get().flow;
      const now = performance.now();
      const v = { action, step, t: step >= 0 ? stepT(step, at, now) : 0, now };
      const m = step >= 0 ? stepMsg(action, step) : null;
      g.clearRect(0, 0, c.width, c.height);
      if (m) {
        // il messaggio, sopra la schermata del nodo verso cui va
        drawScreen(g, activeNode(step), v);
        g.fillStyle = 'rgba(6,7,11,0.55)';
        g.fillRect(0, 0, SCREEN_W, SCREEN_H);
        drawMsg(mg, action, step);
        g.drawImage(msg, 0, (SCREEN_H - MSG_H) / 2);
      } else drawScreen(g, step >= 0 ? activeNode(step) : 0, v);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [tall]);
  return tall ? <canvas ref={ref} className="flow-mini" width={SCREEN_W} height={SCREEN_H} aria-hidden /> : null;
}

function useMedia(q: string) {
  const [on, setOn] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const m = matchMedia(q);
    const f = () => setOn(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, [q]);
  return on;
}

export function FlowSection() {
  const ref = useRef<HTMLElement>(null);
  const { action, step } = useUi((s) => s.flow);
  const run = useCallback((a: number) => ui.set({ flow: { action: a, step: 0, at: performance.now() } }), []);
  // i passi avanzano da soli; l'ultimo resta acceso finché non si invia un'altra richiesta
  useEffect(() => {
    if (step < 0 || step >= FLOW_STEPS.length - 1) return;
    const id = setTimeout(() => ui.set({ flow: { action, step: step + 1, at: performance.now() } }), stepMs(step));
    return () => clearTimeout(id);
  }, [action, step]);
  // la prima volta che la sezione arriva a schermo parte una richiesta d'esempio
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && ui.get().flow.step < 0) { run(0); io.disconnect(); }
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [run]);
  const running = step >= 0 && step < FLOW_STEPS.length - 1;
  return (
    <section ref={ref} className="s-real" aria-labelledby="flow-t">
      <div className="sticky">
        <p className="kicker">Architettura</p>
        <h2 id="flow-t" className="display flow-t">Dal browser al database</h2>
        <p className="flow-sub">Scegli un'azione e segui la richiesta attraverso interfaccia, API e dati.</p>
        <div className="flow-ctl" role="group" aria-label="Azione da simulare">
          {FLOW_ACTIONS.map((a, i) => (
            <button key={a.label} type="button" className={`chip-btn${i === action ? ' on' : ''}`} aria-pressed={i === action} onClick={() => run(i)}>{a.label}</button>
          ))}
          <button type="button" className="pill solid sm2" onClick={() => run(action)} disabled={running}>{step === FLOW_STEPS.length - 1 ? 'Invia di nuovo' : 'Invia richiesta'} ▸</button>
        </div>
        <ol className="flow-steps" aria-hidden>
          {FLOW_STEPS.map((st, i) => <li key={st.label} className={i < step ? 'done' : i === step ? 'on' : ''} />)}
        </ol>
        <p className="flow-now" aria-live="polite">{step >= 0 ? <><b>{step + 1}/{FLOW_STEPS.length}</b> {FLOW_STEPS[step].label}</> : 'Pronto a partire'}</p>
        <span className="sr-only">{step >= 0 ? FLOW_ACTIONS[action].lines[step] : ''}</span>
        <FlowMini />
      </div>
    </section>
  );
}

/* ---------- Lo stack ---------- */

function Logo({ tech }: { tech: Tech }) {
  if (!tech.icon) return <span className="logo-tag" aria-hidden>{tech.name.slice(0, 2)}</span>;
  const n = parseInt(tech.icon.hex, 16);
  const dark = 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) < 70;
  return (
    <svg viewBox="0 0 24 24" aria-hidden><path d={tech.icon.path} fill={dark ? '#f2efec' : `#${tech.icon.hex}`} /></svg>
  );
}

const toggle = (i: number) => ui.set({ open: ui.get().open === i ? -1 : i });

/** Le etichette delle aree sopra al grafo 3D: si cliccano per aprirle (solo su schermo largo). */
export function HubButtons() {
  const open = useUi((s) => s.open);
  return (
    <>
      {stackGroups.map((g, i) => (
        <div key={g.title} ref={anchorRef(`hub-${i}`)} className="anchor">
          <button type="button" className={`hub${open === i ? ' on' : ''}`} aria-pressed={open === i} onClick={() => toggle(i)} tabIndex={-1}>
            {g.title.toLowerCase()}<small>{g.items.length}</small>
          </button>
        </div>
      ))}
    </>
  );
}

export function StackSection() {
  const open = useUi((s) => s.open);
  const g = open >= 0 ? stackGroups[open] : null;
  return (
    <section id="competenze" className="s-skills" aria-labelledby="competenze-t">
      <div className="sticky">
        <div className="col panel">
          <p className="kicker">Competenze</p>
          <h2 id="competenze-t" className="display sm">Il mio stack</h2>
          <p className="hint">Apri un'area del grafo, oppure sceglila qui sotto, per vedere tecnologie e dettagli.</p>
          <div className="areas">
            {stackGroups.map((gr, i) => (
              <button key={gr.title} type="button" className={open === i ? 'on' : ''} aria-expanded={open === i} aria-controls="area-detail" onClick={() => toggle(i)}>
                <span className="n">{String(i + 1).padStart(2, '0')}</span>{gr.title}<small>{gr.items.length}</small>
              </button>
            ))}
          </div>
          <div id="area-detail" className={`area-detail${g ? ' on' : ''}`} aria-live="polite">
            {g && (
              <>
                <h3>{g.title}</h3>
                <ul className="techs">{g.items.map((t) => <li key={t.name}><Logo tech={t} />{t.name}</li>)}</ul>
                <ul className="chips">{skills[open].items.map((it) => <li key={it}>{it}</li>)}</ul>
              </>
            )}
          </div>
          <p className="note">{basics}</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- Il percorso ---------- */

export function TimelineSection() {
  const track = useRef<HTMLDivElement>(null);
  const tl = useMemo(() => timeline(jobs), []);
  const sel = useUi((s) => s.job);
  const n = tl.bars.length;
  const auto = useRef(-1);
  // scorrendo si passa da un'esperienza all'altra, dalla più vecchia; un clic sceglie finché lo scroll non cambia tappa
  useLayoutEffect(() => {
    const on = () => {
      const el = track.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(0.999, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      const i = Math.floor(p * n);
      if (i !== auto.current) { auto.current = i; ui.set({ job: i }); }
    };
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, [n]);
  const pick = (i: number) => ui.set({ job: (i + n) % n });
  const b = tl.bars[sel];
  return (
    <section id="esperienza" className="s-exp" aria-labelledby="esperienza-t">
      <div ref={track} className="exp-track">
        <div className="sticky">
          <div className="col">
            <p className="kicker">Esperienza</p>
            <h2 id="esperienza-t" className="display sm tl-t">Il percorso finora</h2>
            <div className="tl">
              <div className="tl-axis" aria-hidden>
                {tl.years.map((y) => <span key={y.year} style={{ left: `${y.left * 100}%` }}>{y.year}</span>)}
                <em style={{ left: `${tl.today * 100}%` }}>oggi</em>
              </div>
              <ol className="tl-rows">
                {tl.bars.map((bar, i) => (
                  <li key={bar.job.role + bar.job.period} className={i === sel ? 'on' : ''}>
                    <button type="button" aria-pressed={i === sel} onClick={() => pick(i)}>
                      <span className="tl-label">{bar.job.role}</span>
                      <span className="tl-lane"><i className={bar.job.current ? 'now' : ''} style={{ left: `${bar.left * 100}%`, width: `${bar.width * 100}%` }} /></span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            <article className="tl-card" aria-live="polite">
              <p className="when">{b.job.period}{b.job.current && <span className="badge">in corso</span>}</p>
              <h3>{b.job.role}</h3>
              <p className="where">{b.job.place}</p>
              <p>{b.job.text}</p>
            </article>
            <div className="tl-nav">
              <button type="button" onClick={() => pick(sel - 1)} aria-label="Esperienza precedente">‹</button>
              <span>{sel + 1} / {n}</span>
              <button type="button" onClick={() => pick(sel + 1)} aria-label="Esperienza successiva">›</button>
            </div>
          </div>
        </div>
      </div>
      <div id="formazione" className="j-edu col">
        <p className="kicker" data-reveal>Formazione</p>
        {degrees.map((d) => (
          <div key={d.title} className="deg" data-reveal><b>{d.grade}</b><div><h3>{d.title}</h3><p>{d.place}</p></div></div>
        ))}
        <p className="note" data-reveal>Corsi: {courses.join(' · ')}. {languages}.</p>
      </div>
    </section>
  );
}
