export type Scale = {
  id: string;
  left: string;
  right: string;
  desc: string;
};

export const SCALES: Scale[] = [
  { id: 'warmth', left: '清冷', right: '温婉', desc: '感知到的温度：距离、冷感 ↔ 亲和、柔暖' },
  { id: 'age', left: '幼态', right: '成熟', desc: '年龄质感：娃娃脸 ↔ 成熟沉稳' },
  { id: 'sharp', left: '柔和', right: '锐利', desc: '轮廓与线条的锋利程度' },
  { id: 'vivid', left: '内敛', right: '明艳', desc: '视觉能量：低调安静 ↔ 夺目张扬' },
  { id: 'force', left: '柔弱', right: '英气', desc: '气场力量：纤弱、想保护 ↔ 英气、有威势' },
  { id: 'refine', left: '自然', right: '精致', desc: '雕琢感：质朴随性 ↔ 精雕细琢' },
  { id: 'classic', left: '现代', right: '古典', desc: '时代气质：当下流行 ↔ 古典韵味' },
];

export const SCALE_VALUES = [-2, -1, 0, 1, 2];

export function emptyRatings(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of SCALES) out[s.id] = 0;
  return out;
}
