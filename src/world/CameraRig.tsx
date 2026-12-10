import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { PerspectiveCamera, Vector3 } from 'three';
import { placeById, seat, type PlaceId } from './places';

type Shift = { x: number; y: number };
const clamp = (v: number, [a, b]: [number, number]) => Math.min(b, Math.max(a, v));

// Prima persona: si è seduti alla scrivania e si trascina (mouse o dito) o si usano le frecce per guardarsi intorno.
// Cliccando un oggetto la telecamera si alza e si avvicina; chiudendo il pannello si torna seduti dove si guardava.
// Con il pannello aperto l'inquadratura si sposta, così l'oggetto resta visibile accanto al pannello.
export function CameraRig({ place, reduced, panel }: { place: PlaceId | null; reduced: boolean; panel: Shift }) {
  const { camera, size, gl } = useThree();
  const look = useRef({ yaw: seat.yaw, pitch: seat.pitch, vy: 0, vp: 0 });
  const pos = useRef(new Vector3(...seat.pos));
  const target = useRef(new Vector3());
  const goalPos = useRef(new Vector3());
  const goalTarget = useRef(new Vector3());
  const offset = useRef({ x: 0, y: 0 });
  const first = useRef(true);
  const placeRef = useRef(place);
  placeRef.current = place;

  useEffect(() => {
    const el = gl.domElement;
    let drag: { x: number; y: number } | null = null;
    const speed = () => (el.clientWidth < 700 ? 0.006 : 0.0035);
    const down = (e: PointerEvent) => { if (!placeRef.current) drag = { x: e.clientX, y: e.clientY }; };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const l = look.current;
      l.yaw = clamp(l.yaw + (e.clientX - drag.x) * speed(), seat.limits.yaw);
      l.pitch = clamp(l.pitch + (e.clientY - drag.y) * speed(), seat.limits.pitch);
      drag = { x: e.clientX, y: e.clientY };
    };
    const up = () => { drag = null; };
    const key = (e: KeyboardEvent) => {
      if (placeRef.current || (e.target as HTMLElement)?.closest?.('input,textarea')) return;
      const l = look.current;
      if (e.key === 'ArrowLeft') l.vy = 0.9;
      if (e.key === 'ArrowRight') l.vy = -0.9;
      if (e.key === 'ArrowUp') l.vp = 0.6;
      if (e.key === 'ArrowDown') l.vp = -0.6;
    };
    const keyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') look.current.vy = 0;
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') look.current.vp = 0;
    };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('keydown', key);
    window.addEventListener('keyup', keyUp);
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('keydown', key);
      window.removeEventListener('keyup', keyUp);
      (camera as PerspectiveCamera).clearViewOffset();
    };
  }, [gl, camera]);

  useFrame((_, dt) => {
    const cam = camera as PerspectiveCamera;
    const narrow = size.width < size.height;
    const fov = narrow ? 68 : 52;
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }

    const l = look.current;
    l.yaw = clamp(l.yaw + l.vy * dt, seat.limits.yaw);
    l.pitch = clamp(l.pitch + l.vp * dt, seat.limits.pitch);

    if (place) {
      const v = placeById(place).view;
      goalPos.current.set(...v.pos);
      goalTarget.current.set(...v.target);
      // Sul telefono lo schermo è stretto: ci si ferma un po' più lontano dall'oggetto.
      if (narrow) goalPos.current.sub(goalTarget.current).multiplyScalar(1.45).add(goalTarget.current);
    } else {
      goalPos.current.set(...seat.pos);
      // Sul telefono ci si alza e si arretra di un passo, altrimenti si vedrebbe solo il monitor.
      if (narrow) goalPos.current.add(new Vector3(0, 0.1, 0.62));
      const dir = new Vector3(-Math.sin(l.yaw) * Math.cos(l.pitch), Math.sin(l.pitch), -Math.cos(l.yaw) * Math.cos(l.pitch));
      goalTarget.current.copy(goalPos.current).add(dir);
    }

    const k = reduced || first.current ? 1 : 1 - Math.exp(-dt * (place ? 2.8 : 9));
    if (first.current) target.current.copy(goalTarget.current);
    first.current = false;
    pos.current.lerp(goalPos.current, k);
    target.current.lerp(goalTarget.current, k);
    cam.position.copy(pos.current);
    cam.lookAt(target.current);

    const ko = reduced ? 1 : 1 - Math.exp(-dt * 3);
    offset.current.x += ((place ? panel.x : 0) - offset.current.x) * ko;
    offset.current.y += ((place ? panel.y : 0) - offset.current.y) * ko;
    cam.setViewOffset(size.width, size.height, offset.current.x, offset.current.y, size.width, size.height);
  });
  return null;
}
