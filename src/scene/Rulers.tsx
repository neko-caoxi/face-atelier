import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { LM } from '../model/landmarks';
import { useStore } from '../state/store';

const CX = LM.axisX;
const Z = LM.rulerZ;

const THIRD_LINES: { y: number; label: string }[] = [
  { y: LM.hairlineY, label: '发际 · 上停顶' },
  { y: LM.browY, label: '眉 · 上/中停界' },
  { y: LM.noseBaseY, label: '鼻底 · 中/下停界' },
  { y: LM.chinY, label: '下巴 · 下停底' },
];

const FIVE_EYES = [-1.4, -0.84, -0.28, 0.28, 0.84, 1.4];

const labelStyle: React.CSSProperties = {
  pointerEvents: 'none',
  whiteSpace: 'nowrap',
  fontSize: 10,
  letterSpacing: '0.02em',
  color: '#9fe8dc',
  background: 'rgba(10,14,16,0.55)',
  padding: '1px 5px',
  borderRadius: 4,
  border: '1px solid rgba(127,227,210,0.25)',
  transform: 'translate(0,-50%)',
};

export function Rulers() {
  const show = useStore((s) => s.showRulers);

  const geometry = useMemo(() => {
    const pts: number[] = [];
    // 中轴线
    pts.push(CX, 4.25, Z, CX, -1.0, Z);
    // 三停水平线
    for (const l of THIRD_LINES) pts.push(CX - 1.7, l.y, Z, CX + 1.7, l.y, Z);
    // 五眼竖线
    for (const dx of FIVE_EYES) pts.push(CX + dx, 2.4, Z, CX + dx, 1.0, Z);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  if (!show) return null;

  return (
    <group>
      <lineSegments geometry={geometry} renderOrder={10}>
        <lineBasicMaterial color="#7fe3d2" transparent opacity={0.8} depthTest={false} />
      </lineSegments>
      {THIRD_LINES.map((l) => (
        <Html key={l.label} position={[CX + 1.78, l.y, Z]} style={labelStyle} zIndexRange={[10, 0]}>
          {l.label}
        </Html>
      ))}
      <Html position={[CX, 4.38, Z]} style={{ ...labelStyle, transform: 'translate(-50%,-50%)' }} zIndexRange={[10, 0]}>
        三停 · 五眼
      </Html>
    </group>
  );
}
