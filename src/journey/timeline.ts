import type { Job } from '../data/profile';

// La linea del tempo del percorso: le esperienze in ordine cronologico, come barre su un asse di mesi.

/** Mesi trascorsi dall'anno 0 per una data AAAA-MM. */
export const month = (ym: string) => { const [y, m] = ym.split('-').map(Number); return y * 12 + (m - 1); };
const nowMonth = (now: Date) => now.getFullYear() * 12 + now.getMonth();

export type Bar = { job: Job; start: number; end: number; left: number; width: number };

export function timeline(jobs: Job[], now = new Date()) {
  const sorted = [...jobs].sort((a, b) => month(a.from) - month(b.from));
  const today = nowMonth(now);
  const firstYear = Math.floor(month(sorted[0].from) / 12);
  const min = firstYear * 12;
  const max = Math.max(today + 1, ...sorted.map((j) => (j.to ? month(j.to) + 1 : today + 1)));
  const span = max - min;
  const bars: Bar[] = sorted.map((job) => {
    const start = month(job.from);
    const end = job.to ? month(job.to) + 1 : today + 1; // il mese finale è compreso
    return { job, start, end, left: (start - min) / span, width: Math.max(1, end - start) / span };
  });
  const years: Array<{ year: number; left: number }> = [];
  for (let y = firstYear; y * 12 < max; y++) years.push({ year: y, left: (y * 12 - min) / span });
  return { bars, years, today: (today - min) / span };
}
