import { useFrame } from '@react-three/fiber';
import { forwardRef, useMemo, useRef } from 'react';
import { AdditiveBlending, CanvasTexture, Color, DoubleSide, Group, LatheGeometry, Mesh, PointLight, ShaderMaterial, SRGBColorSpace, Vector2 } from 'three';

// Il razzo NM-01: tutto geometria procedurale, nessun modello da scaricare. Alto circa 4,4 unità, centrato sull'origine.

const RED = '#ff4a1c';

function drawName(c: HTMLCanvasElement) {
  const g = c.getContext('2d')!;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, c.width, c.height);
  g.translate(128, 512);
  g.rotate(-Math.PI / 2);
  g.fillStyle = '#111317';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '700 118px "Unbounded", "Arial Black", sans-serif';
  g.fillText('MEGHA', 0, -18, 900);
  g.font = '600 46px "Unbounded", Arial, sans-serif';
  g.fillStyle = RED;
  g.fillText('NM-01', 0, 82);
}

function nameTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 1024;
  drawName(c);
  const t = new CanvasTexture(c);
  // Il font del titolo può arrivare dopo: appena c'è, l'etichetta si ridisegna.
  document.fonts?.load('700 118px "Unbounded"').then(() => { drawName(c); t.needsUpdate = true; }).catch(() => {});
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const flameVertex = /* glsl */ `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const flameFragment = /* glsl */ `
  uniform float uTime; uniform float uPower; uniform vec3 uCore; uniform vec3 uEdge;
  varying vec2 vUv;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
  float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
  void main(){
    float along = vUv.y;                    // 0 all'ugello, 1 in coda (cono capovolto)
    float n = noise(vec2(vUv.x * 9.0, vUv.y * 6.0 + uTime * 9.0));
    float a = pow(1.0 - along, 1.6) * (0.65 + 0.35 * n);
    vec3 col = mix(uCore, uEdge, smoothstep(0.0, 0.55, along + n * 0.15));
    gl_FragColor = vec4(col * 2.2, a * uPower);
  }`;

function flameMaterial(core: string, edge: string) {
  return new ShaderMaterial({
    vertexShader: flameVertex,
    fragmentShader: flameFragment,
    uniforms: { uTime: { value: 0 }, uPower: { value: 0 }, uCore: { value: new Color(core) }, uEdge: { value: new Color(edge) } },
    transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
  });
}

export type RocketHandle = Group;

export const Rocket = forwardRef<Group, { flame: React.MutableRefObject<number> }>(function Rocket({ flame }, ref) {
  const label = useMemo(nameTexture, []);
  const nose = useMemo(() => {
    const pts: Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      pts.push(new Vector2(0.33 * Math.sqrt(1 - t * t * 0.98) * (1 - t * 0.02), t * 1.15));
    }
    pts.push(new Vector2(0, 1.16));
    return new LatheGeometry(pts, 48);
  }, []);
  const bell = useMemo(() => new LatheGeometry([new Vector2(0.14, 0), new Vector2(0.17, -0.12), new Vector2(0.26, -0.34), new Vector2(0.3, -0.42)], 32), []);
  const outer = useMemo(() => flameMaterial('#fff3d6', RED), []);
  const inner = useMemo(() => flameMaterial('#ffffff', '#ffb36b'), []);
  const flameGroup = useRef<Group>(null);
  const light = useRef<PointLight>(null);
  const outerMesh = useRef<Mesh>(null);

  useFrame((state) => {
    const p = flame.current;
    const t = state.clock.elapsedTime;
    outer.uniforms.uTime.value = t;
    inner.uniforms.uTime.value = t * 1.3;
    outer.uniforms.uPower.value = p;
    inner.uniforms.uPower.value = p;
    if (flameGroup.current) {
      flameGroup.current.visible = p > 0.01;
      flameGroup.current.scale.set(1, 0.35 + p * (0.9 + Math.sin(t * 40) * 0.04), 1);
    }
    if (light.current) light.current.intensity = p * (26 + Math.sin(t * 33) * 4);
    if (outerMesh.current) outerMesh.current.rotation.y = t * 3;
  });

  const white = <meshStandardMaterial color="#f3f1ee" roughness={0.38} metalness={0.08} />;
  const red = <meshStandardMaterial color={RED} roughness={0.45} metalness={0.05} />;
  const dark = <meshStandardMaterial color="#1b1d22" roughness={0.5} metalness={0.6} />;

  return (
    <group ref={ref}>
      {/* primo stadio */}
      <mesh position={[0, -0.75, 0]} castShadow>
        <cylinderGeometry args={[0.37, 0.37, 2.4, 48]} />
        {white}
      </mesh>
      <mesh position={[0, -0.6, 0]} rotation={[0, -0.25, 0]}>
        <cylinderGeometry args={[0.3735, 0.3735, 1.7, 48, 1, true, -0.55, 1.1]} />
        <meshStandardMaterial map={label} transparent roughness={0.4} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
      {[-1.6, -0.1, 0.35].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.376, 0.376, 0.012, 48]} />
          {dark}
        </mesh>
      ))}
      {/* fascia e secondo stadio */}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.345, 0.372, 0.2, 48]} />
        {red}
      </mesh>
      <mesh position={[0, 0.95, 0]}>
        <cylinderGeometry args={[0.33, 0.345, 0.7, 48]} />
        {white}
      </mesh>
      <mesh position={[0, 1.05, 0.33]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.07, 24]} />
        <meshStandardMaterial color="#0d1626" roughness={0.1} metalness={0.9} />
      </mesh>
      <mesh geometry={nose} position={[0, 1.3, 0]}>
        {white}
      </mesh>
      <mesh position={[0, 2.43, 0]}>
        <sphereGeometry args={[0.03, 12, 8]} />
        {red}
      </mesh>
      {/* alette */}
      {[0, 1, 2, 3].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI) / 2 + Math.PI / 4, 0]}>
          <mesh position={[0.5, -1.62, 0]} rotation={[0, 0, -0.12]}>
            <boxGeometry args={[0.32, 0.62, 0.035]} />
            {red}
          </mesh>
        </group>
      ))}
      {/* ugello e fiamma */}
      <mesh position={[0, -1.95, 0]}>
        <cylinderGeometry args={[0.3, 0.33, 0.1, 32]} />
        {dark}
      </mesh>
      <mesh geometry={bell} position={[0, -1.98, 0]}>
        <meshStandardMaterial color="#3a3d44" roughness={0.35} metalness={0.85} side={DoubleSide} />
      </mesh>
      <group ref={flameGroup} position={[0, -2.38, 0]}>
        <mesh ref={outerMesh} position={[0, -1.3, 0]} material={outer} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.34, 2.6, 32, 1, true]} />
        </mesh>
        <mesh position={[0, -0.75, 0]} material={inner} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.17, 1.5, 24, 1, true]} />
        </mesh>
      </group>
      <pointLight ref={light} position={[0, -2.9, 0.4]} color="#ff8a4a" distance={9} decay={1.6} intensity={0} />
    </group>
  );
});
