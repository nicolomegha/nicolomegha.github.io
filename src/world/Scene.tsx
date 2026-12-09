import { Html, useCursor, useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { SRGBColorSpace, type Group, type Mesh } from 'three';
import { asset } from '../asset';
import { degrees, jobs, person, skills } from '../data/profile';
import { labelTexture } from './labelTexture';
import { places, type PlaceId, type Vec3 } from './places';

// Colori del sito: bianco, nero e vermiglio.
const WHITE = '#f7f4f1';
const INK = '#161616';
const RED = '#ff4a1c';
const FLOOR = '#e6e0da';

type Pick = { open: PlaceId | null; onPick: (id: PlaceId) => void; reduced: boolean };

// Un oggetto cliccabile: si solleva un poco al passaggio del mouse e mostra l'etichetta quando nessun luogo è aperto.
function Spot({ id, open, onPick, children }: Pick & { id: PlaceId; children: ReactNode }) {
  const [hover, setHover] = useState(false);
  const g = useRef<Group>(null);
  useCursor(hover);
  const place = places.find((p) => p.id === id)!;
  useFrame((_, dt) => {
    if (!g.current) return;
    const goal = hover && !open ? 0.02 : 0;
    g.current.position.y += (goal - g.current.position.y) * Math.min(1, dt * 10);
  });
  return (
    <>
      <group
        ref={g}
        onClick={(e) => { e.stopPropagation(); onPick(id); }}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true); }}
        onPointerOut={() => setHover(false)}
      >
        {children}
      </group>
      {!open && (
        <Html position={place.label3d} center zIndexRange={[20, 0]}>
          <button type="button" className={hover ? 'pin on' : 'pin'} onClick={() => onPick(id)}>{place.label}</button>
        </Html>
      )}
    </>
  );
}

function Box({ p, s, c, r, cast = true }: { p: Vec3; s: Vec3; c: string; r?: Vec3; cast?: boolean }) {
  return (
    <mesh position={p} rotation={r} castShadow={cast} receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} roughness={0.55} />
    </mesh>
  );
}

function Room() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 14]} /><meshStandardMaterial color={FLOOR} roughness={0.9} /></mesh>
      <mesh position={[0, 2, -1.8]} receiveShadow><planeGeometry args={[14, 4]} /><meshStandardMaterial color={WHITE} roughness={0.95} /></mesh>
      <mesh position={[-2.4, 2, 1.2]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[6, 4]} /><meshStandardMaterial color={RED} roughness={0.9} /></mesh>
      <Box p={[0, 0.04, -1.79]} s={[14, 0.08, 0.02]} c={INK} cast={false} />
    </group>
  );
}

function Desk() {
  const legs: Vec3[] = [[-1.12, 0.37, -0.88], [1.32, 0.37, -0.88], [-1.12, 0.37, -1.68], [1.32, 0.37, -1.68]];
  return (
    <group>
      <Box p={[0.1, 0.75, -1.28]} s={[2.6, 0.05, 0.95]} c={INK} />
      {legs.map((l, i) => <Box key={i} p={l} s={[0.05, 0.74, 0.05]} c={INK} />)}
      <Box p={[1.05, 0.48, -1.3]} s={[0.42, 0.5, 0.7]} c={WHITE} />
      <Box p={[1.05, 0.58, -0.94]} s={[0.12, 0.015, 0.01]} c={INK} />
      <Box p={[1.05, 0.4, -0.94]} s={[0.12, 0.015, 0.01]} c={INK} />
    </group>
  );
}

