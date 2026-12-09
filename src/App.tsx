import { lazy, Suspense, useMemo } from 'react';
import { ClassicPage } from './ClassicPage';
import { hasWebGL } from './world/webgl';

const World = lazy(() => import('./world/World'));

// Versione 3D (scrivania da esplorare) se il browser la regge; ?versione=testo apre la pagina classica.
export function App() {
  const textOnly = useMemo(() => new URLSearchParams(window.location.search).get('versione') === 'testo' || !hasWebGL(), []);
  if (textOnly) return <ClassicPage />;
  return (
    <Suspense fallback={<div className="loading" role="status">Preparo la scrivania…</div>}>
      <World />
    </Suspense>
  );
}
