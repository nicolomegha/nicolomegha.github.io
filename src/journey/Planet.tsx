import { useFrame } from '@react-three/fiber';
import { forwardRef, useMemo, useRef } from 'react';
import { AdditiveBlending, BackSide, CanvasTexture, Color, Group, Mesh, ShaderMaterial, SRGBColorSpace } from 'three';

// Un pianeta disegnato al volo: rumore 3D sulla sfera (senza cuciture), oceani, terre, calotte e nuvole.

function makeNoise(seed: number) {
  const perm = new Uint8Array(512);
  const p = Array.from({ length: 256 }, (_, i) => i);
  let r = seed;
  for (let i = 255; i > 0; i--) {
    r = (r * 16807) % 2147483647;
    const j = r % (i + 1);
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const h = (x: number, y: number, z: number) => perm[(perm[(perm[x & 255] + y) & 511] + z) & 511] / 255;
  const f = (t: number) => t * t * (3 - 2 * t);
  const n3 = (x: number, y: number, z: number) => {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
    const u = f(x - X), v = f(y - Y), w = f(z - Z);
    const l = (a: number, b: number, t: number) => a + (b - a) * t;
    return l(
      l(l(h(X, Y, Z), h(X + 1, Y, Z), u), l(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), u), v),
      l(l(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), u), l(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), u), v),
      w,
    );
  };
  return (x: number, y: number, z: number, oct: number) => {
    let a = 0, amp = 0.5, fr = 1;
    for (let o = 0; o < oct; o++) { a += amp * n3(x * fr, y * fr, z * fr); amp *= 0.5; fr *= 2.03; }
    return a;
  };
}

function planetTextures(w = 768, h = 384) {
  const fbm = makeNoise(9173);
  const cloudsN = makeNoise(311);
  const surf = document.createElement('canvas');
  const clouds = document.createElement('canvas');
  surf.width = clouds.width = w;
  surf.height = clouds.height = h;
  const gs = surf.getContext('2d')!;
  const gc = clouds.getContext('2d')!;
  const is = gs.createImageData(w, h);
  const ic = gc.createImageData(w, h);
  const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
  for (let y = 0; y < h; y++) {
    const lat = (y / h - 0.5) * Math.PI;
    const cl = Math.cos(lat), sl = Math.sin(lat);
    for (let x = 0; x < w; x++) {
      const lon = (x / w) * Math.PI * 2;
      const px = cl * Math.cos(lon) * 1.8, py = sl * 1.8, pz = cl * Math.sin(lon) * 1.8;
      const e = fbm(px + 11, py + 7, pz + 3, 5);
      const polar = Math.abs(sl);
      let c: number[];
      if (e < 0.5) c = mix([4, 12, 32], [14, 44, 86], Math.max(0, (e - 0.3) / 0.2));
      else if (e < 0.515) c = [36, 80, 104];
      else c = mix([46, 70, 40], [118, 98, 70], Math.min(1, (e - 0.515) / 0.2) * (0.6 + 0.4 * fbm(px * 3, py * 3, pz * 3, 2)));
      const ice = Math.max(0, Math.min(1, (polar - 0.965 - (0.5 - e) * 0.1) * 30));
      if (ice > 0) c = mix(c, [205, 214, 224], ice * 0.85);
      const k = (y * w + x) * 4;
      is.data[k] = c[0]; is.data[k + 1] = c[1]; is.data[k + 2] = c[2]; is.data[k + 3] = 255;
      const cv = cloudsN(px * 1.6 + 2, py * 3.2, pz * 1.6, 4);
      const a = Math.max(0, Math.min(1, (cv - 0.56) * 3));
      ic.data[k] = ic.data[k + 1] = ic.data[k + 2] = 255;
      ic.data[k + 3] = a * 200;
    }
  }
  gs.putImageData(is, 0, 0);
  gc.putImageData(ic, 0, 0);
  const t1 = new CanvasTexture(surf);
  const t2 = new CanvasTexture(clouds);
  t1.colorSpace = t2.colorSpace = SRGBColorSpace;
  t1.anisotropy = 8;
  return { surface: t1, clouds: t2 };
}

function atmosphere() {
  return new ShaderMaterial({
    uniforms: { uColor: { value: new Color('#5fa8ff') } },
    vertexShader: /* glsl */ `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `uniform vec3 uColor; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(clamp(abs(dot(vN, vV)) / 0.42, 0.0, 1.0), 3.0); gl_FragColor = vec4(uColor * 1.3, f * 0.85); }`,
    transparent: true, depthWrite: false, blending: AdditiveBlending, side: BackSide,
  });
}

function rim() {
  return new ShaderMaterial({
    uniforms: { uColor: { value: new Color('#7cb6ff') } },
    vertexShader: /* glsl */ `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `uniform vec3 uColor; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.0 - max(dot(vN, vV), 0.0), 3.0); gl_FragColor = vec4(uColor, f * 0.7); }`,
    transparent: true, depthWrite: false, blending: AdditiveBlending,
  });
}

export const Planet = forwardRef<Group>(function Planet(_, ref) {
  const tex = useMemo(() => planetTextures(), []);
  const air = useMemo(atmosphere, []);
  const edge = useMemo(rim, []);
  const body = useRef<Mesh>(null);
  const sky = useRef<Mesh>(null);
  useFrame((_, dt) => {
    if (body.current) body.current.rotation.y += dt * 0.03;
    if (sky.current) sky.current.rotation.y += dt * 0.045;
  });
  return (
    <group ref={ref}>
      <mesh ref={body} rotation={[0.35, 0, 0.18]}>
        <sphereGeometry args={[1, 96, 64]} />
        <meshStandardMaterial map={tex.surface} roughness={0.85} metalness={0} envMapIntensity={0.12} />
      </mesh>
      <mesh ref={sky} rotation={[0.35, 0, 0.18]} scale={1.012}>
        <sphereGeometry args={[1, 96, 64]} />
        <meshStandardMaterial map={tex.clouds} transparent depthWrite={false} roughness={1} envMapIntensity={0.12} />
      </mesh>
      <mesh scale={1.016} material={edge}>
        <sphereGeometry args={[1, 64, 48]} />
      </mesh>
      <mesh scale={1.1} material={air}>
        <sphereGeometry args={[1, 64, 48]} />
      </mesh>
    </group>
  );
});
