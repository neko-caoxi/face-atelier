import { useStore, CameraPreset, LightPreset } from '../state/store';

const CAMS: { id: CameraPreset; label: string }[] = [
  { id: 'front', label: '正面' },
  { id: 'threeQuarter', label: '45°' },
  { id: 'side', label: '侧面' },
  { id: 'back', label: '背面' },
];

const LIGHTS: { id: LightPreset; label: string }[] = [
  { id: 'studio', label: '影棚' },
  { id: 'natural', label: '自然' },
  { id: 'dramatic', label: '侧影' },
];

export function TopBar() {
  const camera = useStore((s) => s.camera);
  const setCamera = useStore((s) => s.setCamera);
  const light = useStore((s) => s.light);
  const setLight = useStore((s) => s.setLight);
  const randomize = useStore((s) => s.randomize);
  const resetParams = useStore((s) => s.resetParams);
  const resetLook = useStore((s) => s.resetLook);

  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark" />
        <span className="brand-name">Face Atelier</span>
        <span className="brand-sub">面相 · 气质研究台</span>
      </div>

      <div className="topbar-group">
        <span className="tb-label">视角</span>
        <div className="seg">
          {CAMS.map((c) => (
            <button key={c.id} className={camera === c.id ? 'on' : ''} onClick={() => setCamera(c.id)}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="topbar-group">
        <span className="tb-label">光</span>
        <div className="seg">
          {LIGHTS.map((l) => (
            <button key={l.id} className={light === l.id ? 'on' : ''} onClick={() => setLight(l.id)}>
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <div className="spacer" />

      <button className="tb-btn" onClick={randomize} title="对全部结构参数做一次随机扰动">
        随机
      </button>
      <button className="tb-btn" onClick={() => { resetParams(); resetLook(); }} title="结构参数与外观全部回到扫描原貌">
        全部复位
      </button>
    </header>
  );
}