function Monitor(props: Pick) {
  const tex = useTexture(asset('img/desktop-home.webp'));
  tex.colorSpace = SRGBColorSpace;
  return (
    <Spot id="progetto" {...props}>
      <Box p={[-0.25, 0.785, -1.47]} s={[0.3, 0.02, 0.2]} c={INK} />
      <Box p={[-0.25, 0.95, -1.5]} s={[0.05, 0.32, 0.04]} c={INK} />
      <Box p={[-0.25, 1.16, -1.48]} s={[1.0, 0.6, 0.03]} c={INK} />
      <mesh position={[-0.25, 1.16, -1.4635]}>
        <planeGeometry args={[0.95, 0.555]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <Box p={[-0.25, 0.785, -1.03]} s={[0.46, 0.016, 0.15]} c={WHITE} />
      <Box p={[0.12, 0.785, -1.0]} s={[0.06, 0.02, 0.1]} c={WHITE} />
    </Spot>
  );
}

function Phone(props: Pick) {
  const tex = useTexture(asset('img/phone-home.webp'));
  tex.colorSpace = SRGBColorSpace;
  return (
    <Spot id="schermate" {...props}>
      <group position={[0.52, 0.86, -1.02]} rotation={[-0.38, -0.25, 0]}>
        <Box p={[0, 0, 0]} s={[0.085, 0.175, 0.009]} c={INK} />
        <mesh position={[0, 0, 0.0047]}>
          <planeGeometry args={[0.077, 0.166]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>
      <Box p={[0.53, 0.79, -1.05]} s={[0.1, 0.03, 0.08]} c={RED} r={[0, -0.25, 0]} />
    </Spot>
  );
}

function RobotArm(props: Pick) {
  const yaw = useRef<Group>(null);
  const laser = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    const t = props.reduced ? 0 : clock.getElapsedTime();
    // Il braccio è orientato verso lo pneumatico e lo scansiona oscillando un poco.
    if (yaw.current) yaw.current.rotation.y = -2.54 + Math.sin(t * 0.7) * 0.22;
    if (laser.current) laser.current.scale.x = 0.7 + Math.sin(t * 3) * 0.3;
  });
  return (
    <Spot id="ricerca" {...props}>
      <group position={[0.98, 0.775, -1.42]}>
        <mesh castShadow position={[0, 0.03, 0]}><cylinderGeometry args={[0.1, 0.11, 0.06, 32]} /><meshStandardMaterial color={INK} roughness={0.4} /></mesh>
        <group ref={yaw} position={[0, 0.06, 0]}>
          <mesh castShadow position={[0, 0.03, 0]}><cylinderGeometry args={[0.06, 0.07, 0.06, 32]} /><meshStandardMaterial color={RED} roughness={0.4} /></mesh>
          <group position={[0, 0.07, 0]} rotation={[0, 0, -0.35]}>
            <mesh castShadow><sphereGeometry args={[0.045, 24, 16]} /><meshStandardMaterial color={INK} /></mesh>
            <Box p={[0, 0.17, 0]} s={[0.055, 0.32, 0.055]} c={RED} />
            <group position={[0, 0.33, 0]} rotation={[0, 0, -1.55]}>
              <mesh castShadow><sphereGeometry args={[0.04, 24, 16]} /><meshStandardMaterial color={INK} /></mesh>
              <Box p={[0, 0.13, 0]} s={[0.045, 0.26, 0.045]} c={INK} />
              <group position={[0, 0.27, 0]} rotation={[0, 0, -0.9]}>
                <Box p={[0, 0.03, 0]} s={[0.07, 0.06, 0.07]} c={RED} />
                <mesh position={[0, 0.065, 0]}><cylinderGeometry args={[0.018, 0.018, 0.012, 16]} /><meshStandardMaterial color={WHITE} emissive={WHITE} emissiveIntensity={0.6} /></mesh>
                <mesh ref={laser} position={[0, 0.2, 0]}>
                  <coneGeometry args={[0.07, 0.27, 4, 1, true]} />
                  <meshBasicMaterial color={RED} transparent opacity={0.28} depthWrite={false} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>
      <mesh position={[0.66, 0.81, -1.2]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.07, 0.03, 16, 40]} /><meshStandardMaterial color={INK} roughness={0.8} /></mesh>
    </Spot>
  );
}

