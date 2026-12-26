import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../state/store';

const MIN_DIST = 4.5;
const MAX_DIST = 30;
const DOLLY_MOUSE = 0.0012;
const DOLLY_PINCH = 0.004;
const PAN_UNITS = 0.0008;
const SMOOTH = 14;

const clamp = THREE.MathUtils.clamp;

type OrbitLike = {
  target: THREE.Vector3;
  minDistance: number;
  maxDistance: number;
  update: () => void;
} | null;

/**
 * 触控板 / 滚轮相机控制：
 * - 双指轻扫（纵向）= 平滑缩放，捏合（ctrl+wheel / Safari gesture）= 缩放
 * - 双指横滑或 Shift+双指 = 水平平移（右键拖动平移仍由 OrbitControls 提供）
 * - 双击视口 = 回到当前相机预设
 * OrbitControls 的 wheel 缩放通过 enableZoom={false} 在桌面端禁用，改由本组件接管。
 */
export function TrackpadControls() {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls) as unknown as OrbitLike;

  const dolly = useRef(0);
  const pan = useRef(0);
  const tmp = useRef(new THREE.Vector3());
  const right = useRef(new THREE.Vector3());

  useEffect(() => {
    const el = gl.domElement;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 360 : 1;
      const dx = clamp(e.deltaX * unit, -300, 300);
      const dy = clamp(e.deltaY * unit, -300, 300);

      if (e.ctrlKey) {
        dolly.current += dy * DOLLY_PINCH;
      } else if (e.shiftKey || Math.abs(dx) > Math.abs(dy)) {
        pan.current += e.shiftKey && dx === 0 ? dy : dx;
      } else {
        dolly.current += dy * DOLLY_MOUSE;
      }
      dolly.current = clamp(dolly.current, -0.9, 0.9);
      pan.current = clamp(pan.current, -4000, 4000);
    };

    const onGesture = (e: Event) => e.preventDefault();
    const onDblClick = () => {
      const s = useStore.getState();
      s.setCamera(s.camera);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('gesturestart', onGesture);
    el.addEventListener('gesturechange', onGesture);
    el.addEventListener('dblclick', onDblClick);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('gesturestart', onGesture);
      el.removeEventListener('gesturechange', onGesture);
      el.removeEventListener('dblclick', onDblClick);
    };
  }, [gl]);

  useFrame((_, dt) => {
    if (!controls) return;
    const target = controls.target;
    const step = 1 - Math.exp(-Math.min(dt, 0.05) * SMOOTH);
    const dist0 = camera.position.distanceTo(target);
    if (dist0 < 1e-4) return;
    let moved = false;

    if (Math.abs(dolly.current) > 1e-5) {
      const d = dolly.current * step;
      dolly.current -= d;
      const min = controls.minDistance || MIN_DIST;
      const max = controls.maxDistance || MAX_DIST;
      const dist = clamp(dist0 * Math.exp(d), min, max);
      tmp.current.copy(camera.position).sub(target).multiplyScalar(dist / dist0).add(target);
      camera.position.copy(tmp.current);
      if (dist === min || dist === max) dolly.current = 0;
      moved = true;
    }

    if (Math.abs(pan.current) > 1e-5) {
      const p = pan.current * step;
      pan.current -= p;
      right.current.setFromMatrixColumn(camera.matrix, 0);
      tmp.current.copy(right.current).multiplyScalar(-p * dist0 * PAN_UNITS);
      camera.position.add(tmp.current);
      target.add(tmp.current);
      moved = true;
    }

    if (moved) controls.update();
  });

  return null;
}
