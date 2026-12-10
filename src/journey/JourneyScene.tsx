import { Environment, Lightformer } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { CanvasTexture, Euler, Group, MathUtils, Mesh, PerspectiveCamera, Quaternion, Sprite, SpriteMaterial, Vector3 } from 'three';
import { frameAt } from './keyframes';
import { Planet } from './Planet';
import { Rocket } from './Rocket';
import { scrollStore } from './scroll';
import { skyMaterial, Stars } from './Space';

const UP = new Vector3(0, 1, 0);

function puff() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(235,232,228,.85)');
  r.addColorStop(0.5, 'rgba(200,196,192,.35)');
  r.addColorStop(1, 'rgba(180,176,172,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

function Pad({ smoke }: { smoke: React.MutableRefObject<number> }) {
  const tex = useMemo(puff, []);
  const puffs = useMemo(() => Array.from({ length: 26 }, (_v, i) => {
    const a = (i / 26) * Math.PI * 2 + (i % 3) * 0.4;
    return { a, d: 0.6 + (i % 5) * 0.32, y: (i % 4) * 0.12, s: 0.9 + (i % 7) * 0.18 };
  }), []);
  const mats = useMemo(() => puffs.map(() => new SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 })), [puffs, tex]);
  const refs = useRef<(Sprite | null)[]>([]);
  useFrame(() => {
    const k = smoke.current;
    puffs.forEach((p, i) => {
      const sp = refs.current[i];
      if (!sp) return;
      const spread = 0.4 + k * 2.6;
      sp.position.set(Math.cos(p.a) * p.d * spread, -2.45 + p.y + k * 0.5, Math.sin(p.a) * p.d * spread * 0.6);
      sp.scale.setScalar(p.s * (0.6 + k * 2.4));
      mats[i].opacity = Math.min(0.75, k * 1.3) * (1 - Math.max(0, k - 0.8) * 2.5);
    });
  });
  return (
    <group>
      <mesh position={[0, -2.62, 0]} receiveShadow>
        <cylinderGeometry args={[2.4, 2.6, 0.24, 64]} />
        <meshStandardMaterial color="#202228" roughness={0.75} metalness={0.4} />
      </mesh>
      <mesh position={[0, -2.495, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.55, 1.6, 64]} />
        <meshBasicMaterial color="#ff4a1c" toneMapped={false} />
      </mesh>
      <group position={[-1.25, 0, 0]}>
        <mesh position={[0, -0.2, 0]}>
          <boxGeometry args={[0.22, 4.6, 0.22]} />
          <meshStandardMaterial color="#2c2f36" roughness={0.6} metalness={0.7} wireframe />
        </mesh>
        {[-1.2, 0.2, 1.4].map((y) => (
          <mesh key={y} position={[0.42, y, 0]}>
            <boxGeometry args={[0.66, 0.05, 0.06]} />
            <meshStandardMaterial color="#3a3d45" roughness={0.5} metalness={0.7} />
          </mesh>
        ))}
        <mesh position={[0, 2.18, 0]}>
          <sphereGeometry args={[0.05, 12, 8]} />
          <meshBasicMaterial color="#ff4a1c" toneMapped={false} />
        </mesh>
      </group>
      {puffs.map((_p, i) => (
        <sprite key={i} ref={(el) => { refs.current[i] = el; }} material={mats[i]} />
      ))}
    </group>
  );
}

