import { useCallback, useEffect, useState } from 'react';
import { isPlaceId, type PlaceId } from './places';

// Il luogo aperto vive nell'hash dell'indirizzo (#progetto, #contatti...), così si può condividere un link diretto.
const read = (): PlaceId | null => {
  const h = window.location.hash.slice(1);
  return isPlaceId(h) ? h : null;
};

export function useHashPlace() {
  const [place, setPlace] = useState<PlaceId | null>(read);
  useEffect(() => {
    const on = () => setPlace(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = useCallback((id: PlaceId | null) => {
    if (id) window.location.hash = id;
    else history.replaceState(null, '', window.location.pathname + window.location.search);
    setPlace(id);
  }, []);
  return [place, go] as const;
}
