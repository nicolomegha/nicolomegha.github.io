import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { AdditiveBlending, CanvasTexture, Group, MathUtils, Mesh, MeshBasicMaterial, Sprite, SpriteMaterial, SRGBColorSpace, TextureLoader, Vector3 } from 'three';
import { anchorEls } from './anchors';
import { packetAt, stepT } from './flow';
import { drawMsg, drawScreen, MSG_H, MSG_W, SCREEN_H, SCREEN_W, stepMsg } from './flowScreens';
import { ui } from './ui';
import { asset } from '../asset';
import { featured } from '../data/profile';
import { shapeWeight } from './keyframes';
import { FLOW_BUS_Y, FLOW_WIN, FLOW_X, gitCommitPos, phoneSize, place } from './shapes';
import { expand, graph, stackGroups, type Tech } from './stackGraph';

// I dettagli che le particelle da sole non sanno dire: i loghi dello stack, il pacchetto della richiesta,
// il commit selezionato, le schermate dentro al telefono, e l'aggancio degli elementi HTML alla scena.

const MONO = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';

function texture(c: HTMLCanvasElement) {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** I colori troppo scuri per il fondo nero (Next.js, GitHub…) diventano bianco caldo. */
function readable(hex: string) {
  const n = parseInt(hex, 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 70 ? '#f2efec' : `#${hex}`;
}

/** Il badge di una tecnologia: cerchio scuro con il logo nel colore del marchio, o la sigla se il logo non c'è. */
function techBadge(tech: Tech) {
  const S = 160;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  const color = tech.icon ? readable(tech.icon.hex) : '#f2efec';
  g.fillStyle = 'rgba(9,11,18,0.92)';
  g.strokeStyle = tech.icon ? `${color}88` : 'rgba(255,255,255,0.35)';
  g.lineWidth = 5;
  g.beginPath();
  g.arc(S / 2, S / 2, S / 2 - 4, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  if (tech.icon) {
    const k = 76 / 24;
    g.save();
    g.translate(S / 2 - 38, S / 2 - 38);
    g.scale(k, k);
    g.fillStyle = color;
    g.fill(new Path2D(tech.icon.path));
    g.restore();
  } else {
    g.fillStyle = color;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const words = tech.name.split(' ');
    const size = Math.min(44, Math.floor(118 / (Math.max(...words.map((w) => w.length)) * 0.6)));
    g.font = `700 ${size}px ${MONO}`;
    words.forEach((w, i) => g.fillText(w, S / 2, S / 2 + (i - (words.length - 1) / 2) * size * 1.05 + 2));
  }
  return texture(c);
}

/** I loghi dello stack: nascosti nel cerchio dell'area finché è chiusa, escono a ventaglio quando la si apre. */
export function StackGraph({ stage, portrait }: { stage: { current: number }; portrait: boolean }) {
  const leaves = useMemo(() => graph.leaves.map((lf) => ({
    lf,
    mat: new SpriteMaterial({ map: techBadge(stackGroups[lf.group].items[lf.item]), transparent: true, depthWrite: false, toneMapped: false, opacity: 0 }),
  })), []);
  const group = useRef<Group>(null);
  const sprites = useRef<(Sprite | null)[]>([]);
  useFrame((state, dt) => {
    // ogni area si apre e si chiude con un'inerzia morbida verso quella scelta
    const open = ui.get().open;
    for (let g = 0; g < expand.length; g++) expand[g] = MathUtils.damp(expand[g], g === open ? 1 : 0, 6, Math.min(dt, 0.05));
    const w = shapeWeight('graph', stage.current);
    const gr = group.current;
    if (!gr) return;
    gr.visible = !portrait && w > 0.02;
    if (!gr.visible) return;
    const p = place('graph', portrait, state.size);
    gr.position.set(p.x, p.y, p.z);
    gr.scale.setScalar(p.scale);
    leaves.forEach(({ lf, mat }, i) => {
      const e = expand[lf.group];
      const sp = sprites.current[i];
      if (!sp) return;
      sp.position.set(lf.ring[0] + (lf.pos[0] - lf.ring[0]) * e, lf.ring[1] + (lf.pos[1] - lf.ring[1]) * e, lf.ring[2] + (lf.pos[2] - lf.ring[2]) * e);
      sp.scale.setScalar(0.58 * (0.3 + 0.7 * e));
      mat.opacity = Math.max(0, (w - 0.5) / 0.5) * Math.min(1, Math.max(0, (e - 0.15 - (lf.item / 12) * 0.25) / 0.4));
    });
  });
  return (
    <group ref={group}>
      {leaves.map((l, i) => <sprite key={i} ref={(el) => { sprites.current[i] = el; }} material={l.mat} renderOrder={10} />)}
    </group>
  );
}

function glowTexture(color: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, '#ffffff');
  r.addColorStop(0.18, color);
  r.addColorStop(0.5, `${color}55`);
  r.addColorStop(1, `${color}00`);
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return texture(c);
}

/** La richiesta dal browser al database: dentro alle tre finestre di particelle le schermate vere di ogni passo
 * (pagina, log del backend, tabella), e sul cavo sotto il messaggio HTTP o SQL che viaggia tra i nodi. */
export function FlowScreens({ stage, portrait }: { stage: { current: number }; portrait: boolean }) {
  const { screens, msg } = useMemo(() => {
    const make = (w: number, h: number) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const t = texture(c);
      const mat = new MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false });
      return { c, g: c.getContext('2d')!, t, mat };
    };
    return { screens: [0, 1, 2].map(() => make(SCREEN_W, SCREEN_H)), msg: make(MSG_W, MSG_H) };
  }, []);
  const group = useRef<Group>(null);
  const msgMesh = useRef<Mesh>(null);
  const last = useRef('');
  useFrame(() => {
    const gr = group.current, mm = msgMesh.current;
    if (!gr || !mm) return;
    const w = shapeWeight('stack', stage.current);
    gr.visible = w > 0.05;
    if (!gr.visible) return;
    const p = place('stack', portrait);
    gr.position.set(p.x, p.y, p.z);
    gr.scale.setScalar(p.scale);
    const { action, step, at } = ui.get().flow;
    const now = performance.now();
    const t = step >= 0 ? stepT(step, at, now) : 0;
    const v = { action, step, t, now };
    const fade = MathUtils.smoothstep(w, 0.35, 0.9);
    screens.forEach((s, i) => {
      drawScreen(s.g, i, v);
      s.t.needsUpdate = true;
      s.mat.opacity = fade;
    });
    const m = stepMsg(action, step);
    mm.visible = !!m;
    if (m) {
      const key = `${action}:${step}`;
      if (key !== last.current) {
        drawMsg(msg.g, action, step);
        msg.t.needsUpdate = true;
        last.current = key;
      }
      const x = packetAt(step, t);
      const i = Math.floor(x), f = x - i;
      mm.position.set(FLOW_X[i] + (FLOW_X[Math.min(2, i + 1)] - FLOW_X[i]) * f, FLOW_BUS_Y, 0.08);
      msg.mat.opacity = fade * Math.min(1, t * 6, (1 - t) * 6 + 0.15);
    }
  });
  const sh = FLOW_WIN.w * 0.98 * (SCREEN_H / SCREEN_W);
  return (
    <group ref={group}>
      {screens.map((s, i) => (
        <mesh key={i} position={[FLOW_X[i], 0, -0.03]} material={s.mat} renderOrder={8}>
          <planeGeometry args={[FLOW_WIN.w * 0.98, sh]} />
        </mesh>
      ))}
      <mesh ref={msgMesh} material={msg.mat} renderOrder={12}>
        <planeGeometry args={[1.9, 1.9 * (MSG_H / MSG_W)]} />
      </mesh>
    </group>
  );
}

