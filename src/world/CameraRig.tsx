import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { Vector3 } from 'three';
import { overview, overviewNarrow, placeById, type PlaceId } from './places';

// Porta la telecamera sul luogo aperto con un volo morbido; nella vista d'insieme segue un poco il puntatore.
// Quando il pannello è aperto sposta l'inquadratura, così l'oggetto resta visibile accanto al pannello.
type Shift = { x: number; y: number };

export function CameraRig({ place, reduced, panel, intro }: { place: PlaceId | null; reduced: boolean; panel: Shift; intro: Shift }) {
  const { camera, size, pointer } = useThree();
  const pos = useRef(new Vector3(...overview.pos));
  const target = useRef(new Vector3(...overview.target));
  const goalPos = new Vector3();
  const goalTarget = new Vector3();
  const offset = useRef({ x: 0, y: 0 });
  const first = useRef(true);

  useEffect(() => () => { (camera as { clearViewOffset?: () => void }).clearViewOffset?.(); }, [camera]);

  useFrame((_, dt) => {
    const narrow = size.width < 700;
    const base = place ? placeById(place).view : narrow ? overviewNarrow : overview;
    goalPos.set(...base.pos);
    goalTarget.set(...base.target);
    // Sul telefono lo schermo è stretto: la telecamera si allontana dall'oggetto per farlo entrare tutto.
    if (place && narrow) goalPos.sub(goalTarget).multiplyScalar(1.85).add(goalTarget);
    if (!place && !reduced) {
      goalPos.x += pointer.x * 0.35;
      goalPos.y += pointer.y * 0.18;
    }
    const k = reduced || first.current ? 1 : 1 - Math.exp(-dt * 2.6);
    first.current = false;
    pos.current.lerp(goalPos, k);
    target.current.lerp(goalTarget, k);
    camera.position.copy(pos.current);
    camera.lookAt(target.current);

    const ox = place ? panel.x : intro.x;
    const oy = place ? panel.y : intro.y;
    offset.current.x += (ox - offset.current.x) * k;
    offset.current.y += (oy - offset.current.y) * k;
    const cam = camera as unknown as { setViewOffset: (fw: number, fh: number, x: number, y: number, w: number, h: number) => void };
    cam.setViewOffset(size.width, size.height, offset.current.x, offset.current.y, size.width, size.height);
  });
  return null;
}
