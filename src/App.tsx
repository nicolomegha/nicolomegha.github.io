import { lazy, Suspense, useMemo } from 'react';
import { asset } from './asset';
import { person } from './data/profile';
import { hasWebGL } from './webgl';

const Journey = lazy(() => import('./journey/Journey'));

// Il sito è il viaggio 3D guidato dallo scroll. Senza WebGL resta solo un biglietto da visita con i contatti.
export function App() {
  const webgl = useMemo(hasWebGL, []);
  if (!webgl) return <NoWebGL />;
  return (
    <Suspense fallback={<div className="boot" aria-hidden />}>
      <Journey />
    </Suspense>
  );
}

function NoWebGL() {
  return (
    <main className="no3d">
      <h1>{person.name}</h1>
      <p>{person.role}</p>
      <p className="soft">Questo browser non supporta la grafica 3D del sito. Puoi comunque scrivermi o scaricare il CV.</p>
      <p className="acts">
        <a className="btn main" href={`mailto:${person.email}`}>{person.email}</a>
        <a className="btn" href={asset(person.cv)} download>Scarica il CV</a>
      </p>
    </main>
  );
}
