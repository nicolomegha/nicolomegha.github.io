import { useProgress } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { asset } from '../asset';
import { person } from '../data/profile';
import { PanelContent } from '../panels/Panel';
import { CameraRig } from './CameraRig';
import { places, placeById, type PlaceId } from './places';
import { Scene } from './Scene';
import { useHashPlace } from './useHashPlace';
import './world.css';

function Loading() {
  const { active, progress } = useProgress();
  if (!active) return null;
  return <div className="loading" role="status">Preparo la scrivania… {Math.round(progress)}%</div>;
}

function useWide() {
  const [wide, setWide] = useState(() => window.innerWidth >= 900);
  useEffect(() => {
    const on = () => setWide(window.innerWidth >= 900);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return wide;
}

export default function World() {
  const [place, go] = useHashPlace();
  const wide = useWide();
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const panelRef = useRef<HTMLDivElement>(null);
  const idx = place ? places.findIndex((p) => p.id === place) : -1;
  const step = (d: 1 | -1) => go(places[(idx + d + places.length) % places.length].id);
  // Sposta l'inquadratura di metà pannello: a destra su schermi larghi, in basso sul telefono.
  const panel = wide ? { x: 230, y: 0 } : { x: 0, y: Math.round(window.innerHeight * 0.27) };
  // Nella vista d'insieme la scrivania si sposta a destra (o in alto sul telefono) per lasciare spazio alla presentazione.
  const intro = wide ? { x: -170, y: 0 } : { x: 0, y: Math.round(window.innerHeight * 0.14) };

  useEffect(() => {
    const on = (e: KeyboardEvent) => { if (e.key === 'Escape') go(null); };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [go]);
  useEffect(() => { if (place) panelRef.current?.focus(); }, [place]);

  const pick = (id: PlaceId) => go(id);

  return (
    <div className="world">
      <Canvas shadows dpr={[1, 1.75]} camera={{ fov: 42, near: 0.05, far: 40 }} onPointerMissed={() => place && go(null)} aria-label="Scrivania 3D: clicca un oggetto per aprire una sezione">
        <Suspense fallback={null}>
          <Scene open={place} onPick={pick} reduced={reduced} />
        </Suspense>
        <CameraRig place={place} reduced={reduced} panel={panel} intro={intro} />
      </Canvas>
      <Loading />

      <header className="wbar">
        <button type="button" className="wname" onClick={() => go(null)}>{person.name}</button>
        <nav aria-label="Oggetti della scrivania">
          {places.map((p) => (
            <button type="button" key={p.id} className={p.id === place ? 'on' : undefined} aria-current={p.id === place ? 'true' : undefined} onClick={() => go(p.id)}>{p.label}</button>
          ))}
        </nav>
        <a className="wtext" href="?versione=testo">Versione testo</a>
      </header>

      {!place && (
        <section className="intro" aria-labelledby="t-intro">
          <h1 id="t-intro">{person.name}</h1>
          <p className="role">{person.role}</p>
          <p>{person.lead}</p>
          <p className="hint">Clicca un oggetto sulla scrivania per aprire la sezione.</p>
          <div className="acts">
            <button type="button" className="btn main" onClick={() => go('progetto')}>Inizia dal monitor</button>
            <a className="btn" href={asset(person.cv)} download>Scarica il CV</a>
          </div>
        </section>
      )}

      {place && (
        <aside className="panel" ref={panelRef} tabIndex={-1} aria-labelledby="t-panel">
          <div className="phead">
            <span id="t-panel">{placeById(place).label} <span className="soft">· {placeById(place).object}</span></span>
            <button type="button" className="x" onClick={() => go(null)} aria-label="Chiudi e torna alla scrivania">×</button>
          </div>
          <div className="pbody"><PanelContent id={place} /></div>
          <div className="pfoot">
            <button type="button" className="btn" onClick={() => step(-1)}>‹ {places[(idx - 1 + places.length) % places.length].label}</button>
            <button type="button" className="btn" onClick={() => step(1)}>{places[(idx + 1) % places.length].label} ›</button>
          </div>
        </aside>
      )}
    </div>
  );
}
