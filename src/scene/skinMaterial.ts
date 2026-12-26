import * as THREE from 'three';
import type { Look } from '../state/look';

export type SkinUniforms = {
  uTan: { value: number };
  uRosy: { value: number };
  uBlushColor: { value: THREE.Color };
  uBlushAmt: { value: number };
  uLipColor: { value: THREE.Color };
  uLipAmt: { value: number };
  uEyeColor: { value: THREE.Color };
  uEyeAmt: { value: number };
  uBrowAmt: { value: number };
  uContour: { value: number };
};

const FRAGMENT_UNIFORMS = /* glsl */ `
  varying vec3 vMp;
  uniform float uTan;
  uniform float uRosy;
  uniform vec3 uBlushColor;
  uniform float uBlushAmt;
  uniform vec3 uLipColor;
  uniform float uLipAmt;
  uniform vec3 uEyeColor;
  uniform float uEyeAmt;
  uniform float uBrowAmt;
  uniform float uContour;
`;

const FRAGMENT_LOOK = /* glsl */ `
  #include <color_fragment>
  {
    vec3 mp = vMp;
    float su = abs(mp.x + 0.06);
    float sy = mp.y;
    float sz = mp.z;

    // 肤色（深浅）：-1 提亮偏冷白，+1 压暗偏棕
    float t = clamp(uTan * 0.5 + 0.5, 0.0, 1.0);
    vec3 tint = mix(vec3(1.16, 1.12, 1.07), vec3(0.58, 0.42, 0.33), t);
    diffuseColor.rgb *= tint;

    // 血色：红润 ↔ 苍白
    diffuseColor.rgb *= vec3(1.0, 1.0 - 0.10 * uRosy, 1.0 - 0.12 * uRosy);

    // 腮红（双颊）
    float bmask = exp(-(pow((su - 0.82) / 0.30, 2.0) + pow((sy - 1.02) / 0.26, 2.0))) * smoothstep(1.0, 1.6, sz);
    diffuseColor.rgb = mix(diffuseColor.rgb, uBlushColor, clamp(bmask * uBlushAmt * 0.55, 0.0, 1.0));

    // 唇色
    float lmask = (1.0 - smoothstep(0.36, 0.6, su))
                * smoothstep(0.10, 0.26, sy)
                * (1.0 - smoothstep(0.62, 0.78, sy))
                * smoothstep(1.7, 1.95, sz);
    diffuseColor.rgb = mix(diffuseColor.rgb, uLipColor, clamp(lmask * uLipAmt, 0.0, 1.0));

    // 眼影（上眼睑周围）
    float emask = exp(-(pow((su - 0.66) / 0.28, 2.0) + pow((sy - 1.83) / 0.17, 2.0))) * smoothstep(1.3, 1.7, sz);
    diffuseColor.rgb = mix(diffuseColor.rgb, uEyeColor, clamp(emask * uEyeAmt * 0.7, 0.0, 1.0));

    // 眉毛加深
    float brmask = smoothstep(1.74, 1.86, sy) * (1.0 - smoothstep(2.06, 2.2, sy))
                 * smoothstep(0.2, 0.4, su) * (1.0 - smoothstep(0.95, 1.15, su))
                 * smoothstep(1.4, 1.7, sz);
    diffuseColor.rgb *= mix(1.0, 0.42, clamp(brmask * uBrowAmt, 0.0, 1.0));

    // 修容（面颊外侧、下颌）
    float cmask = exp(-(pow((su - 1.15) / 0.28, 2.0) + pow((sy - 0.5) / 0.55, 2.0))) * smoothstep(0.6, 1.3, sz);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.76, 0.67, 0.6), clamp(cmask * uContour, 0.0, 1.0));
  }
`;

export function createSkinMaterial(map: THREE.Texture, normalMap: THREE.Texture): THREE.MeshPhysicalMaterial {
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const mat = new THREE.MeshPhysicalMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughness: 0.62,
    metalness: 0,
    sheen: 0.25,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color('#ffd9cf'),
  });

  const uniforms: SkinUniforms = {
    uTan: { value: 0 },
    uRosy: { value: 0 },
    uBlushColor: { value: new THREE.Color('#d96a70') },
    uBlushAmt: { value: 0 },
    uLipColor: { value: new THREE.Color('#b03a4a') },
    uLipAmt: { value: 0 },
    uEyeColor: { value: new THREE.Color('#8a5f6d') },
    uEyeAmt: { value: 0 },
    uBrowAmt: { value: 0 },
    uContour: { value: 0 },
  };
  mat.userData.u = uniforms;

  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = 'varying vec3 vMp;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n  vMp = transformed;',
    );
    shader.fragmentShader =
      FRAGMENT_UNIFORMS +
      '\n' +
      shader.fragmentShader.replace('#include <color_fragment>', FRAGMENT_LOOK);
  };
  mat.customProgramCacheKey = () => 'face-atelier-skin-v1';

  return mat;
}

export function applyLookToSkin(mat: THREE.MeshPhysicalMaterial, look: Look) {
  const u = mat.userData.u as SkinUniforms | undefined;
  if (!u) return;
  u.uTan.value = look.tan;
  u.uRosy.value = look.rosy;
  u.uBlushColor.value.set(look.blushColor);
  u.uBlushAmt.value = look.blushAmt;
  u.uLipColor.value.set(look.lipColor);
  u.uLipAmt.value = look.lipAmt;
  u.uEyeColor.value.set(look.eyeshadowColor);
  u.uEyeAmt.value = look.eyeshadowAmt;
  u.uBrowAmt.value = look.browAmt;
  u.uContour.value = look.contourAmt;

  mat.roughness = 0.62 - 0.28 * look.gloss;
  const ns = 0.8 + 0.5 * look.texture;
  mat.normalScale.set(ns, ns);
}
