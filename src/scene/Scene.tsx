import { Suspense, useEffect } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, useProgress } from '@react-three/drei';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ENV_INTENSITY, Lighting } from './Lighting';
import { CAM_POS, CameraRig } from './CameraRig';
import { Head } from './Head';
import { Hair } from './Hair';
import { Anatomy } from './Anatomy';
import { Rulers } from './Rulers';
import { TrackpadControls } from './TrackpadControls';
import { useStore } from '../state/store';

const IS_COARSE = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

function Env() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const light = useStore((s) => s.light);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const rt = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = rt.texture;
    return () => {
      scene.environment = null;
      rt.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  useEffect(() => {
    scene.environmentIntensity = ENV_INTENSITY[light];
  }, [scene, light]);

  return null;
}

function LoadingOverlay() {
  const { progress } = useProgress();
  if (progress >= 100) return null;
  return (
    <div className="loading-overlay">
      <div className="loader">载入头模 {progress.toFixed(0)}%</div>
    </div>
  );
}

export function Scene() {
  return (
    <div className="scene-wrap">
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ fov: 30, near: 0.1, far: 120, position: CAM_POS.threeQuarter }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#101114']} />
        <Env />
        <Lighting />
        <Suspense fallback={null}>
          <Head />
          <Hair />
          <Anatomy />
          <Rulers />
        </Suspense>
        <OrbitControls
          makeDefault
          target={[0, 1.45, 0]}
          enableDamping
          dampingFactor={0.09}
          rotateSpeed={0.75}
          enableZoom={IS_COARSE}
          minDistance={4.5}
          maxDistance={30}
          minPolarAngle={0.35}
          maxPolarAngle={2.0}
        />
        <TrackpadControls />
        <CameraRig />
      </Canvas>
      <LoadingOverlay />
    </div>
  );
}
