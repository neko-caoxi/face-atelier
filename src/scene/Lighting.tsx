import { useStore, LightPreset } from '../state/store';

type LightCfg = { pos: [number, number, number]; intensity: number; color: string };

const PRESETS: Record<
  LightPreset,
  { key: LightCfg; fill: LightCfg; rim: LightCfg; amb: number }
> = {
  studio: {
    key: { pos: [4.5, 5.5, 8], intensity: 2.2, color: '#fff1e0' },
    fill: { pos: [-7, 1.5, 5], intensity: 0.55, color: '#d6ddff' },
    rim: { pos: [-3, 5, -7], intensity: 1.8, color: '#ffffff' },
    amb: 0.22,
  },
  natural: {
    key: { pos: [3, 7, 6], intensity: 1.6, color: '#fff3e2' },
    fill: { pos: [-6, 3, 4], intensity: 0.85, color: '#ffe9d2' },
    rim: { pos: [1, 4, -8], intensity: 0.85, color: '#dfe9ff' },
    amb: 0.5,
  },
  dramatic: {
    key: { pos: [8, 4, 3.5], intensity: 2.9, color: '#ffe6c8' },
    fill: { pos: [-8, 0, 2], intensity: 0.12, color: '#5a6cff' },
    rim: { pos: [-3, 5, -6], intensity: 2.4, color: '#bfd4ff' },
    amb: 0.06,
  },
};

export const ENV_INTENSITY: Record<LightPreset, number> = {
  studio: 0.5,
  natural: 0.7,
  dramatic: 0.15,
};

export function Lighting() {
  const preset = useStore((s) => s.light);
  const cfg = PRESETS[preset];

  return (
    <group>
      <ambientLight intensity={cfg.amb} />
      <directionalLight
        position={cfg.key.pos}
        intensity={cfg.key.intensity}
        color={cfg.key.color}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={6}
        shadow-camera-bottom={-5}
        shadow-camera-near={1}
        shadow-camera-far={40}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      <directionalLight position={cfg.fill.pos} intensity={cfg.fill.intensity} color={cfg.fill.color} />
      <directionalLight position={cfg.rim.pos} intensity={cfg.rim.intensity} color={cfg.rim.color} />
    </group>
  );
}
