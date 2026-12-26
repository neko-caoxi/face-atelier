/**
 * 派生指标（L2）：由结构参数线性组合得到的经验性读数，取值 [-1, 1]（UI 显示为 -100..100）。
 * 这些权重是研究台的可调假设，不是临床/审美定论 —— 请把它们当作可修改的操作性定义。
 */
export type FeatureDef = {
  id: string;
  label: string;
  low: string;
  high: string;
  weights: Record<string, number>;
  desc: string;
};

export const FEATURES: FeatureDef[] = [
  {
    id: 'neoteny',
    label: '幼态感',
    low: '成熟',
    high: '幼态',
    weights: {
      eyeSize: 0.22,
      lipFull: 0.2,
      foreheadWidth: 0.15,
      foreheadHeight: 0.12,
      chinLength: -0.15,
      faceWidth: 0.12,
      eyeOpen: 0.12,
      eyeSocket: -0.1,
      midfaceLength: -0.1,
      noseLength: -0.06,
    },
    desc: '大眼、短下巴、饱满额头、短面中传统上被视为幼态特征 (baby schema)。',
  },
  {
    id: 'sharpness',
    label: '锐度',
    low: '柔和',
    high: '锐利',
    weights: {
      cheekboneRound: 0.24,
      jawAngle: 0.24,
      browRidge: 0.18,
      eyeSocket: 0.14,
      noseBridge: 0.14,
      eyeTilt: 0.1,
      jawWidth: 0.08,
      lipFull: -0.1,
    },
    desc: '骨性转折越突出（颧骨、下颌角、眉弓、眼窝）→ 线条越硬、越锐利。',
  },
  {
    id: 'elongation',
    label: '长脸度',
    low: '短宽',
    high: '长',
    weights: {
      midfaceLength: 0.32,
      noseLength: 0.26,
      chinLength: 0.22,
      foreheadHeight: 0.16,
      faceWidth: -0.12,
      jawWidth: -0.1,
      cheekboneWidth: -0.08,
    },
    desc: '中下面部纵向拉长、同时横向收窄 → 长脸度上升。',
  },
  {
    id: 'openness',
    label: '亲和度',
    low: '疏离',
    high: '亲和',
    weights: {
      eyeTilt: -0.22,
      mouthCorner: 0.22,
      eyeSize: 0.15,
      eyeOpen: 0.12,
      lipFull: 0.12,
      eyeSpacing: 0.1,
      noseBridge: -0.08,
      browArch: -0.06,
      eyeSocket: -0.08,
    },
    desc: '上扬眼尾、挑眉、高鼻、深眼窝倾向疏离感；圆眼、上扬嘴角、厚唇倾向亲和。',
  },
];

export function computeFeature(p: Record<string, number>, f: FeatureDef): number {
  let v = 0;
  for (const [k, w] of Object.entries(f.weights)) v += (p[k] ?? 0) * w;
  return Math.max(-1, Math.min(1, v));
}