/** Il commit dell'esperienza selezionata nella linea del tempo si accende sul ramo di git. */
export function CommitGlow({ stage, portrait }: { stage: { current: number }; portrait: boolean }) {
  const mat = useMemo(() => new SpriteMaterial({ map: glowTexture('#ff4a1c'), transparent: true, depthWrite: false, toneMapped: false, blending: AdditiveBlending }), []);
  const sp = useRef<Sprite>(null);
  const y = useRef(0);
  useFrame((_s, dt) => {
    const s = sp.current;
    if (!s) return;
    const w = shapeWeight('git', stage.current);
    s.visible = w > 0.3;
    if (!s.visible) return;
    const p = place('git', portrait);
    const c = gitCommitPos(ui.get().job);
    y.current = MathUtils.damp(y.current, c[1], 8, Math.min(dt, 0.05));
    s.position.set(p.x + c[0] * p.scale, p.y + y.current * p.scale, p.z + 0.1);
    s.scale.setScalar((1.1 + Math.sin(performance.now() / 300) * 0.1) * p.scale);
    mat.opacity = w * (portrait ? 0.5 : 1);
  });
  return <sprite ref={sp} material={mat} renderOrder={12} />;
}

/** Calcola dove stanno sullo schermo i punti a cui sono agganciati gli elementi HTML, e li sposta lì. */
export function Anchors({ stage, portrait }: { stage: { current: number }; portrait: boolean }) {
  const v = useMemo(() => new Vector3(), []);
  useFrame((state) => {
    const { width, height } = state.size;
    const gw = shapeWeight('graph', stage.current), sw = shapeWeight('stack', stage.current);
    const gp = place('graph', portrait, state.size), sp = place('stack', portrait);
    anchorEls.forEach((el, id) => {
      const [kind, n] = id.split('-');
      const i = Number(n);
      let w = 0;
      if (kind === 'hub') {
        const h = graph.hubs[i];
        v.set(gp.x + h[0] * gp.scale, gp.y + h[1] * gp.scale, gp.z + h[2] * gp.scale);
        w = portrait ? 0 : gw;
      } else if (kind === 'flow') {
        v.set(sp.x + FLOW_X[i] * sp.scale, sp.y + 1.05 * sp.scale, sp.z);
        w = portrait ? 0 : sw;
      }
      v.project(state.camera);
      const on = w > 0.6;
      el.style.transform = `translate3d(${((v.x + 1) / 2) * width}px, ${((1 - v.y) / 2) * height}px, 0)`;
      el.style.opacity = String(Math.max(0, (w - 0.6) / 0.4));
      el.style.visibility = on ? 'visible' : 'hidden';
    });
  });
  return null;
}

