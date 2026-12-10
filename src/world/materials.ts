import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

// Texture disegnate al volo (niente file da scaricare): venature del legno e listoni del pavimento.
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
}

function finish(c: HTMLCanvasElement, repeat: [number, number]) {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 8;
  return t;
}

function grain(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, base: string, dark: string) {
  g.fillStyle = base;
  g.fillRect(x, y, w, h);
  for (let i = 0; i < h * 0.9; i++) {
    const yy = y + rnd() * h;
    g.strokeStyle = dark;
    g.globalAlpha = 0.04 + rnd() * 0.12;
    g.lineWidth = 0.5 + rnd() * 1.6;
    g.beginPath();
    g.moveTo(x, yy);
    for (let xx = x; xx <= x + w; xx += 24) g.lineTo(xx, yy + Math.sin(xx * 0.01 + i) * (1 + rnd() * 2.5));
    g.stroke();
  }
  g.globalAlpha = 1;
}

// Piano della scrivania: rovere chiaro con venature lunghe.
export function deskWood() {
  const [c, g] = canvas(1024, 512);
  grain(g, 0, 0, 1024, 512, '#c9a57c', '#6b4a2b');
  return finish(c, [1, 1]);
}

// Pavimento: listoni di legno più scuro, sfalsati.
export function floorWood() {
  const [c, g] = canvas(1024, 1024);
  const rows = 8;
  const h = 1024 / rows;
  for (let r = 0; r < rows; r++) {
    let x = -rnd() * 400;
    while (x < 1024) {
      const w = 300 + rnd() * 420;
      const tone = 0.85 + rnd() * 0.25;
      const base = `rgb(${Math.round(158 * tone)},${Math.round(118 * tone)},${Math.round(82 * tone)})`;
      grain(g, x, r * h, w, h, base, '#4a3020');
      g.fillStyle = 'rgba(40,25,15,.55)';
      g.fillRect(x, r * h, 2, h);
      x += w;
    }
    g.fillStyle = 'rgba(40,25,15,.5)';
    g.fillRect(0, r * h, 1024, 2);
  }
  return finish(c, [3, 3]);
}

// Cielo visto dalla finestra: azzurro che schiarisce verso l'orizzonte.
export function skyTexture() {
  const [c, g] = canvas(64, 256);
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, '#7fb2e5');
  grd.addColorStop(0.7, '#cfe4f5');
  grd.addColorStop(1, '#f4efe6');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 256);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}
