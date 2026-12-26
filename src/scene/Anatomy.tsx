import * as THREE from 'three';
import { useStore } from '../state/store';
import { CENTER_X } from '../model/landmarks';

const CX = CENTER_X;

type Shape = {
  p: [number, number, number];
  s: [number, number, number];
  r?: [number, number, number];
};

const SKULL_PARTS: Shape[] = [
  { p: [CX, 2.6, -0.15], s: [1.06, 1.16, 1.26] }, // 脑颅
  { p: [CX, 1.05, 1.35], s: [0.76, 0.62, 0.72] }, // 上颌 · 面颅
  { p: [CX + 0.86, 1.28, 1.0], s: [0.55, 0.16, 0.42] }, // 颧弓
  { p: [CX - 0.86, 1.28, 1.0], s: [0.55, 0.16, 0.42] },
  { p: [CX, -0.28, 1.02], s: [0.82, 0.4, 0.86] }, // 下颌骨
];

const SKULL_HOLES: Shape[] = [
  { p: [CX + 0.62, 1.7, 1.86], s: [0.27, 0.26, 0.2] }, // 眼眶
  { p: [CX - 0.62, 1.7, 1.86], s: [0.27, 0.26, 0.2] },
  { p: [CX, 1.0, 2.26], s: [0.16, 0.24, 0.16] }, // 梨状孔（鼻腔）
];

type Muscle = {
  p: [number, number, number];
  s: [number, number, number];
  r?: [number, number, number];
  torus?: [number, number];
};

const MUSCLES: Muscle[] = [
  // 额肌（左右）
  { p: [CX + 0.42, 2.62, 2.0], s: [0.4, 0.5, 0.12] },
  { p: [CX - 0.42, 2.62, 2.0], s: [0.4, 0.5, 0.12] },
  // 眼轮匝肌
  { p: [CX + 0.64, 1.7, 1.93], s: [1, 1, 1], torus: [0.3, 0.09] },
  { p: [CX - 0.64, 1.7, 1.93], s: [1, 1, 1], torus: [0.3, 0.09] },
  // 颧大肌（斜向嘴角）
  { p: [CX + 0.72, 0.95, 1.88], s: [0.1, 0.34, 0.12], r: [0, 0, -0.5] },
  { p: [CX - 0.72, 0.95, 1.88], s: [0.1, 0.34, 0.12], r: [0, 0, 0.5] },
  // 咬肌
  { p: [CX + 1.05, 0.15, 1.15], s: [0.17, 0.5, 0.33], r: [0, 0, 0.08] },
  { p: [CX - 1.05, 0.15, 1.15], s: [0.17, 0.5, 0.33], r: [0, 0, -0.08] },
  // 颞肌
  { p: [CX + 1.06, 2.4, 0.55], s: [0.17, 0.55, 0.44] },
  { p: [CX - 1.06, 2.4, 0.55], s: [0.17, 0.55, 0.44] },
  // 口轮匝肌
  { p: [CX, 0.42, 2.13], s: [1, 0.72, 1], torus: [0.28, 0.09] },
];

const boneMat = new THREE.MeshStandardMaterial({
  color: '#e3d8c2',
  roughness: 0.75,
  metalness: 0,
  transparent: true,
  opacity: 0.95,
  depthWrite: false,
});
const holeMat = new THREE.MeshBasicMaterial({ color: '#26221d' });
const muscleMat = new THREE.MeshStandardMaterial({
  color: '#c0564f',
  roughness: 0.55,
  transparent: true,
  opacity: 0.82,
  depthWrite: false,
  emissive: new THREE.Color('#3a1210'),
  emissiveIntensity: 0.5,
});

export function Anatomy() {
  const showBones = useStore((s) => s.showBones);
  const showMuscles = useStore((s) => s.showMuscles);

  return (
    <group>
      {showBones && (
        <group renderOrder={2}>
          {SKULL_PARTS.map((sh, i) => (
            <mesh key={`s${i}`} position={sh.p} scale={sh.s} rotation={sh.r} material={boneMat}>
              <sphereGeometry args={[1, 28, 20]} />
            </mesh>
          ))}
          {SKULL_HOLES.map((sh, i) => (
            <mesh key={`h${i}`} position={sh.p} scale={sh.s} material={holeMat}>
              <sphereGeometry args={[1, 20, 14]} />
            </mesh>
          ))}
        </group>
      )}
      {showMuscles && (
        <group renderOrder={3}>
          {MUSCLES.map((m, i) =>
            m.torus ? (
              <mesh key={`m${i}`} position={m.p} scale={m.s} rotation={m.r} material={muscleMat}>
                <torusGeometry args={[m.torus[0], m.torus[1], 14, 40]} />
              </mesh>
            ) : (
              <mesh key={`m${i}`} position={m.p} scale={m.s} rotation={m.r} material={muscleMat}>
                <sphereGeometry args={[1, 22, 16]} />
              </mesh>
            ),
          )}
        </group>
      )}
    </group>
  );
}