export function PhoneScreen({ stage, portrait }: { stage: { current: number }; portrait: boolean }) {
  const textures = useMemo(() => {
    const loader = new TextureLoader();
    return featured.shots.map((sh) => {
      const t = loader.load(asset(sh.file));
      t.colorSpace = SRGBColorSpace;
      return t;
    });
  }, []);
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);
  const mat = useMemo(() => new MeshBasicMaterial({ map: textures[0], transparent: true, toneMapped: false, depthWrite: false, opacity: 0 }), [textures]);
  const mesh = useRef<Mesh>(null);
  useFrame((state) => {
    const w = shapeWeight('phone', stage.current);
    const m = mesh.current;
    if (!m) return;
    m.visible = w > 0.02;
    if (!m.visible) return;
    const p = place('phone', portrait);
    m.position.set(p.x, p.y, p.z);
    m.scale.setScalar(p.scale);
    const tex = textures[Math.floor(state.clock.elapsedTime / 2.6) % textures.length];
    if (mat.map !== tex) { mat.map = tex; mat.needsUpdate = true; }
    mat.opacity = Math.max(0, (w - 0.5) / 0.5) * (portrait ? 0.35 : 0.95);
  });
  return (
    <mesh ref={mesh} material={mat}>
      <planeGeometry args={[phoneSize.w - 0.2, phoneSize.h - 0.24]} />
    </mesh>
  );
}
