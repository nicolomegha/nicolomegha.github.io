import { useRef } from 'react';
import { local, useStage } from './scroll';
import { itemAt, localFor, sectionVh } from './showcase';

// La parte HTML dei caroselli: titolo, elenco cliccabile, dettaglio dell'elemento attivo, frecce
// e una zona da trascinare sopra alle carte 3D. Scegliere un elemento porta la pagina al suo tratto di scroll.

export type ShowItem = { tag: string; title: string; text: string; where: string[]; links?: { label: string; href: string }[] };

type Props = { id: string; sec: number; kicker: string; title: string; lead: string; items: ShowItem[]; whereLabel: string };

export function ShowcaseSection({ id, sec, kicker, title, lead, items, whereLabel }: Props) {
  const n = items.length;
  const ref = useRef<HTMLElement>(null);
  const active = useStage((sn) => itemAt(local(sn.s, sec), n));
  const drag = useRef<{ x: number; y: number } | null>(null);

  const go = (k: number) => {
    const el = ref.current;
    if (!el) return;
    const i = Math.min(n - 1, Math.max(0, k));
    const top = el.getBoundingClientRect().top + window.scrollY + localFor(i, n) * el.offsetHeight;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  };

  const it = items[active];
  return (
    <section ref={ref} id={id} className="s-show" style={{ height: `${sectionVh(n)}vh` }} aria-labelledby={`${id}-t`}>
      <div className="sticky">
        <div className="show-col">
          <p className="kicker">{kicker}</p>
          <h2 id={`${id}-t`} className="display sm">{title}</h2>
          <p className="show-lead">{lead}</p>
          <ol className="show-list">
            {items.map((x, k) => (
              <li key={x.title} className={k === active ? 'on' : k < active ? 'done' : ''}>
                <button type="button" onClick={() => go(k)} aria-current={k === active ? 'step' : undefined} aria-label={`${x.tag}: ${x.title}`}>
                  <span className="n">{String(k + 1).padStart(2, '0')}</span>
                  <span className="tag">{x.tag}</span>
                  <b>{x.title}</b>
                </button>
              </li>
            ))}
          </ol>
          <div className="show-detail" aria-live="polite" key={active}>
            <p className="show-tag"><span>{String(active + 1).padStart(2, '0')}</span> {it.tag}</p>
            <h3>{it.title}</h3>
            <p>{it.text}</p>
            <p className="where"><small>{whereLabel}</small>{it.where.map((w) => <span key={w}>{w}</span>)}</p>
            {it.links && <p className="links">{it.links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noreferrer">{l.label} ↗</a>)}</p>}
          </div>
          <div className="show-nav">
            <button type="button" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Precedente">←</button>
            <span className="count">{active + 1} / {n}</span>
            <button type="button" onClick={() => go(active + 1)} disabled={active === n - 1} aria-label="Successivo">→</button>
            <span className="hint">Scorri, trascina le carte o scegli dall'elenco</span>
          </div>
        </div>
        <div
          className="show-drag"
          aria-hidden
          onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; }}
          onPointerUp={(e) => {
            const d = drag.current;
            drag.current = null;
            if (!d) return;
            const dx = e.clientX - d.x, dy = e.clientY - d.y;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(active + (dx < 0 ? 1 : -1));
            else if (Math.abs(dx) < 8 && Math.abs(dy) < 8) go(active + 1 < n ? active + 1 : 0);
          }}
          onPointerCancel={() => { drag.current = null; }}
        />
      </div>
    </section>
  );
}
