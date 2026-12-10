import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { CanvasTexture, MathUtils, Mesh, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { ringPose } from './showcase';
import { ui } from './ui';

// L'editor sospeso nel buio: in apertura scrive da solo il codice, poi scivola al posto della prima carta
// del carosello "Come lavoro" e lascia il posto alle fasi del lavoro.

export const CODE = [
  '// nicolo.tsx',
  "import { react, spring, postgres } from 'stack';",
  '',
  'export const sviluppatore = {',
  "  nome: 'Nicolò Megha',",
  "  ruolo: 'Full Stack Developer',",
  "  base: 'Galatina, Lecce',",
  "  focus: ['AI', 'visione', 'sicurezza'],",
  '};',
  '',
  'export function costruisci(idea: Idea) {',
  '  return rilascia(testa(progetta(idea)));',
  '}',
];

const W = 1024, H = 680, LH = 38, TOP = 108, LEFT = 86;
const KEYWORDS = new Set(['import', 'from', 'export', 'const', 'function', 'return']);
const INK = '#f2efec', SOFT = '#7d7a88', RED = '#ff6a40', TEAL = '#8fd6c4', BLUE = '#8fb4ff';

function frame(g: CanvasRenderingContext2D, title: string) {
  g.clearRect(0, 0, W, H);
  g.fillStyle = 'rgba(9,11,18,0.94)';
  g.strokeStyle = 'rgba(255,255,255,0.16)';
  g.lineWidth = 2;
  g.beginPath();
  g.roundRect(2, 2, W - 4, H - 4, 26);
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.05)';
  g.beginPath();
  g.roundRect(2, 2, W - 4, 58, [26, 26, 0, 0]);
  g.fill();
  ['#ff4a1c', '#5b5868', '#5b5868'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(34 + i * 26, 31, 8, 0, Math.PI * 2); g.fill(); });
  g.fillStyle = SOFT;
  g.font = '500 22px ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';
  g.textAlign = 'center';
  g.fillText(title, W / 2, 39);
  g.textAlign = 'left';
  g.font = '500 25px ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';
}

function drawCode(g: CanvasRenderingContext2D, chars: number, cursor: boolean) {
  frame(g, 'nicolo.tsx');
  const cw = g.measureText('M').width;
  let left = chars;
  let cx = LEFT, cy = TOP;
  CODE.forEach((line, n) => {
    const y = TOP + n * LH;
    g.fillStyle = SOFT;
    g.textAlign = 'right';
    g.fillText(String(n + 1), LEFT - 26, y);
    g.textAlign = 'left';
    if (left < 0) return;
    const shown = line.slice(0, left);
    let x = LEFT;
    const tokens = shown.match(/\/\/.*|'[^']*'?|\w+|\s+|./g) ?? [];
    tokens.forEach((tk, i) => {
      const next = tokens[i + 1];
      g.fillStyle = tk.startsWith('//') ? SOFT : tk.startsWith("'") ? TEAL : KEYWORDS.has(tk) ? RED : next === '(' ? BLUE : INK;
      g.fillText(tk, x, y);
      x += tk.length * cw;
    });
    if (left >= 0) { cx = x; cy = y; }
    left -= line.length + 1;
  });
  if (cursor) { g.fillStyle = RED; g.fillRect(cx + 2, cy - 22, 3, 28); }
}

type Pose = { x: number; y: number; z: number; ry: number; sc: number };
// in apertura un po' girato; poi va dove sta la prima carta del carosello di "Come lavoro" e ci si dissolve dentro
const START: Record<'wide' | 'tall', Pose> = {
  wide: { x: 3.2, y: 0.2, z: -1.2, ry: -0.2, sc: 0.95 },
  tall: { x: 0, y: 2.5, z: -1, ry: 0, sc: 1.05 },
};
const ease = (t: number) => { const c = MathUtils.clamp(t, 0, 1); return c * c * (3 - 2 * c); };

export function Editor({ stage, portrait, reduced }: { stage: { current: number }; portrait: boolean; reduced: boolean }) {
  const { g, tex, mat } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    return { g: c.getContext('2d')!, tex: t, mat: new MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }) };
  }, []);
  const mesh = useRef<Mesh>(null);
  const last = useRef('');
  const total = CODE.join('\n').length;

  useFrame((state) => {
    const s = stage.current;
    const m = mesh.current;
    if (!m) return;
    m.visible = s < 1.06;
    if (!m.visible) return;
    const a = START[portrait ? 'tall' : 'wide'];
    const b: Pose = { ...ringPose(portrait, state.size), ry: 0 };
    const k1 = ease((s - 0.5) / 0.45), k2 = ease((s - 0.9) / 0.14);
    const pick = (key: keyof Pose) => MathUtils.lerp(a[key], b[key], k1);
    m.position.set(pick('x'), pick('y'), pick('z'));
    m.rotation.set(0, pick('ry'), 0);
    m.scale.setScalar(pick('sc'));
    mat.opacity = 1 - k2;

    const time = state.clock.elapsedTime;
    const boot = ui.get().bootAt;
    const chars = reduced ? total : boot ? Math.min(total, Math.floor(Math.max(0, performance.now() - boot - 500) * 0.042)) : 0;
    const cursor = chars < total || Math.floor(time * 2) % 2 === 0;
    const key = `c${chars}${cursor}`;
    if (key !== last.current) drawCode(g, chars, cursor);
    if (key !== last.current) { last.current = key; tex.needsUpdate = true; }
  });

  return (
    <mesh ref={mesh} material={mat}>
      <planeGeometry args={[4.6, 3.05]} />
    </mesh>
  );
}
