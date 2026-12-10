import { lazy, Suspense, useMemo } from 'react';
import { ClassicPage } from './ClassicPage';
import { hasWebGL } from './world/webgl';

const Journey = lazy(() => import('./journey/Journey'));
const World = lazy(() => import('./world/World'));

// Di base il "viaggio" 3D guidato dallo scroll. ?versione=scrivania apre la scrivania in prima persona,
// ?versione=testo (o un browser senza WebGL) la pagina classica.
export function App() {
  const version = useMemo(() => {
    const v = new URLSearchParams(window.location.search).get('versione');
    if (v === 'testo' || !hasWebGL()) return 'testo';
    return v === 'scrivania' ? 'scrivania' : 'viaggio';
  }, []);
  if (version === 'testo') return <ClassicPage />;
  return (
    <Suspense fallback={<div className="boot" aria-hidden />}>
      {version === 'scrivania' ? <World /> : <Journey />}
    </Suspense>
  );
}
