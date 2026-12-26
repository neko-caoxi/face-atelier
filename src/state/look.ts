export type Look = {
  tan: number; // 肤色深浅 -1(白皙) .. 1(深棕)
  rosy: number; // 血色 -1(苍白) .. 1(红润)
  gloss: number; // 光泽/油光 -1(哑光) .. 1(水光)
  texture: number; // 肤质纹理 -1(柔化) .. 1(粗糙)

  blushAmt: number;
  blushColor: string;
  lipAmt: number;
  lipColor: string;
  eyeshadowAmt: number;
  eyeshadowColor: string;
  browAmt: number;
  contourAmt: number;

  hairShow: boolean;
  hairLength: number; // -1 超短 .. 1 长
  hairVolume: number; // -1 贴头皮 .. 1 蓬松
  bangs: number; // 0 无刘海 .. 1 齐刘海
  hairColor: string;
};

export const DEFAULT_LOOK: Look = {
  tan: 0,
  rosy: 0,
  gloss: 0,
  texture: 0,
  blushAmt: 0,
  blushColor: '#d96a70',
  lipAmt: 0,
  lipColor: '#b03a4a',
  eyeshadowAmt: 0,
  eyeshadowColor: '#8a5f6d',
  browAmt: 0,
  contourAmt: 0,
  hairShow: false,
  hairLength: -0.65,
  hairVolume: 0,
  bangs: 0,
  hairColor: '#241b17',
};

export const SKIN_PRESETS: { name: string; tan: number; rosy: number }[] = [
  { name: '白皙', tan: -0.75, rosy: 0.25 },
  { name: '自然', tan: 0, rosy: 0 },
  { name: '暖调', tan: 0.25, rosy: 0.15 },
  { name: '小麦', tan: 0.7, rosy: -0.05 },
  { name: '深棕', tan: 1, rosy: -0.1 },
];

export const LIP_COLORS: { name: string; color: string }[] = [
  { name: '豆沙', color: '#a05c5c' },
  { name: '正红', color: '#b02a3a' },
  { name: '莓果', color: '#8e2f55' },
  { name: '橘棕', color: '#b4562e' },
  { name: '裸粉', color: '#c98080' },
];

export const HAIR_COLORS: { name: string; color: string }[] = [
  { name: '乌黑', color: '#18161a' },
  { name: '深棕', color: '#3a2418' },
  { name: '栗棕', color: '#5d3320' },
  { name: '亚麻', color: '#8a6a45' },
  { name: '酒红', color: '#5a1f2a' },
  { name: '银灰', color: '#9a9aa0' },
];
