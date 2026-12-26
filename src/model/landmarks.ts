/**
 * 模型坐标标定值（基于 LeePerrySmith 头模实测：单位 = 模型单位，Y 向上，+Z 为面部朝向）
 * 对称轴与五官高度来自顶点/UV 贴图联合测量，用于变形权重、妆容着色与比例标尺。
 */
export const LM = {
  axisX: -0.06,

  topY: 4.0,
  hairlineY: 2.95,
  browRidgeY: 1.98,
  browY: 1.95,
  eyeY: 1.7,
  eyeX: 0.62,
  noseTipY: 1.02,
  noseBaseY: 0.78,
  mouthY: 0.42,
  chinY: -0.55,
  earY: 1.43,
  faceHalfWidth: 1.4,

  frontZ: 2.59,
  rulerZ: 2.75,
} as const;

export const CENTER_X = LM.axisX;
