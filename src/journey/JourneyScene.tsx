import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { MathUtils, Mesh, PerspectiveCamera, Vector3 } from 'three';
import { Editor } from './Editor';
import { Glyphs } from './Glyphs';
import { frameAt } from './keyframes';
import { method, releases } from '../data/profile';
import { CardRing } from './Ring';
import { drawPhase, drawRelease } from './workScreens';
import { Anchors, CommitGlow, FlowScreens, PhoneScreen, StackGraph } from './Props';
import { scrollStore } from './scroll';
import { skyMaterial } from './Space';

// La scena "dal commit al deploy": un editor che scrive codice, i caroselli del metodo e dei rilasci,
// migliaia di caratteri che diventano flusso, orbita, grafico, architettura, grafo dello stack con i loghi, telefono, storia di git e rete dei contatti.

export function JourneyScene({ reduced, onReady }: { reduced: boolean; onReady: () => void }) {
  const { camera, size } = useThree();
  const skyMesh = useRef<Mesh>(null);
  const sky = useMemo(skyMaterial, []);
  const stage = useRef(scrollStore.get().s);
  const look = useRef(new Vector3());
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
    stage.current = reduced ? target : MathUtils.damp(stage.current, target, 5, Math.min(dt, 0.05));
    const f = frameAt(stage.current);
    const side = portrait ? 0.32 : 1;
    const px = reduced ? 0 : state.pointer.x * 0.3;
    const py = reduced ? 0 : state.pointer.y * 0.18;
    camera.position.set(f.cam[0] * side + px, f.cam[1] + py, f.cam[2] + (portrait ? 3.2 : 0));
    look.current.set(f.look[0] * side, f.look[1], f.look[2]);
    camera.lookAt(look.current);

    sky.uniforms.uNavy.value = f.glow * 0.3;
    sky.uniforms.uNebula.value = f.glow * 0.45;
    sky.uniforms.uTime.value = state.clock.elapsedTime;
    skyMesh.current?.position.copy(camera.position);

    if (!told.current) { told.current = true; onReady(); }
  });

  return (
    <>
      <mesh ref={skyMesh} material={sky} renderOrder={-1}>
        <sphereGeometry args={[300, 48, 32]} />
      </mesh>
      <Editor stage={stage} portrait={portrait} reduced={reduced} />
      <CardRing stage={stage} portrait={portrait} reduced={reduced} sec={1} n={method.phases.length} draw={drawPhase} />
      <CardRing stage={stage} portrait={portrait} reduced={reduced} sec={2} n={releases.items.length} draw={drawRelease} />
      <PhoneScreen stage={stage} portrait={portrait} />
      <StackGraph stage={stage} portrait={portrait} />
      <FlowScreens stage={stage} portrait={portrait} />
      <CommitGlow stage={stage} portrait={portrait} />
      <Anchors stage={stage} portrait={portrait} />
      <Glyphs count={portrait ? 2600 : 5200} portrait={portrait} reduced={reduced} stage={stage} />
    </>
  );
}
