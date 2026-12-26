import { CENTER_X } from './landmarks';
import { PARAM_IDS } from '../params/schema';

/**
 * 程序化面部变形：对基础头模的每个顶点按参数权重做位移/缩放。
 * 所有参数取值 [-1, 1]，0 = 原始扫描形态。权重均基于“原始坐标”(y0/z0/au0) 计算，
 * 以免参数之间因遍历顺序相互影响。
 */

const sstep = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const g = (x: number, c: number, s: number) => Math.exp(-0.5 * ((x - c) / s) ** 2);

export function countNonZero(params: Record<string, number>): number {
  let n = 0;
  for (const id of PARAM_IDS) if (params[id]) n++;
  return n;
}

export function deformPositions(
  base: Float32Array,
  P: Record<string, number>,
  out?: Float32Array,
): Float32Array {
  const dst = out && out.length === base.length ? out : new Float32Array(base.length);
  const CX = CENTER_X;

  for (let i = 0; i < base.length; i += 3) {
    let x = base[i];
    let y = base[i + 1];
    let z = base[i + 2];

    const y0 = y;
    const z0 = z;
    const u0 = x - CX;
    const au0 = Math.abs(u0);

    // ───────────── 脸型 · 骨骼 ─────────────
    let p = P.faceWidth;
    if (p) {
      const m = sstep(y0, -0.4, 2.4) * (1 - sstep(y0, 3.2, 3.9));
      x = CX + (x - CX) * (1 + 0.1 * p * m);
    }

    p = P.cheekboneWidth;
    if (p) {
      const m = sstep(au0, 0.25, 0.8) * g(y0, 1.25, 0.4) * sstep(z0, 0.2, 1.0);
      x = CX + (x - CX) * (1 + 0.16 * p * m);
    }

    p = P.cheekboneRound;
    if (p) {
      const m = g(y0, 1.15, 0.36) * g(au0, 0.82, 0.36) * sstep(z0, 1.1, 1.8);
      z += 0.22 * p * m;
      y += 0.05 * p * m;
    }

    p = P.jawWidth;
    if (p) {
      const m = g(y0, -0.1, 0.45) * sstep(au0, 0.45, 0.9) * sstep(z0, -0.4, 0.6);
      x = CX + (x - CX) * (1 + 0.15 * p * m);
    }

    p = P.jawAngle;
    if (p) {
      const m = g(y0, -0.05, 0.3) * g(au0, 0.95, 0.32) * sstep(z0, -0.2, 0.8);
      x = CX + (x - CX) * (1 + 0.2 * p * m);
    }

    p = P.chinWidth;
    if (p) {
      const m = g(y0, -0.3, 0.3) * g(au0, 0.3, 0.25) * sstep(z0, 0.6, 1.4);
      x = CX + (x - CX) * (1 + 0.3 * p * m);
    }

    p = P.chinLength;
    if (p) {
      const m = g(y0, -0.4, 0.3) * g(au0, 0, 0.55) * sstep(z0, 0.6, 1.4);
      y -= 0.3 * p * m;
    }

    p = P.chinProject;
    if (p) {
      const m = g(y0, -0.35, 0.32) * g(au0, 0.05, 0.4) * sstep(z0, 1.2, 1.9);
      z += 0.28 * p * m;
    }

    p = P.foreheadWidth;
    if (p) {
      const m = g(y0, 2.9, 0.55) * sstep(au0, 0.3, 0.8);
      x = CX + (x - CX) * (1 + 0.14 * p * m);
    }

    p = P.foreheadHeight;
    if (p) {
      const m = sstep(y0, 2.2, 3.4) * g(au0, 0, 1.3);
      y += 0.22 * p * m;
    }

    p = P.midfaceLength;
    if (p) {
      const m = sstep(y0, 0.5, 0.95) * (1 - sstep(y0, 1.9, 2.4));
      y += 0.22 * p * m;
    }

    // ───────────── 眉眼 ─────────────
    p = P.browRidge;
    if (p) {
      const m = g(y0, 1.98, 0.14) * g(au0, 0.55, 0.42) * sstep(z0, 1.3, 1.8);
      z += 0.15 * p * m;
      y -= 0.02 * p * m;
    }

    p = P.browArch;
    if (p) {
      const m = g(y0, 2.0, 0.15) * g(au0, 0.95, 0.28) * sstep(z0, 1.4, 1.8);
      y += 0.11 * p * m;
    }

    p = P.eyeSocket;
    if (p) {
      const m = g(y0, 1.72, 0.28) * g(au0, 0.62, 0.34) * sstep(z0, 1.4, 1.9);
      z -= 0.15 * p * m;
    }

    p = P.eyeSpacing;
    if (p) {
      const m =
        g(y0, 1.7, 0.2) *
        sstep(au0, 0.12, 0.45) *
        (1 - sstep(au0, 1.4, 1.9)) *
        sstep(z0, 1.2, 1.8);
      x = CX + (x - CX) * (1 + 0.11 * p * m);
    }

    p = P.eyeSize;
    if (p) {
      const side = u0 >= 0 ? 1 : -1;
      const ecx = CX + side * 0.62;
      const m = g(au0, 0.62, 0.26) * g(y0, 1.7, 0.16) * sstep(z0, 1.4, 1.85);
      const k = 1 + 0.2 * p * m;
      x = ecx + (x - ecx) * k;
      y = 1.7 + (y - 1.7) * k;
    }

    p = P.eyeOpen;
    if (p) {
      const m = g(au0, 0.62, 0.24) * g(y0, 1.7, 0.13) * sstep(z0, 1.4, 1.85);
      y = 1.7 + (y - 1.7) * (1 + 0.28 * p * m);
    }

    p = P.eyeTilt;
    if (p) {
      const m = g(au0, 0.95, 0.26) * g(y0, 1.7, 0.2) * sstep(z0, 1.4, 1.8);
      y += 0.14 * p * m;
    }

    // ───────────── 鼻 ─────────────
    p = P.noseBridge;
    if (p) {
      const m = g(y0, 1.55, 0.3) * g(au0, 0, 0.2) * sstep(z0, 1.6, 2.1);
      z += 0.2 * p * m;
    }

    p = P.noseWidth;
    if (p) {
      const m =
        g(y0, 0.98, 0.16) *
        sstep(au0, 0.06, 0.25) *
        (1 - sstep(au0, 0.45, 0.8)) *
        sstep(z0, 1.7, 2.05);
      x = CX + (x - CX) * (1 + 0.25 * p * m);
    }

    p = P.noseTip;
    if (p) {
      const m = g(y0, 1.0, 0.16) * g(au0, 0, 0.22) * sstep(z0, 1.8, 2.15);
      z += 0.22 * p * m;
      y += 0.12 * p * m;
    }

    p = P.noseLength;
    if (p) {
      const m = g(y0, 1.1, 0.25) * g(au0, 0, 0.3) * sstep(z0, 1.5, 1.95);
      y -= 0.2 * p * m;
    }

    // ───────────── 口唇 ─────────────
    p = P.lipFull;
    if (p) {
      const m = g(y0, 0.42, 0.15) * g(au0, 0, 0.38) * sstep(z0, 1.75, 2.05);
      y = 0.42 + (y - 0.42) * (1 + 0.35 * p * m);
      z += 0.08 * p * m;
    }

    p = P.mouthWidth;
    if (p) {
      const m = g(y0, 0.42, 0.14) * g(au0, 0.3, 0.28) * sstep(z0, 1.75, 2.05);
      x = CX + (x - CX) * (1 + 0.22 * p * m);
    }

    p = P.mouthCorner;
    if (p) {
      const m = g(y0, 0.42, 0.11) * g(au0, 0.52, 0.15) * sstep(z0, 1.75, 2.05);
      y += 0.12 * p * m;
    }

    dst[i] = x;
    dst[i + 1] = y;
    dst[i + 2] = z;
  }

  return dst;
}
