import { GROUPS, PARAMS, PARAM_MAP } from '../params/schema';
import { useStore } from '../state/store';
import { Section, Slider, Swatches } from './controls';
import { HAIR_COLORS, LIP_COLORS, SKIN_PRESETS } from '../state/look';

const pct = (v: number) => `${Math.round(v * 100)}%`;

export function ParamsPanel() {
  const params = useStore((s) => s.params);
  const setParam = useStore((s) => s.setParam);
  const resetParam = useStore((s) => s.resetParam);
  const look = useStore((s) => s.look);
  const setLook = useStore((s) => s.setLook);

  return (
    <aside className="side left">
      <div className="side-intro">
        <div className="side-title">结构参数</div>
        <div className="side-hint">悬停查看解剖/相学注解 · 双击滑杆或点 ↺ 复位</div>
      </div>

      {GROUPS.map((g) => (
        <Section key={g.id} title={g.label} sub={`${PARAMS.filter((p) => p.group === g.id).length} 项`}>
          {PARAMS.filter((p) => p.group === g.id).map((p) => (
            <Slider
              key={p.id}
              label={p.label}
              value={params[p.id] ?? 0}
              onChange={(v) => setParam(p.id, v)}
              onReset={() => resetParam(p.id)}
              low={p.low}
              high={p.high}
              title={`${PARAM_MAP[p.id].anatomy} ｜ ${PARAM_MAP[p.id].xiang}\n${p.desc}`}
            />
          ))}
        </Section>
      ))}

      <Section title="肤色 · 肤质">
        <div className="preset-row">
          {SKIN_PRESETS.map((s) => (
            <button
              key={s.name}
              className={`chip ${Math.abs(look.tan - s.tan) < 0.03 && Math.abs(look.rosy - s.rosy) < 0.03 ? 'on' : ''}`}
              onClick={() => setLook({ tan: s.tan, rosy: s.rosy })}
            >
              {s.name}
            </button>
          ))}
        </div>
        <Slider label="肤色深浅" value={look.tan} low="白皙" high="深棕" onChange={(v) => setLook({ tan: v })} onReset={() => setLook({ tan: 0, rosy: 0 })} />
        <Slider label="血色" value={look.rosy} low="苍白" high="红润" onChange={(v) => setLook({ rosy: v })} />
        <Slider label="光泽 · 油光" value={look.gloss} low="哑光" high="水光" onChange={(v) => setLook({ gloss: v })} onReset={() => setLook({ gloss: 0 })} />
        <Slider label="肤质纹理" value={look.texture} low="柔化" high="粗糙" onChange={(v) => setLook({ texture: v })} onReset={() => setLook({ texture: 0 })} />
      </Section>

      <Section title="妆容">
        <div className="look-row">
          <div className="look-label">唇色</div>
          <Swatches colors={LIP_COLORS} value={look.lipColor} onChange={(c) => setLook({ lipColor: c })} />
          <input type="color" value={look.lipColor} onChange={(e) => setLook({ lipColor: e.target.value })} title="自定义唇色" />
        </div>
        <Slider label="唇妆强度" value={look.lipAmt} min={0} max={1} low="裸唇" high="浓唇" fmt={pct} onChange={(v) => setLook({ lipAmt: v })} onReset={() => setLook({ lipAmt: 0 })} />

        <div className="look-row">
          <div className="look-label">腮红</div>
          <input type="color" value={look.blushColor} onChange={(e) => setLook({ blushColor: e.target.value })} title="腮红颜色" />
        </div>
        <Slider label="腮红强度" value={look.blushAmt} min={0} max={1} low="无" high="浓" fmt={pct} onChange={(v) => setLook({ blushAmt: v })} onReset={() => setLook({ blushAmt: 0 })} />

        <div className="look-row">
          <div className="look-label">眼影</div>
          <input type="color" value={look.eyeshadowColor} onChange={(e) => setLook({ eyeshadowColor: e.target.value })} title="眼影颜色" />
        </div>
        <Slider label="眼影强度" value={look.eyeshadowAmt} min={0} max={1} low="无" high="浓" fmt={pct} onChange={(v) => setLook({ eyeshadowAmt: v })} onReset={() => setLook({ eyeshadowAmt: 0 })} />

        <Slider label="眉妆加深" value={look.browAmt} min={0} max={1} low="原生" high="浓眉" fmt={pct} onChange={(v) => setLook({ browAmt: v })} onReset={() => setLook({ browAmt: 0 })} />
        <Slider label="修容" value={look.contourAmt} min={0} max={1} low="无" high="重" fmt={pct} onChange={(v) => setLook({ contourAmt: v })} onReset={() => setLook({ contourAmt: 0 })} />
      </Section>

      <Section title="发型">
        <label className="toggle-line">
          <input type="checkbox" checked={look.hairShow} onChange={(e) => setLook({ hairShow: e.target.checked })} />
          <span>显示发型（程序化示意发壳）</span>
        </label>
        <Slider label="发长" value={look.hairLength} low="超短" high="长发" onChange={(v) => setLook({ hairLength: v })} onReset={() => setLook({ hairLength: -0.65 })} />
        <Slider label="蓬松度" value={look.hairVolume} low="贴头皮" high="蓬松" onChange={(v) => setLook({ hairVolume: v })} onReset={() => setLook({ hairVolume: 0 })} />
        <Slider label="刘海" value={look.bangs} min={0} max={1} low="无" high="齐刘海" fmt={pct} onChange={(v) => setLook({ bangs: v })} onReset={() => setLook({ bangs: 0 })} />
        <div className="look-row">
          <div className="look-label">发色</div>
          <Swatches colors={HAIR_COLORS} value={look.hairColor} onChange={(c) => setLook({ hairColor: c })} />
          <input type="color" value={look.hairColor} onChange={(e) => setLook({ hairColor: e.target.value })} title="自定义发色" />
        </div>
      </Section>
    </aside>
  );
}
