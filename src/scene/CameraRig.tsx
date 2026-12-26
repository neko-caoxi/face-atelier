import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore, CameraPreset } from '../state/store';

export const CAM_POS: Record<CameraPreset, [number, number, number]> = {
  front: [0, 1.8, 14.2],
  threeQuarter: [6.2, 2.2, 12.4],
  side: [14.2, 1.9, 0.8],
  back: [0, 2.2, -14.2],
};

export const CAM_TARGET = new THREE.Vector3(0, 1.45, 0);

export function CameraRig() {
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls) as any;
  const preset = useStore((s) => s.camera);
  const nonce = useStore((s) => s.cameraNonce);
  const goal = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    goal.current = new THREE.Vector3(...CAM_POS[preset]);
  }, [preset, nonce]);

  useEffect(() => {
    if (!controls) return;
    const cancel = () => {
      goal.current = null;
    };
    controls.addEventListener('start', cancel);
    return () => controls.removeEventListener('start', cancel);
  }, [controls]);

  useFrame((_, dt) => {
    if (!goal.current || !controls) return;
    const k = 1 - Math.pow(0.0005, Math.min(dt, 0.1));
    camera.position.lerp(goal.current, k);
    controls.target.lerp(CAM_TARGET, k);
    controls.update();
    if (camera.position.distanceTo(goal.current) < 0.03) goal.current = null;
  });

  return null;
}
