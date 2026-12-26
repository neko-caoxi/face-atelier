import * as THREE from 'three';
import { CENTER_X } from './landmarks';

const sstep = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * 程序化发型壳：贴合头部椭球 + 垂直垂落。
 * length: -1 超短 .. 1 及肩长发；volume: -1 贴头皮 .. 1 蓬松；bangs: 0 无刘海 .. 1 齐刘海
 */
export function buildHairGeometry(length: number, volume: number, bangs: number): THREE.BufferGeometry {
  const TH = 144;
  const TV = 32;
  const FRONT_SEG = 0.55;

  const cx = CENTER_X;
  const cy = 1.85;
  const cz = -0.1;
  const V = 1 + 0.06 * volume;
  const rx = 1.74 * V;
  const ry = 2.36;
  const rzF = 2.86 * V;
  const rzB = 2.2 * V;

  const frontPhi = 1.09;
  const backPhi = 1.62;
  const baseDrop = 0.05 + Math.pow((length + 1) / 2, 1.5) * 3.0;

  // 水平截面用超椭圆（指数 2.6），正面更“方”，贴合额头弧度
  const EXP = 2 / 3.3;
  const ell = (theta: number, phi: number): [number, number, number] => {
    const st = Math.sin(theta);
    const ct = Math.cos(theta);
    const sp = Math.sin(phi);
    const sx = Math.sign(st) * Math.pow(Math.abs(st), EXP);
    const sct = Math.sign(ct) * Math.pow(Math.abs(ct), EXP);
    const rz = ct >= 0 ? rzF : rzB;
    return [cx + rx * sp * sx, cy + ry * Math.cos(phi), cz + rz * sp * sct];
  };

  // 发际线高度随方位角变化：0 = 正面中轴，π = 后脑（弧度 → 椭球极角）
  const KNOTS: [number, number][] = [
    [0, 1.12],
    [0.3, 1.15],
    [0.55, 1.27],
    [0.8, 1.43],
    [1.05, 1.52],
    [1.32, 1.56],
    [1.571, 1.57],
    [2.2, 1.6],
    [Math.PI, 1.66],
  ];
  const phiAtAngle = (a: number) => {
    for (let k = 0; k < KNOTS.length - 1; k++) {
      const [a0, p0] = KNOTS[k];
      const [a1, p1] = KNOTS[k + 1];
      if (a <= a1) return p0 + (p1 - p0) * sstep(a, a0, a1);
    }
    return KNOTS[KNOTS.length - 1][1];
  };

  const symAngle = (theta: number) => (theta <= Math.PI ? theta : Math.PI * 2 - theta);

  const phiMaxAt = (theta: number) => {
    const a = symAngle(theta);
    let base = phiAtAngle(a);
    if (bangs > 0) {
      const bm = 1 - sstep(a, 0.85, 1.25);
      base += Math.max(0, 1.41 - base) * bangs * bm;
    }
    return base;
  };

  const dropAt = (theta: number) => {
    const a = symAngle(theta);
    const fm = 1 - sstep(a, 0.8, 1.2);
    const frontDrop = 0.08 + bangs * (Math.min(baseDrop, 0.16) - 0.08);
    return baseDrop * (1 - fm) + frontDrop * fm;
  };

  const cols = TH + 1;
  const rows = TV + 1;
  const positions = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);

  for (let i = 0; i < cols; i++) {
    const theta = (i / TH) * Math.PI * 2;
    const phiMax = phiMaxAt(theta);
    const dropLen = dropAt(theta);
    const [ex, ey, ez] = ell(theta, phiMax);

    for (let j = 0; j < rows; j++) {
      const t = j / TV;
      let px: number, py: number, pz: number;
      if (t <= FRONT_SEG) {
        const phi = phiMax * (t / FRONT_SEG);
        [px, py, pz] = ell(theta, phi);
      } else {
        const t2 = (t - FRONT_SEG) / (1 - FRONT_SEG);
        const out = t2 * (0.1 + 0.035 * volume);
        px = ex + (ex - cx) * out;
        pz = ez + (ez - cz) * out;
        py = ey - dropLen * t2;
      }
      const k = (i * rows + j) * 3;
      positions[k] = px;
      positions[k + 1] = py;
      positions[k + 2] = pz;
      const q = (i * rows + j) * 2;
      uvs[q] = i / TH;
      uvs[q + 1] = t;
    }
  }

  const indices = new Uint32Array(TH * TV * 6);
  let n = 0;
  for (let i = 0; i < TH; i++) {
    for (let j = 0; j < TV; j++) {
      const a = i * rows + j;
      const b = (i + 1) * rows + j;
      const c = i * rows + j + 1;
      const d = (i + 1) * rows + j + 1;
      indices[n++] = a;
      indices[n++] = b;
      indices[n++] = c;
      indices[n++] = b;
      indices[n++] = d;
      indices[n++] = c;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}
