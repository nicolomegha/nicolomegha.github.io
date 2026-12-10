import { BackSide, Color, ShaderMaterial } from 'three';

// Il fondo della scena: quasi nero, con un bagliore blu e vermiglio che cresce nei momenti forti (deploy, contatti).

export function skyMaterial() {
  return new ShaderMaterial({
    uniforms: {
      uNavy: { value: 0 }, uNebula: { value: 0 }, uTime: { value: 0 },
      uTop: { value: new Color('#070d22') }, uLow: { value: new Color('#16244a') },
      uA: { value: new Color('#3a1f6b') }, uB: { value: new Color('#0f4a52') }, uC: { value: new Color('#ff4a1c') },
    },
    vertexShader: /* glsl */ `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uNavy; uniform float uNebula; uniform float uTime;
      uniform vec3 uTop; uniform vec3 uLow; uniform vec3 uA; uniform vec3 uB; uniform vec3 uC;
      varying vec3 vDir;
      float hash(vec3 p){ return fract(sin(dot(p, vec3(17.1, 113.7, 59.3))) * 43758.5453); }
      float noise(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x), mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x), f.y),
                   mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x), mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x), f.y), f.z); }
      float fbm(vec3 p){ float a=0., m=.5; for(int i=0;i<5;i++){ a+=m*noise(p); p*=2.02; m*=.5; } return a; }
      void main(){
        vec3 d = normalize(vDir);
        vec3 col = vec3(0.012, 0.014, 0.022);
        vec3 navy = mix(uLow, uTop, smoothstep(-0.4, 0.7, d.y));
        col = mix(col, navy, uNavy);
        float n1 = fbm(d * 2.2 + vec3(0.0, uTime * 0.01, 0.0));
        float n2 = fbm(d * 3.5 + 7.0);
        vec3 neb = uA * smoothstep(0.45, 0.85, n1) * 0.9 + uB * smoothstep(0.5, 0.9, n2) * 0.7
                 + uC * smoothstep(0.62, 0.95, n1 * n2 * 1.8) * 0.35;
        col += neb * uNebula;
        gl_FragColor = vec4(col, 1.0);
      }`,
    side: BackSide, depthWrite: false,
  });
}