function Shelf(props: Pick) {
  const spines = useMemo(() => jobs.map((j, i) => {
    const bg = [RED, INK, WHITE][i % 3];
    const fg = bg === WHITE ? INK : WHITE;
    return { bg, tex: labelTexture([j.period.split(' – ')[0].split('/').pop() ?? '', j.place.split(/[,·]/)[0].trim()], { w: 96, h: 384, bg, fg, size: 34, rotate: true }) };
  }), []);
  return (
    <Spot id="esperienza" {...props}>
      <Box p={[1.55, 1.52, -1.66]} s={[1.05, 0.03, 0.26]} c={INK} />
      <Box p={[1.1, 1.47, -1.76]} s={[0.03, 0.12, 0.06]} c={INK} />
      <Box p={[2.0, 1.47, -1.76]} s={[0.03, 0.12, 0.06]} c={INK} />
      {spines.map((s, i) => {
        const x = 1.16 + i * 0.085;
        return (
          <group key={i} position={[x, 1.69, -1.66]} rotation={[0, 0, i === spines.length - 1 ? -0.12 : 0]}>
            <Box p={[0, 0, 0]} s={[0.075, 0.31, 0.24]} c={s.bg} />
            <mesh position={[0, 0, 0.1205]}><planeGeometry args={[0.075, 0.3]} /><meshBasicMaterial map={s.tex} toneMapped={false} /></mesh>
          </group>
        );
      })}
      <mesh position={[1.82, 1.6, -1.62]} castShadow><cylinderGeometry args={[0.05, 0.04, 0.13, 24]} /><meshStandardMaterial color={WHITE} /></mesh>
      <mesh position={[1.82, 1.72, -1.62]} castShadow><sphereGeometry args={[0.08, 16, 12]} /><meshStandardMaterial color="#2f6b3a" roughness={0.9} /></mesh>
    </Spot>
  );
}

function Pinboard(props: Pick) {
  const notes = useMemo(() => skills.map((g, i) => {
    const bg = [RED, WHITE, INK, WHITE][i % 4];
    const fg = bg === WHITE ? INK : WHITE;
    return { tex: labelTexture(g.title.split(' e ').length > 1 && g.title.length > 12 ? [g.title.split(' e ')[0], 'e ' + g.title.split(' e ')[1]] : [g.title], { w: 256, h: 180, bg, fg, size: 40 }), r: ((i * 37) % 9 - 4) * 0.02 };
  }), []);
  return (
    <Spot id="competenze" {...props}>
      <Box p={[-1.35, 1.58, -1.785]} s={[1.18, 0.78, 0.02]} c={INK} />
      <mesh position={[-1.35, 1.58, -1.773]} receiveShadow><planeGeometry args={[1.12, 0.72]} /><meshStandardMaterial color="#efe9e3" roughness={1} /></mesh>
      {notes.map((n, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        return (
          <mesh key={i} position={[-1.76 + col * 0.275, 1.74 - row * 0.3, -1.768]} rotation={[0, 0, n.r]}>
            <planeGeometry args={[0.24, 0.17]} />
            <meshBasicMaterial map={n.tex} toneMapped={false} />
          </mesh>
        );
      })}
    </Spot>
  );
}

function Diplomas(props: Pick) {
  const frames = useMemo(() => degrees.map((d, i) => ({
    x: -0.08 + i * 0.42,
    tex: labelTexture([d.grade, i === 0 ? 'ITS Apulia Digital Maker' : 'Diploma tecnico'], { w: 320, h: 240, bg: WHITE, fg: INK, size: 64 }),
  })), []);
  return (
    <Spot id="formazione" {...props}>
      {frames.map((f) => (
        <group key={f.x} position={[f.x, 1.98, -1.78]}>
          <Box p={[0, 0, 0]} s={[0.38, 0.29, 0.025]} c={INK} />
          <mesh position={[0, 0, 0.0135]}><planeGeometry args={[0.33, 0.245]} /><meshBasicMaterial map={f.tex} toneMapped={false} /></mesh>
          <mesh position={[0.12, -0.08, 0.016]}><circleGeometry args={[0.028, 24]} /><meshBasicMaterial color={RED} /></mesh>
        </group>
      ))}
    </Spot>
  );
}

