import {
  siApachemaven, siCss, siDocker, siFigma, siFlyway, siGit, siGithubactions, siHibernate, siHtml5, siJavascript, siJsonwebtokens,
  siJunit5, siMysql, siNextdotjs, siNodedotjs, siOpenjdk, siPhp, siPostgresql, siPostman, siPwa, siPython, siReact, siRedux,
  siShopify, siSpringboot, siSpringsecurity, siTailwindcss, siTypescript, siVite, siVitest, siWordpress, siYolo,
} from 'simple-icons';
import type { Vec } from './keyframes';

// Il grafo dello stack: un nodo per ogni categoria di competenze (stesso ordine di `skills` in profile.ts)
// e attorno le tecnologie, col loro logo (Simple Icons, CC0) o con una sigla quando un logo non esiste.

export type Icon = { title: string; hex: string; path: string };
export type Tech = { name: string; icon?: Icon };

const t = (icon: Icon, name = icon.title): Tech => ({ name, icon });
const tag = (name: string): Tech => ({ name });

export const stackGroups: Array<{ title: string; items: Tech[] }> = [
  { title: 'Frontend', items: [t(siReact), t(siNextdotjs), t(siTypescript), t(siJavascript), t(siHtml5), t(siCss), t(siTailwindcss), t(siVite), t(siRedux), t(siPwa, 'PWA')] },
  { title: 'Backend', items: [t(siOpenjdk, 'Java'), t(siSpringboot), t(siSpringsecurity), t(siJsonwebtokens, 'JWT'), t(siPython), t(siNodedotjs), t(siPhp)] },
  { title: 'Dati', items: [t(siPostgresql), t(siMysql), t(siHibernate), t(siFlyway)] },
  { title: 'AI e visione', items: [t(siYolo, 'YOLO'), tag('LLM'), tag('RAG'), tag('Agenti')] },
  { title: 'Qualità e DevOps', items: [t(siJunit5), tag('Testcontainers'), t(siVitest), tag('Playwright'), t(siPostman), t(siDocker), t(siGithubactions), t(siGit), t(siApachemaven, 'Maven')] },
  { title: 'Design', items: [t(siFigma), tag('UX/UI'), tag('Design system')] },
  { title: 'CMS ed e-commerce', items: [t(siWordpress), t(siShopify), tag('SEO')] },
  { title: 'Cybersecurity', items: [tag('CVSS'), tag('EPSS'), tag('KEV'), tag('Auth')] },
];

// Collegamenti tra categorie: l'anello attorno e qualche legame trasversale.
const cross: Array<[number, number]> = [[0, 1], [1, 2], [1, 3], [1, 4], [0, 5], [0, 6], [7, 1], [3, 2]];

// pos: dove sta la tecnologia quando la sua area è aperta; ring: il suo posto sul cerchio dell'area chiusa.
export type GraphLayout = { hubs: Vec[]; leaves: Array<{ group: number; item: number; pos: Vec; ring: Vec }>; links: Array<[Vec, Vec]> };

/** Le posizioni (coordinate locali): categorie su un'ellisse, con più spazio a quelle che hanno più tecnologie;
 * le tecnologie di un'area aperta si allargano a ventaglio verso il centro dell'anello, che è vuoto. */
export function graphLayout(): GraphLayout {
  const weights = stackGroups.map((g) => g.items.length + 3);
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  const angles = weights.map((w) => { const a = ((acc + w / 2) / total) * Math.PI * 2 + Math.PI / 2; acc += w; return a; });
  const hubs: Vec[] = angles.map((a, i) => [Math.cos(a) * 2.05, Math.sin(a) * 2.4, Math.sin(i * 1.7) * 0.5]);
  const leaves: GraphLayout['leaves'] = [];
  stackGroups.forEach((g, gi) => {
    const out = angles[gi] + Math.PI;
    const n = g.items.length;
    let item = 0;
    const rings = n > 5 ? [{ r: 1.0, k: Math.ceil(n / 2) }, { r: 1.6, k: Math.floor(n / 2) }] : [{ r: 1.1, k: n }];
    rings.forEach(({ r, k }, ri) => {
      const step = 0.62 / r;
      for (let j = 0; j < k; j++) {
        const a = out + (j - (k - 1) / 2) * step + (ri === 1 ? step * 0.5 * (k % 2 === 0 ? 0 : 1) : 0);
        const h = hubs[gi];
        const ra = (item / n) * Math.PI * 2 + gi;
        leaves.push({
          group: gi, item: item++,
          pos: [h[0] + Math.cos(a) * r, h[1] + Math.sin(a) * r, h[2] + (ri === 1 ? -0.15 : 0)],
          ring: [h[0] + Math.cos(ra) * RING, h[1] + Math.sin(ra) * RING, h[2]],
        });
      }
    });
  });
  const ring = hubs.map((_h, i) => [i, (i + 1) % hubs.length] as [number, number]);
  const links: GraphLayout['links'] = [...ring, ...cross].map(([a, b]) => [hubs[a], hubs[b]]);
  return { hubs, leaves, links };
}

/** Raggio del cerchio di un'area chiusa. */
export const RING = 0.5;

export const graph = graphLayout();

/** Quanto è aperta ogni area (0 chiusa, 1 aperta): lo anima la scena verso l'area scelta, lo leggono particelle e loghi. */
export const expand = new Float32Array(stackGroups.length);

/** Quanto è grande il grafo (metà larghezza e metà altezza, coordinate locali), per farlo stare nello spazio libero. */
export const graphExtent = (() => {
  let x = 0, y = 0;
  for (const p of [...graph.hubs, ...graph.leaves.map((l) => l.pos)]) { x = Math.max(x, Math.abs(p[0])); y = Math.max(y, Math.abs(p[1])); }
  return { x: x + 0.95, y: y + 0.45 }; // margine per le etichette delle aree
})();
