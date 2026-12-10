import { useProgress } from '@react-three/drei';
import { Bloom, EffectComposer, N8AO, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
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
  // La presentazione si riduce appena si inizia a guardarsi intorno; il pulsante "Chi sono" la riapre.
  const [intro, setIntro] = useState(true);
  const wide = useWide();
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const panelRef = useRef<HTMLDivElement>(null);
  const idx = place ? places.findIndex((p) => p.id === place) : -1;
  const step = (d: 1 | -1) => go(places[(idx + d + places.length) % places.length].id);
  // Sposta l'inquadratura di metà pannello: a destra su schermi larghi, in basso sul telefono.
  const panel = wide ? { x: 230, y: 0 } : { x: 0, y: Math.round(window.innerHeight * 0.27) };

  useEffect(() => {
    const on = (e: KeyboardEvent) => { if (e.key === 'Escape') go(null); };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [go]);
  useEffect(() => { if (place) panelRef.current?.focus(); }, [place]);

  const pick = (id: PlaceId) => go(id);

  return (
    <div className="world">
      <Canvas shadows="soft" dpr={[1, 1.75]} camera={{ fov: 52, near: 0.03, far: 30 }} onPointerMissed={() => place && go(null)} onPointerDown={() => setIntro(false)} aria-label="Scrivania 3D: clicca un oggetto per aprire una sezione">
        <Suspense fallback={null}>
          <Scene open={place} onPick={pick} reduced={reduced} />
        </Suspense>
        <CameraRig place={place} reduced={reduced} panel={panel} />
        {/* Su schermi grandi: occlusione ambientale morbida, un filo di bagliore sulle luci e vignettatura. */}
        {wide && (
          <EffectComposer multisampling={0}>
            <N8AO aoRadius={0.35} distanceFalloff={0.6} intensity={2.2} quality="medium" halfRes />
            <Bloom mipmapBlur intensity={0.35} luminanceThreshold={0.92} />
            <Vignette offset={0.35} darkness={0.45} />
            <ToneMapping mode={ToneMappingMode.AGX} />
          </EffectComposer>
        )}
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

      {!place && !intro && (
        <button type="button" className="intro-chip" onClick={() => setIntro(true)}>Chi sono</button>
      )}
      {!place && intro && (
        <section className="intro" aria-labelledby="t-intro">
          <button type="button" className="x small-x" onClick={() => setIntro(false)} aria-label="Riduci la presentazione">×</button>
          <h1 id="t-intro">{person.name}</h1>
          <p className="role">{person.role}</p>
          <p>{person.lead}</p>
          <p className="hint">Sei seduto alla mia scrivania: trascina per guardarti intorno, clicca un oggetto per avvicinarti.</p>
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
