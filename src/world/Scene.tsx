import { Environment, Html, Lightformer, RoundedBox, useCursor, useTexture } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CatmullRomCurve3, Object3D, SRGBColorSpace, Vector3, type Group, type InstancedMesh, type Mesh, type SpotLight } from 'three';
import { asset } from '../asset';
import { degrees, jobs, person, skills } from '../data/profile';
import { labelTexture } from './labelTexture';
import { deskWood, floorWood, skyTexture } from './materials';
import { places, type PlaceId, type Vec3 } from './places';

// Colori del sito: bianco, nero e vermiglio, con legno, metallo e ceramica credibili.
const WHITE = '#f4f1ed';
const INK = '#1a1a1a';
const RED = '#e8401a';

type Pick = { open: PlaceId | null; onPick: (id: PlaceId) => void; reduced: boolean };

// Un oggetto cliccabile: al passaggio del mouse si illumina un poco; il clic conta solo se non si stava trascinando lo sguardo.
function Spot({ id, open, onPick, children }: Pick & { id: PlaceId; children: ReactNode }) {
  const [hover, setHover] = useState(false);
  useCursor(hover && !open);
  const place = places.find((p) => p.id === id)!;
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta < 6) onPick(id);
  };
  return (
    <>
      <group onClick={click} onPointerOver={(e) => { e.stopPropagation(); setHover(true); }} onPointerOut={() => setHover(false)}>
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

type MatProps = { c: string; rough?: number; metal?: number };
function Mat({ c, rough = 0.6, metal = 0 }: MatProps) {
  return <meshStandardMaterial color={c} roughness={rough} metalness={metal} />;
}
function Box({ p, s, r, cast = true, ...m }: { p: Vec3; s: Vec3; r?: Vec3; cast?: boolean } & MatProps) {
  return <mesh position={p} rotation={r} castShadow={cast} receiveShadow><boxGeometry args={s} /><Mat {...m} /></mesh>;
}
function RBox({ p, s, r, radius = 0.01, ...m }: { p: Vec3; s: Vec3; r?: Vec3; radius?: number } & MatProps) {
  return <RoundedBox args={s} radius={radius} smoothness={3} position={p} rotation={r} castShadow receiveShadow><Mat {...m} /></RoundedBox>;
}

// Stanza: pavimento in legno, parete bianca di fondo, parete vermiglio con finestra da cui entra il sole, soffitto.
function Room() {
  const floor = useMemo(floorWood, []);
  const sky = useMemo(skyTexture, []);
  const wx = -2.4;
  const win = { z0: -1.15, z1: 0.35, y0: 0.95, y1: 2.35 };
  const wall = (z0: number, z1: number, y0: number, y1: number) => (
    <mesh position={[wx, (y0 + y1) / 2, (z0 + z1) / 2]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
      <boxGeometry args={[z1 - z0, y1 - y0, 0.12]} />
      <meshStandardMaterial color={RED} roughness={0.92} />
    </mesh>
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[10, 10]} /><meshStandardMaterial map={floor} roughness={0.55} /></mesh>
      <mesh position={[0, 1.6, -1.86]} receiveShadow><boxGeometry args={[10, 3.2, 0.12]} /><meshStandardMaterial color={WHITE} roughness={0.95} /></mesh>
      <mesh position={[2.6, 1.6, 1]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[6, 3.2]} /><meshStandardMaterial color={WHITE} roughness={0.95} /></mesh>
      <mesh position={[0, 3.2, 1]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[10, 6]} /><meshStandardMaterial color="#fbfaf8" roughness={1} /></mesh>
      {wall(-1.8, win.z0, 0, 3.2)}
      {wall(win.z1, 4, 0, 3.2)}
      {wall(win.z0, win.z1, 0, win.y0)}
      {wall(win.z0, win.z1, win.y1, 3.2)}
      {/* infisso della finestra e vetro */}
      <group position={[wx + 0.02, 0, 0]}>
        <Box p={[0, win.y0, (win.z0 + win.z1) / 2]} s={[0.2, 0.04, win.z1 - win.z0 + 0.06]} c={WHITE} rough={0.4} />
        <Box p={[0, win.y1, (win.z0 + win.z1) / 2]} s={[0.14, 0.05, win.z1 - win.z0 + 0.06]} c={WHITE} rough={0.4} />
        <Box p={[0, (win.y0 + win.y1) / 2, win.z0]} s={[0.14, win.y1 - win.y0, 0.05]} c={WHITE} rough={0.4} />
        <Box p={[0, (win.y0 + win.y1) / 2, win.z1]} s={[0.14, win.y1 - win.y0, 0.05]} c={WHITE} rough={0.4} />
        <Box p={[0, (win.y0 + win.y1) / 2, (win.z0 + win.z1) / 2]} s={[0.1, win.y1 - win.y0, 0.035]} c={WHITE} rough={0.4} />
        <mesh position={[0, (win.y0 + win.y1) / 2, (win.z0 + win.z1) / 2]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[win.z1 - win.z0, win.y1 - win.y0]} />
          <meshPhysicalMaterial color="#ffffff" transmission={1} roughness={0.05} thickness={0.01} transparent opacity={0.15} />
        </mesh>
      </group>
      <mesh position={[wx - 2, 1.6, -0.4]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[9, 5]} /><meshBasicMaterial map={sky} toneMapped={false} /></mesh>
      <Box p={[0, 0.05, -1.79]} s={[10, 0.1, 0.02]} c={WHITE} rough={0.5} cast={false} />
    </group>
  );
}

function Desk() {
  const wood = useMemo(deskWood, []);
  const legs: Vec3[] = [[-1.12, 0.37, -0.9], [1.32, 0.37, -0.9], [-1.12, 0.37, -1.66], [1.32, 0.37, -1.66]];
  return (
    <group>
      <RoundedBox args={[2.6, 0.045, 0.95]} radius={0.012} smoothness={4} position={[0.1, 0.752, -1.28]} castShadow receiveShadow>
        <meshStandardMaterial map={wood} roughness={0.45} />
      </RoundedBox>
      {legs.map((l, i) => <Box key={i} p={l} s={[0.04, 0.73, 0.04]} c={INK} rough={0.35} metal={0.7} />)}
      <Box p={[0.1, 0.7, -1.66]} s={[2.44, 0.04, 0.02]} c={INK} rough={0.35} metal={0.7} />
      <RBox p={[1.05, 0.46, -1.3]} s={[0.42, 0.54, 0.7]} c={WHITE} rough={0.35} radius={0.015} />
      <Box p={[1.05, 0.6, -0.945]} s={[0.14, 0.012, 0.012]} c={INK} rough={0.3} metal={0.8} />
      <Box p={[1.05, 0.38, -0.945]} s={[0.14, 0.012, 0.012]} c={INK} rough={0.3} metal={0.8} />
      {/* tappetino da scrivania in feltro */}
      <RBox p={[-0.2, 0.778, -1.03]} s={[0.9, 0.004, 0.34]} c="#2a2a2a" rough={1} radius={0.002} />
    </group>
  );
}

function Keyboard() {
  const keys = useRef<InstancedMesh>(null);
  const cols = 14;
  const rows = 5;
  useLayoutEffect(() => {
    const o = new Object3D();
    let i = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      o.position.set(-0.199 + c * 0.0306, 0.0, -0.06 + r * 0.03);
      o.updateMatrix();
      keys.current!.setMatrixAt(i++, o.matrix);
    }
    keys.current!.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <group position={[-0.25, 0.79, -1.0]}>
      <RBox p={[0, -0.004, 0]} s={[0.46, 0.012, 0.16]} c="#d9d6d2" rough={0.4} metal={0.3} radius={0.005} />
      <instancedMesh ref={keys} args={[undefined, undefined, cols * rows]} castShadow position={[0, 0.006, 0]}>
        <boxGeometry args={[0.026, 0.008, 0.026]} />
        <meshStandardMaterial color={WHITE} roughness={0.5} />
      </instancedMesh>
      <RBox p={[0.33, 0.0, 0.01]} s={[0.06, 0.02, 0.1]} c={WHITE} rough={0.35} radius={0.009} />
    </group>
  );
}

function Monitor(props: Pick) {
  const tex = useTexture(asset('img/desktop-home.webp'));
  tex.colorSpace = SRGBColorSpace;
  const cable = useMemo(() => new CatmullRomCurve3([new Vector3(-0.25, 0.95, -1.53), new Vector3(-0.3, 0.83, -1.6), new Vector3(-0.4, 0.78, -1.66), new Vector3(-0.55, 0.6, -1.7)]), []);
  return (
    <Spot id="progetto" {...props}>
      <RBox p={[-0.25, 0.782, -1.47]} s={[0.3, 0.012, 0.2]} c="#2b2b2b" rough={0.3} metal={0.8} radius={0.005} />
      <RBox p={[-0.25, 0.95, -1.52]} s={[0.06, 0.34, 0.025]} c="#2b2b2b" rough={0.3} metal={0.8} radius={0.008} />
      <RBox p={[-0.25, 1.16, -1.49]} s={[1.0, 0.6, 0.03]} c={INK} rough={0.35} radius={0.01} />
      <mesh position={[-0.25, 1.165, -1.4745]}>
        <planeGeometry args={[0.97, 0.565]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh castShadow><tubeGeometry args={[cable, 20, 0.006, 8, false]} /><meshStandardMaterial color={INK} roughness={0.6} /></mesh>
      <Keyboard />
    </Spot>
  );
}

function Phone(props: Pick) {
  const tex = useTexture(asset('img/phone-home.webp'));
  tex.colorSpace = SRGBColorSpace;
  return (
    <Spot id="schermate" {...props}>
      <group position={[0.52, 0.86, -1.02]} rotation={[-0.38, -0.25, 0]}>
        <RBox p={[0, 0, 0]} s={[0.078, 0.162, 0.008]} c={INK} rough={0.2} metal={0.6} radius={0.004} />
        <mesh position={[0, 0, 0.0042]}><planeGeometry args={[0.072, 0.154]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      </group>
      <RBox p={[0.53, 0.79, -1.05]} s={[0.1, 0.03, 0.08]} c={RED} rough={0.35} radius={0.008} r={[0, -0.25, 0]} />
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
  const paint = { c: RED, rough: 0.3, metal: 0.35 };
  const steel = { c: '#3a3a3a', rough: 0.25, metal: 0.9 };
  return (
    <Spot id="ricerca" {...props}>
      <group position={[0.98, 0.775, -1.42]}>
        <mesh castShadow receiveShadow position={[0, 0.03, 0]}><cylinderGeometry args={[0.1, 0.11, 0.06, 40]} /><Mat {...steel} /></mesh>
        <group ref={yaw} position={[0, 0.06, 0]}>
          <mesh castShadow position={[0, 0.03, 0]}><cylinderGeometry args={[0.06, 0.07, 0.06, 40]} /><Mat {...paint} /></mesh>
          <group position={[0, 0.07, 0]} rotation={[0, 0, -0.35]}>
            <mesh castShadow><sphereGeometry args={[0.045, 32, 16]} /><Mat {...steel} /></mesh>
            <RBox p={[0, 0.17, 0]} s={[0.055, 0.32, 0.055]} radius={0.018} {...paint} />
            <group position={[0, 0.33, 0]} rotation={[0, 0, -1.55]}>
              <mesh castShadow><sphereGeometry args={[0.04, 32, 16]} /><Mat {...steel} /></mesh>
              <RBox p={[0, 0.13, 0]} s={[0.045, 0.26, 0.045]} radius={0.015} c={INK} rough={0.35} metal={0.4} />
              <group position={[0, 0.27, 0]} rotation={[0, 0, -0.9]}>
                <RBox p={[0, 0.03, 0]} s={[0.07, 0.06, 0.07]} radius={0.012} {...paint} />
                <mesh position={[0, 0.065, 0]}><cylinderGeometry args={[0.018, 0.018, 0.012, 20]} /><meshStandardMaterial color="#ffffff" emissive="#ffe0d6" emissiveIntensity={2} /></mesh>
                <mesh ref={laser} position={[0, 0.2, 0]}>
                  <coneGeometry args={[0.07, 0.27, 4, 1, true]} />
                  <meshBasicMaterial color="#ff5a2e" transparent opacity={0.3} depthWrite={false} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>
      <mesh position={[0.66, 0.81, -1.2]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow><torusGeometry args={[0.07, 0.03, 20, 48]} /><Mat c="#222" rough={0.85} /></mesh>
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
      <RBox p={[1.55, 1.52, -1.67]} s={[1.05, 0.03, 0.26]} c="#b8946c" rough={0.5} radius={0.006} />
      <Box p={[1.1, 1.47, -1.77]} s={[0.025, 0.1, 0.06]} c={INK} rough={0.3} metal={0.8} />
      <Box p={[2.0, 1.47, -1.77]} s={[0.025, 0.1, 0.06]} c={INK} rough={0.3} metal={0.8} />
      {spines.map((s, i) => (
        <group key={i} position={[1.16 + i * 0.085, 1.69, -1.66]} rotation={[0, 0, i === spines.length - 1 ? -0.12 : 0]}>
          <RBox p={[0, 0, 0]} s={[0.075, 0.31, 0.24]} c={s.bg} rough={0.75} radius={0.004} />
          <mesh position={[0, 0, 0.1205]}><planeGeometry args={[0.07, 0.3]} /><meshStandardMaterial map={s.tex} roughness={0.8} /></mesh>
        </group>
      ))}
      <Plant p={[1.85, 1.535, -1.64]} />
    </Spot>
  );
}

// Piccola pianta: vaso in ceramica e foglie allungate disposte a raggiera.
function Plant({ p }: { p: Vec3 }) {
  const leaves = useMemo(() => Array.from({ length: 11 }, (_, i) => ({ a: (i / 11) * Math.PI * 2, t: 0.5 + (i % 3) * 0.25, h: 0.12 + (i % 4) * 0.025 })), []);
  return (
    <group position={p}>
      <mesh castShadow position={[0, 0.06, 0]}><cylinderGeometry args={[0.055, 0.045, 0.12, 32]} /><Mat c={WHITE} rough={0.25} /></mesh>
      {leaves.map((l, i) => (
        <mesh key={i} castShadow position={[Math.sin(l.a) * 0.03, 0.12 + l.h / 2, Math.cos(l.a) * 0.03]} rotation={[Math.cos(l.a) * l.t, 0, -Math.sin(l.a) * l.t]} scale={[1, l.h / 0.044, 0.35]}>
          <sphereGeometry args={[0.022, 12, 8]} />
          <meshStandardMaterial color={i % 2 ? '#3f7d45' : '#2f6a38'} roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function Pinboard(props: Pick) {
  const notes = useMemo(() => skills.map((g, i) => {
    const bg = [RED, '#fffaf0', INK, '#fffaf0'][i % 4];
    const fg = bg === INK || bg === RED ? '#fff' : INK;
    const parts = g.title.split(' e ');
    return { tex: labelTexture(parts.length > 1 && g.title.length > 12 ? [parts[0], 'e ' + parts[1]] : [g.title], { w: 256, h: 180, bg, fg, size: 40 }), r: ((i * 37) % 9 - 4) * 0.02 };
  }), []);
  return (
    <Spot id="competenze" {...props}>
      <RBox p={[-1.35, 1.58, -1.785]} s={[1.18, 0.78, 0.025]} c="#2b2b2b" rough={0.4} metal={0.5} radius={0.006} />
      <mesh position={[-1.35, 1.58, -1.771]} receiveShadow><planeGeometry args={[1.12, 0.72]} /><meshStandardMaterial color="#c9a882" roughness={1} /></mesh>
      {notes.map((n, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const x = -1.76 + col * 0.275;
        const y = 1.74 - row * 0.3;
        return (
          <group key={i}>
            <mesh position={[x, y, -1.767]} rotation={[0, 0, n.r]} castShadow receiveShadow><planeGeometry args={[0.24, 0.17]} /><meshStandardMaterial map={n.tex} roughness={0.85} /></mesh>
            <mesh position={[x, y + 0.07, -1.76]} castShadow><sphereGeometry args={[0.009, 12, 8]} /><Mat c={RED} rough={0.3} /></mesh>
          </group>
        );
      })}
    </Spot>
  );
}

function Diplomas(props: Pick) {
  const frames = useMemo(() => degrees.map((d, i) => ({
    x: -0.08 + i * 0.42,
    tex: labelTexture([d.grade, i === 0 ? 'ITS Apulia Digital Maker' : 'Diploma tecnico'], { w: 320, h: 240, bg: '#fffdf8', fg: INK, size: 64 }),
  })), []);
  return (
    <Spot id="formazione" {...props}>
      {frames.map((f) => (
        <group key={f.x} position={[f.x, 1.98, -1.785]}>
          <RBox p={[0, 0, 0]} s={[0.38, 0.29, 0.025]} c={INK} rough={0.3} metal={0.3} radius={0.004} />
          <mesh position={[0, 0, 0.0135]}><planeGeometry args={[0.33, 0.245]} /><meshStandardMaterial map={f.tex} roughness={0.9} /></mesh>
          <mesh position={[0, 0, 0.0145]}><planeGeometry args={[0.36, 0.27]} /><meshPhysicalMaterial transparent opacity={0.08} roughness={0.05} clearcoat={1} /></mesh>
          <mesh position={[0.12, -0.08, 0.015]}><circleGeometry args={[0.028, 32]} /><Mat c={RED} rough={0.3} metal={0.2} /></mesh>
        </group>
      ))}
    </Spot>
  );
}

function Card(props: Pick) {
  const tex = useMemo(() => labelTexture([person.name, person.role, person.email], { w: 512, h: 300, bg: '#fffdf8', fg: INK, size: 64, align: 'left' }), []);
  return (
    <Spot id="contatti" {...props}>
      <RBox p={[-0.82, 0.79, -0.9]} s={[0.2, 0.03, 0.08]} c="#2b2b2b" rough={0.3} metal={0.8} radius={0.006} />
      <group position={[-0.82, 0.86, -0.9]} rotation={[-0.25, 0.15, 0]}>
        <Box p={[0, 0, 0]} s={[0.19, 0.11, 0.003]} c="#fffdf8" rough={0.9} />
        <mesh position={[0, 0, 0.0018]}><planeGeometry args={[0.19, 0.11]} /><meshStandardMaterial map={tex} roughness={0.9} /></mesh>
        <Box p={[0, -0.05, 0.002]} s={[0.19, 0.01, 0.001]} c={RED} cast={false} />
      </group>
    </Spot>
  );
}

// Lampada da scrivania che illumina davvero il piano; tazza in ceramica; sedia.
function Lamp() {
  const spot = useRef<SpotLight>(null);
  const aim = useMemo(() => { const o = new Object3D(); o.position.set(-0.7, 0.77, -1.15); return o; }, []);
  useLayoutEffect(() => { if (spot.current) spot.current.target = aim; }, [aim]);
  return (
    <group>
      <primitive object={aim} />
      <mesh position={[-0.98, 0.785, -1.5]} castShadow><cylinderGeometry args={[0.08, 0.09, 0.025, 40]} /><Mat c={RED} rough={0.25} metal={0.4} /></mesh>
      <RBox p={[-0.98, 1.0, -1.52]} s={[0.022, 0.42, 0.022]} r={[0.12, 0, 0]} radius={0.01} c={RED} rough={0.25} metal={0.4} />
      <RBox p={[-0.92, 1.2, -1.42]} s={[0.022, 0.25, 0.022]} r={[0.9, 0, 0.3]} radius={0.01} c={RED} rough={0.25} metal={0.4} />
      <mesh position={[-0.86, 1.25, -1.3]} rotation={[0.9, 0, 0.3]} castShadow><coneGeometry args={[0.08, 0.12, 40, 1, true]} /><meshStandardMaterial color={RED} roughness={0.25} metalness={0.4} side={2} /></mesh>
      <mesh position={[-0.85, 1.22, -1.27]}><sphereGeometry args={[0.025, 16, 12]} /><meshStandardMaterial color="#fff" emissive="#ffd7b0" emissiveIntensity={4} /></mesh>
      <spotLight ref={spot} position={[-0.85, 1.21, -1.27]} angle={0.75} penumbra={0.7} intensity={6} distance={2.2} decay={2} color="#ffd9b8" castShadow shadow-mapSize={[512, 512]} shadow-bias={-0.0006} />
    </group>
  );
}

function Decor() {
  return (
    <group>
      <Lamp />
      <mesh position={[0.28, 0.83, -0.92]} castShadow><cylinderGeometry args={[0.04, 0.036, 0.1, 40]} /><Mat c={RED} rough={0.12} /></mesh>
      <mesh position={[0.28, 0.879, -0.92]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.035, 32]} /><Mat c="#3b2416" rough={0.1} /></mesh>
      <mesh position={[0.322, 0.835, -0.92]} rotation={[0, 0, Math.PI / 2]} castShadow><torusGeometry args={[0.022, 0.006, 10, 24, Math.PI]} /><Mat c={RED} rough={0.12} /></mesh>
      {/* libri sulla scrivania */}
      <RBox p={[1.22, 0.79, -1.0]} s={[0.17, 0.03, 0.23]} r={[0, 0.2, 0]} c={INK} rough={0.7} radius={0.003} />
      <RBox p={[1.22, 0.82, -1.0]} s={[0.15, 0.025, 0.21]} r={[0, 0.05, 0]} c={WHITE} rough={0.7} radius={0.003} />
      <group position={[-0.1, 0, 0.05]} rotation={[0, 0.25, 0]}>
        <RBox p={[0, 0.48, 0]} s={[0.5, 0.07, 0.48]} c={RED} rough={0.8} radius={0.03} />
        <RBox p={[0, 0.84, 0.23]} s={[0.48, 0.6, 0.06]} r={[-0.1, 0, 0]} c={RED} rough={0.8} radius={0.03} />
        <mesh position={[0, 0.25, 0]} castShadow><cylinderGeometry args={[0.025, 0.025, 0.42, 16]} /><Mat c={INK} rough={0.3} metal={0.8} /></mesh>
        <mesh position={[0, 0.04, 0]} castShadow><cylinderGeometry args={[0.26, 0.26, 0.03, 5]} /><Mat c={INK} rough={0.3} metal={0.8} /></mesh>
      </group>
    </group>
  );
}

export function Scene(props: Pick) {
  return (
    <>
      <color attach="background" args={['#e9e4de']} />
      {/* luce del sole che entra dalla finestra, più la luce diffusa della stanza */}
      <directionalLight position={[-6.5, 4.2, 0.2]} intensity={3.2} color="#fff1dc" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0003} shadow-normalBias={0.02}
        shadow-camera-left={-3.5} shadow-camera-right={3.5} shadow-camera-top={3.5} shadow-camera-bottom={-3.5} shadow-camera-near={1} shadow-camera-far={14} />
      <hemisphereLight args={['#fff8f0', '#b39a84', 0.55]} />
      <pointLight position={[0.5, 2.9, 0.4]} intensity={2.2} distance={6} decay={2} color="#fff6ea" />
      {/* riflessi realistici su metallo, vetro e ceramica, generati senza file da scaricare */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[-4, 1.6, -0.4]} rotation={[0, Math.PI / 2, 0]} scale={[2, 1.6, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[0, 3, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[6, 4, 1]} />
        <Lightformer form="rect" intensity={0.5} color="#ff6a40" position={[-2.3, 1.5, 2]} rotation={[0, Math.PI / 2, 0]} scale={[4, 3, 1]} />
      </Environment>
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
