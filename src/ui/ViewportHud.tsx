import { useStore } from '../state/store';
import { FEATURES, computeFeature } from '../features/features';

export function ViewportHud() {
  const showRulers = useStore((s) => s.showRulers);
  const showBones = useStore((s) => s.showBones);
  const showMuscles = useStore((s) => s.showMuscles);
  const toggle = useStore((s) => s.toggle);
  const params = useStore((s) => s.params);

  return (
    <>
      <div className="hud top-right">
        <button className={`hud-chip ${showRulers ? 'on' : ''}`} onClick={() => toggle('showRulers')}>
          三停五眼
        </button>
        <button className={`hud-chip ${showBones ? 'on' : ''}`} onClick={() => toggle('showBones')}>
          骨骼层
        </button>
        <button className={`hud-chip ${showMuscles ? 'on' : ''}`} onClick={() => toggle('showMuscles')}>
          肌肉层
        </button>
      </div>

      <div className="hud bottom-left">
        <div className="feat-title">派生读数 <span>由结构参数计算</span></div>
        {FEATURES.map((f) => {
          const v = computeFeature(params, f);
          return (
            <div key={f.id} className="feat" title={f.desc}>
              <span className="feat-name">{f.label}</span>
              <div className="feat-bar">
                <div className="feat-mid" />
                <div
                  className={`feat-fill ${v >= 0 ? 'pos' : 'neg'}`}
                  style={{
                    width: `${Math.abs(v) * 50}%`,
                    left: v >= 0 ? '50%' : undefined,
                    right: v < 0 ? '50%' : undefined,
                  }}
                />
              </div>
              <span className="feat-val">{v > 0 ? `+${Math.round(v * 100)}` : Math.round(v * 100)}</span>
            </div>
          );
        })}
      </div>

      <div className="hud bottom-right">拖拽旋转 · 双指/滚轮缩放 · 双指横滑或右键平移 · 双击复位</div>
      <div className="hud top-left">头模：Infinite 3D Head Scan · Lee Perry-Smith（CC BY 3.0）</div>
    </>
  );
}