function Card(props: Pick) {
  const tex = useMemo(() => labelTexture([person.name, person.role, person.email], { w: 512, h: 300, bg: WHITE, fg: INK, size: 64, align: 'left' }), []);
  return (
    <Spot id="contatti" {...props}>
      <Box p={[-0.82, 0.79, -0.9]} s={[0.2, 0.03, 0.08]} c={INK} />
      <group position={[-0.82, 0.86, -0.9]} rotation={[-0.25, 0.15, 0]}>
        <Box p={[0, 0, 0]} s={[0.19, 0.11, 0.003]} c={WHITE} />
        <mesh position={[0, 0, 0.0018]}><planeGeometry args={[0.19, 0.11]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
        <Box p={[0, -0.05, 0.002]} s={[0.19, 0.01, 0.001]} c={RED} cast={false} />
      </group>
    </Spot>
  );
}

function Decor() {
  return (
    <group>
      <mesh position={[-0.98, 0.79, -1.5]} castShadow><cylinderGeometry args={[0.08, 0.09, 0.03, 32]} /><meshStandardMaterial color={RED} /></mesh>
      <Box p={[-0.98, 1.0, -1.52]} s={[0.025, 0.42, 0.025]} c={RED} r={[0.12, 0, 0]} />
      <Box p={[-0.92, 1.2, -1.42]} s={[0.025, 0.25, 0.025]} c={RED} r={[0.9, 0, 0.3]} />
      <mesh position={[-0.86, 1.25, -1.3]} rotation={[0.9, 0, 0.3]} castShadow><coneGeometry args={[0.08, 0.12, 32, 1, true]} /><meshStandardMaterial color={RED} side={2} /></mesh>
      <pointLight position={[-0.84, 1.18, -1.24]} intensity={0.6} distance={1.2} color="#ffd2c2" />
      <mesh position={[0.28, 0.83, -0.92]} castShadow><cylinderGeometry args={[0.04, 0.036, 0.1, 24]} /><meshStandardMaterial color={RED} roughness={0.35} /></mesh>
      <mesh position={[0.322, 0.835, -0.92]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.022, 0.006, 8, 20, Math.PI]} /><meshStandardMaterial color={RED} /></mesh>
      <group position={[-0.1, 0, -0.42]} rotation={[0, 0.25, 0]}>
        <Box p={[0, 0.48, 0]} s={[0.5, 0.06, 0.48]} c={RED} />
        <Box p={[0, 0.82, 0.22]} s={[0.48, 0.58, 0.05]} c={RED} r={[-0.1, 0, 0]} />
        <mesh position={[0, 0.25, 0]} castShadow><cylinderGeometry args={[0.025, 0.025, 0.42, 12]} /><meshStandardMaterial color={INK} /></mesh>
        <mesh position={[0, 0.04, 0]} castShadow><cylinderGeometry args={[0.26, 0.26, 0.03, 5]} /><meshStandardMaterial color={INK} /></mesh>
      </group>
    </group>
  );
}

export function Scene(props: Pick) {
  return (
    <>
      <color attach="background" args={[WHITE]} />
      <fog attach="fog" args={[WHITE, 7, 14]} />
      <hemisphereLight args={['#ffffff', '#d8cfc8', 1.1]} />
      <directionalLight position={[3, 5, 3]} intensity={1.7} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004}
        shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} />
      <Room />
      <Desk />
      <Monitor {...props} />
      <Phone {...props} />
      <RobotArm {...props} />
      <Shelf {...props} />
      <Pinboard {...props} />
      <Diplomas {...props} />
      <Card {...props} />
      <Decor />
    </>
  );
}
