import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF, useTexture } from '@react-three/drei';
import { useStore } from '../state/store';
import { deformPositions } from '../model/deform';
import { applyLookToSkin, createSkinMaterial } from './skinMaterial';

const BASE = import.meta.env.BASE_URL;
const HEAD_URL = `${BASE}models/head/LeePerrySmith.glb`;

export function Head() {
  const gltf = useGLTF(HEAD_URL);
  const textures = useTexture({
    map: `${BASE}models/head/Map-COL.jpg`,
    normalMap: `${BASE}models/head/Infinite-Level_02_Tangent_SmoothUV.jpg`,
  });
  const params = useStore((s) => s.params);
  const look = useStore((s) => s.look);
  const xray = useStore((s) => s.showBones || s.showMuscles);

  const source = useMemo(() => {
    let g: THREE.BufferGeometry | null = null;
    gltf.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && !g) g = m.geometry;
    });
    if (!g) throw new Error('head mesh not found in glb');
    return (g as THREE.BufferGeometry).clone();
  }, [gltf]);

  const basePositions = useMemo(() => {
    const a = source.getAttribute('position') as THREE.BufferAttribute;
    return new Float32Array(a.array as Float32Array);
  }, [source]);

  useEffect(() => {
    const attr = source.getAttribute('position') as THREE.BufferAttribute;
    (attr.array as Float32Array).set(deformPositions(basePositions, params));
    attr.needsUpdate = true;
    source.computeVertexNormals();
    source.computeBoundingSphere();
  }, [source, basePositions, params]);

  const material = useMemo(
    () => createSkinMaterial(textures.map, textures.normalMap),
    [textures.map, textures.normalMap],
  );

  useEffect(() => {
    applyLookToSkin(material, look);
  }, [material, look]);

  useEffect(() => {
    material.transparent = xray;
    material.opacity = xray ? 0.2 : 1;
    material.depthWrite = !xray;
    material.needsUpdate = true;
  }, [material, xray]);

  useEffect(
    () => () => {
      source.dispose();
      material.dispose();
    },
    [source, material],
  );

  return <mesh geometry={source} material={material} castShadow receiveShadow frustumCulled={false} />;
}

useGLTF.preload(HEAD_URL);
