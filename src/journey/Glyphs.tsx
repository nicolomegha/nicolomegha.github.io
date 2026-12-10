import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, PerspectiveCamera, ShaderMaterial } from 'three';
import { shapeAt, type ShapeId } from './keyframes';
import { makeShapes, place, rng } from './shapes';

// Migliaia di caratteri di codice ({ } ; => </> …) che si ricompongono da una forma all'altra seguendo lo scroll.

const CHARS = ['{', '}', '(', ')', '<', '>', '/', ';', '=', '+', '*', '#', '0', '1', '$', '&'];

function atlas() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '700 46px ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';
  CHARS.forEach((ch, i) => g.fillText(ch, (i % 4) * 64 + 32, Math.floor(i / 4) * 64 + 34));
  return new CanvasTexture(c);
}

const vertex = /* glsl */ `
  attribute float aGlyph; attribute float aSpeed; attribute float aSize; attribute vec3 color;
  uniform float uTime; uniform float uScale; uniform float uSize;
  varying vec3 vColor; varying float vGlyph; varying float vFade;
  void main(){
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aSize * uScale / max(0.5, -mv.z);
    vGlyph = mod(aGlyph + floor(uTime * aSpeed), 16.0);
    vColor = color;
    vFade = smoothstep(0.8, 3.5, -mv.z) * (1.0 - smoothstep(16.0, 24.0, -mv.z) * 0.6);
  }`;

const fragment = /* glsl */ `
  uniform sampler2D uAtlas; uniform float uOpacity;
  varying vec3 vColor; varying float vGlyph; varying float vFade;
  void main(){
    vec2 pc = vec2(gl_PointCoord.x, 1.0 - gl_PointCoord.y);
    vec2 cell = vec2(mod(vGlyph, 4.0), 3.0 - floor(vGlyph / 4.0));
    float a = texture2D(uAtlas, (cell + pc) / 4.0).a;
    if (a < 0.04) discard;
    gl_FragColor = vec4(vColor, a * vFade * uOpacity);
  }`;

// Quanto si vede ogni forma: le forme dense (linee sottili, cubo) si attenuano di più per non bruciare nel bagliore,
// e sul telefono quelle dietro ai testi lunghi restano discrete.
const STRENGTH: Record<ShapeId, number> = { dust: 0.22, stream: 0.26, orbit: 0.3, chart: 0.5, stack: 0.45, graph: 0.42, phone: 0.6, git: 0.38, globe: 0.8 };
const strength = (id: ShapeId, portrait: boolean) =>
  STRENGTH[id] * (portrait && (id === 'graph' || id === 'phone' || id === 'git' || id === 'chart') ? 0.6 : 1);

export function Glyphs({ count, portrait, reduced, stage }: { count: number; portrait: boolean; reduced: boolean; stage: { current: number } }) {
  const shapes = useMemo(() => makeShapes(count), [count]);
  const { geo, mat, delay, swirl, phase } = useMemo(() => {
    const r = rng(42);
    const g = new BufferGeometry();
    const col = new Float32Array(count * 3);
    const white = new Color('#f2efec'), red = new Color('#ff4a1c'), blue = new Color('#7aa2ff');
    for (let i = 0; i < count; i++) {
      const k = r();
      const c = (k < 0.8 ? white : k < 0.92 ? red : blue).clone().multiplyScalar(k < 0.8 ? 0.45 + r() * 0.55 : 0.8 + r() * 0.2);
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute('color', new BufferAttribute(col, 3));
    g.setAttribute('aGlyph', new BufferAttribute(Float32Array.from({ length: count }, () => Math.floor(r() * 16)), 1));
    g.setAttribute('aSpeed', new BufferAttribute(Float32Array.from({ length: count }, () => (r() < 0.25 ? 1 + r() * 5 : 0)), 1));
    g.setAttribute('aSize', new BufferAttribute(Float32Array.from({ length: count }, () => (r() < 0.04 ? 1.9 : 0.7 + r() * 0.6)), 1));
    const m = new ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment,
      uniforms: { uAtlas: { value: atlas() }, uTime: { value: 0 }, uScale: { value: 800 }, uSize: { value: 0.17 }, uOpacity: { value: 1 } },
      transparent: true, depthWrite: false, blending: AdditiveBlending,
    });
    const sw = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u), len = 0.6 + r() * 1.4;
      sw.set([s * Math.cos(a) * len, u * len, s * Math.sin(a) * len], i * 3);
    }
    return {
      geo: g, mat: m, swirl: sw,
      delay: Float32Array.from({ length: count }, () => r() * 0.4),
      phase: Float32Array.from({ length: count }, () => r() * 100),
    };
  }, [count]);

  useFrame((state) => {
    const time = reduced ? 0 : state.clock.elapsedTime;
    const { a, b, t } = shapeAt(stage.current);
    const A = shapes[a], B = shapes[b];
    A.fill?.(time);
    if (B !== A) B.fill?.(time);
    const pa = place(a, portrait, state.size), pb = place(b, portrait, state.size);
    const out = geo.attributes.position.array as Float32Array;
    const pA = A.pos, pB = B.pos;
    const still = t === 0;
    for (let i = 0; i < count; i++) {
      const j = i * 3;
      const ax = pa.x + pA[j] * pa.scale, ay = pa.y + pA[j + 1] * pa.scale, az = pa.z + pA[j + 2] * pa.scale;
      const ph = phase[i];
      const dx = Math.sin(time * 0.7 + ph) * 0.03, dy = Math.cos(time * 0.6 + ph * 1.3) * 0.03;
      if (still) { out[j] = ax + dx; out[j + 1] = ay + dy; out[j + 2] = az; continue; }
      const bx = pb.x + pB[j] * pb.scale, by = pb.y + pB[j + 1] * pb.scale, bz = pb.z + pB[j + 2] * pb.scale;
      let e = Math.min(1, Math.max(0, (t - delay[i]) / 0.6));
      e = e * e * (3 - 2 * e);
      const k = reduced ? 0 : e * (1 - e) * 4;
      out[j] = ax + (bx - ax) * e + swirl[j] * k + dx;
      out[j + 1] = ay + (by - ay) * e + swirl[j + 1] * k + dy;
      out[j + 2] = az + (bz - az) * e + swirl[j + 2] * k;
    }
    geo.attributes.position.needsUpdate = true;
    const cam = state.camera as PerspectiveCamera;
    mat.uniforms.uTime.value = time;
    mat.uniforms.uScale.value = state.gl.domElement.height / (2 * Math.tan((cam.fov * Math.PI) / 360));
    mat.uniforms.uSize.value = portrait ? 0.2 : 0.17;
    mat.uniforms.uOpacity.value = strength(a, portrait) * (1 - t) + strength(b, portrait) * t;
  });

  return <points geometry={geo} material={mat} frustumCulled={false} />;
}
