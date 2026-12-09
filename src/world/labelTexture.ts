import { CanvasTexture, SRGBColorSpace } from 'three';

// Disegna una piccola etichetta (dorso di un raccoglitore, post-it, biglietto) su una texture.
export function labelTexture(lines: string[], opts: { w?: number; h?: number; bg: string; fg: string; size?: number; align?: CanvasTextAlign; rotate?: boolean }) {
  const { w = 256, h = 256, bg, fg, size = 34, align = 'center', rotate = false } = opts;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.fillStyle = fg;
  g.textAlign = align;
  g.textBaseline = 'middle';
  if (rotate) { g.translate(w / 2, h / 2); g.rotate(-Math.PI / 2); g.translate(-h / 2, -w / 2); }
  const [cw, ch] = rotate ? [h, w] : [w, h];
  const x = align === 'left' ? cw * 0.1 : cw / 2;
  lines.forEach((line, i) => {
    const s = i === 0 ? size : size * 0.62;
    g.font = `${i === 0 ? 800 : 500} ${s}px "Sofia Sans Condensed", "Arial Narrow", Arial, sans-serif`;
    const y = ch / 2 + (i - (lines.length - 1) / 2) * size * 1.05;
    g.fillText(line, x, y, cw * 0.86);
  });
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
