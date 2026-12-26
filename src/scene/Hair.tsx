import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useStore } from '../state/store';
import { buildHairGeometry } from '../model/hair';

const WHITE = new THREE.Color('#ffffff');

export function Hair() {
  const look = useStore((s) => s.look);
  const geo = useMemo(
    () => buildHairGeometry(look.hairLength, look.hairVolume, look.bangs),
    [look.hairLength, look.hairVolume, look.bangs],
  );
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        roughness: 0.72,
        metalness: 0.02,
        sheen: 0.08,
        sheenRoughness: 0.6,
        envMapIntensity: 0.08,
        side: THREE.DoubleSide,
      }),
    [],
  );

  useEffect(() => {
    mat.color.set(look.hairColor);
    mat.sheenColor.set(look.hairColor).lerp(WHITE, 0.35);
  }, [mat, look.hairColor]);

  useEffect(
    () => () => {
      geo.dispose();
    },
    [geo],
  );
  useEffect(() => () => mat.dispose(), [mat]);

  if (!look.hairShow) return null;
  return <mesh geometry={geo} material={mat} castShadow frustumCulled={false} />;
}
