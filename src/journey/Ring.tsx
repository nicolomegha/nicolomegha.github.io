import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { CanvasTexture, Group, MathUtils, Mesh, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { local, scrollStore } from './scroll';
import { CARD_PLANE, itemAt, ringPose, showWeight } from './showcase';
import { CARD_H, CARD_W } from './workScreens';

// Il carosello 3D delle sezioni "Come lavoro" e "Deploy": le carte stanno su un cilindro, quella attiva davanti.
// Gira con lo scroll e con i comandi della pagina; il mouse lo inclina appena.

// il puntatore sopra la pagina: la tela 3D sta sotto all'HTML e non riceve gli eventi
const mouse = { x: 0, y: 0 };
if (typeof window !== 'undefined') {
  window.addEventListener('pointermove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
  }, { passive: true });
}

type Props = {
  stage: { current: number };
  portrait: boolean;
  reduced: boolean;
  sec: number;
  n: number;
  draw: (g: CanvasRenderingContext2D, i: number, t: number) => void;
};

export function CardRing({ stage, portrait, reduced, sec, n, draw }: Props) {
  const cards = useMemo(() => Array.from({ length: n }, (_, i) => {
    const c = document.createElement('canvas');
    c.width = CARD_W;
    c.height = CARD_H;
    const g = c.getContext('2d')!;
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    draw(g, i, 99);
    return { g, t, mat: new MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 }) };
  }), [n, draw]);
  useEffect(() => () => cards.forEach((c) => { c.t.dispose(); c.mat.dispose(); }), [cards]);
  const group = useRef<Group>(null);
  const meshes = useRef<(Mesh | null)[]>([]);
  const cur = useRef(0);
  const active = useRef({ i: -1, at: 0 });
  const tilt = useRef({ x: 0, y: 0 });
  const last = useRef(-1);

  useFrame((state, dt) => {
    const gr = group.current;
    if (!gr) return;
    const w = showWeight(stage.current, sec, n);
    gr.visible = w > 0.01;
    const settle = (i: number) => { if (i >= 0) { draw(cards[i].g, i, 99); cards[i].t.needsUpdate = true; } };
    if (!gr.visible) {
      // uscendo, la carta animata torna ferma: al ritorno l'animazione riparte da capo
      settle(active.current.i);
      active.current.i = -1;
      return;
    }
    const d = Math.min(dt, 0.05);
    const target = itemAt(local(scrollStore.get().s, sec), n);
    const now = performance.now();
    if (target !== active.current.i) {
      // la carta che lascia il posto davanti torna ferma sul suo stato finale
      settle(active.current.i);
      active.current = { i: target, at: now };
      last.current = -1;
    }
    // la carta davanti si ridisegna al massimo 30 volte al secondo, e mai se l'animazione è ridotta
    const tick = reduced ? 0 : Math.floor(now / 33);
    if (tick !== last.current) {
      last.current = tick;
      draw(cards[target].g, target, reduced ? 99 : (now - active.current.at) / 1000);
      cards[target].t.needsUpdate = true;
    }

    cur.current = reduced ? target : MathUtils.damp(cur.current, target, 5, d);
    const pose = ringPose(portrait, state.size);
    const sc = pose.sc * (0.86 + 0.14 * w);
    gr.position.set(pose.x, pose.y - (1 - w) * 0.4, pose.z);
    gr.scale.setScalar(sc);
    const mx = reduced ? 0 : mouse.x, my = reduced ? 0 : mouse.y;
    tilt.current.y = MathUtils.damp(tilt.current.y, mx * 0.16, 4, d);
    tilt.current.x = MathUtils.damp(tilt.current.x, -my * 0.08, 4, d);
    gr.rotation.set(tilt.current.x, tilt.current.y, 0);

    // entrando, il carosello arriva girando da destra
    const spin = reduced ? 0 : (1 - w) * 1.4;
    const rx = portrait ? 1.7 : 2.3, rz = 2.6;
    meshes.current.forEach((m, i) => {
      if (!m) return;
      let rel = i - cur.current + spin;
      rel = ((rel + n / 2) % n + n) % n - n / 2;
      const phi = (rel * Math.PI * 2) / n;
      const c = Math.cos(phi);
      m.position.set(Math.sin(phi) * rx, 0, (c - 1) * rz);
      m.rotation.set(0, phi * 0.85, 0);
      m.renderOrder = 20 + Math.round(c * 10);
      const front = Math.max(0, 1 - Math.abs(rel) * 1.6);
      cards[i].mat.opacity = w * (front + (1 - front) * 0.32 * Math.pow(Math.max(0, c), 1.5));
      m.visible = cards[i].mat.opacity > 0.01;
    });
  });

  return (
    <group ref={group}>
      {cards.map((c, i) => (
        <mesh key={i} ref={(el) => { meshes.current[i] = el; }} material={c.mat}>
          <planeGeometry args={[CARD_PLANE.w, CARD_PLANE.h]} />
        </mesh>
      ))}
    </group>
  );
}