export function JourneyScene({ reduced, onReady }: { reduced: boolean; onReady: () => void }) {
  const { camera, size } = useThree();
  const rocket = useRef<Group>(null);
  const planet = useRef<Group>(null);
  const pad = useRef<Group>(null);
  const stars = useRef<Group>(null);
  const skyMesh = useRef<Mesh>(null);
  const sky = useMemo(skyMaterial, []);
  const flame = useRef(0);
  const smoke = useRef(0);
  const s = useRef(scrollStore.get().s);
  const look = useRef(new Vector3());
  const tmp = useMemo(() => ({ q: new Quaternion(), q2: new Quaternion(), e: new Euler(), v: new Vector3(), v2: new Vector3(), tan: new Vector3() }), []);
  const portrait = size.width / size.height < 0.9;

  useEffect(() => {
    const cam = camera as PerspectiveCamera;
    cam.fov = portrait ? 62 : 40;
    cam.updateProjectionMatrix();
  }, [camera, portrait]);

  // Il primo fotogramma disegnato chiude la schermata di caricamento.
  const told = useRef(false);

  useFrame((state, dt) => {
    const target = scrollStore.get().s;
    s.current = reduced ? target : MathUtils.damp(s.current, target, 5, Math.min(dt, 0.05));
    const f = frameAt(s.current);
    const t = state.clock.elapsedTime;
    const side = portrait ? 0.32 : 1;

    // camera
    const shake = !reduced && s.current > 1.8 && s.current < 2.5 ? f.flame * 0.03 : 0;
    const px = reduced ? 0 : state.pointer.x * 0.25;
    const py = reduced ? 0 : state.pointer.y * 0.15;
    // sul telefono, in apertura, il razzo sale nella metà alta e lascia spazio al nome
    const lift = portrait ? -1.7 * (1 - MathUtils.clamp(s.current, 0, 1)) : 0;
    camera.position.set(
      f.cam[0] * side + px + (Math.random() - 0.5) * shake,
      f.cam[1] + lift + py + (Math.random() - 0.5) * shake,
      f.cam[2] + (portrait ? 3.2 : 0),
    );
    look.current.set(f.look[0] * side, f.look[1] + lift, f.look[2]);
    camera.lookAt(look.current);

    // cielo e stelle
    sky.uniforms.uNavy.value = f.navy;
    sky.uniforms.uNebula.value = f.nebula;
    sky.uniforms.uTime.value = t;
    skyMesh.current?.position.copy(camera.position);
    if (stars.current) {
      stars.current.rotation.y = t * 0.004 + s.current * 0.05;
      stars.current.rotation.x = s.current * 0.12;
    }

    // pianeta
    const pl = planet.current;
    if (pl) {
      pl.position.set(f.planet[0] * side, f.planet[1] + (portrait ? (s.current > 8 ? -1.4 * (s.current - 8) : f.planet[1] > -8 ? 0.6 : 0) : 0), f.planet[2]);
      pl.scale.setScalar(f.pscale * (portrait ? 0.8 : 1));
      pl.visible = f.planet[1] > -30;
    }

    // razzo: posizione della regia, oppure in orbita attorno al pianeta
    const r = rocket.current;
    if (r) {
      r.visible = f.show;
      const bob = Math.sin(t * 1.3) * 0.06 * (s.current > 2.8 ? 1 : 0);
      tmp.v.set(f.rocket[0] * side, f.rocket[1] + bob, f.rocket[2]);
      tmp.q.setFromEuler(tmp.e.set(f.rot[0], f.rot[1] + (s.current > 2.8 ? t * 0.25 : 0), f.rot[2], 'ZXY'));
      let scale = f.scale * (portrait && s.current > 2.8 ? 0.8 : 1);
      if (f.orbit > 0 && pl) {
        const R = pl.scale.x * 1.55;
        const a = t * 0.32;
        tmp.v2.set(Math.cos(a) * R, Math.sin(a) * R * 0.22, Math.sin(a) * R).add(pl.position);
        tmp.tan.set(-Math.sin(a), Math.cos(a) * 0.22, Math.cos(a)).normalize();
        tmp.q2.setFromUnitVectors(UP, tmp.tan);
        tmp.v.lerp(tmp.v2, f.orbit);
        tmp.q.slerp(tmp.q2, f.orbit);
        scale = MathUtils.lerp(scale, 0.3, f.orbit);
      }
      r.position.copy(tmp.v);
      r.quaternion.copy(tmp.q);
      r.scale.setScalar(scale);
    }
    flame.current = f.flame * (f.orbit > 0.5 ? 0.6 : 1);
    smoke.current = MathUtils.clamp((s.current - 1.75) / 0.75, 0, 1) * (s.current < 2.75 ? 1 : 0);
    if (pad.current) pad.current.visible = f.pad > 0.01;

    if (!told.current) { told.current = true; onReady(); }
  });

  return (
    <>
      <mesh ref={skyMesh} material={sky} renderOrder={-1}>
        <sphereGeometry args={[300, 48, 32]} />
      </mesh>
      <group ref={stars}><Stars count={portrait ? 2200 : 3800} /></group>
      <ambientLight intensity={0.12} />
      <directionalLight position={[-8, 5, 3]} intensity={2.6} color="#fff4ea" />
      <directionalLight position={[7, 2, -6]} intensity={1.6} color="#7aa2ff" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.5} position={[-5, 3, 4]} scale={[4, 6, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#7aa2ff" position={[5, 1, -4]} scale={[4, 6, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#ff6a40" position={[0, -4, 3]} rotation={[Math.PI / 2, 0, 0]} scale={[6, 3, 1]} />
      </Environment>
      <group ref={pad}><Pad smoke={smoke} /></group>
      <Planet ref={planet} />
      <Rocket ref={rocket} flame={flame} />
    </>
  );
}
