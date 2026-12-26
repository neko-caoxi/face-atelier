type SliderProps = {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  low?: string;
  high?: string;
  title?: string;
  onReset?: () => void;
  fmt?: (v: number) => string;
};

const defaultFmt = (v: number) => (v > 0 ? `+${Math.round(v * 100)}` : `${Math.round(v * 100)}`);

export function Slider({
  label,
  value,
  onChange,
  min = -1,
  max = 1,
  step = 0.01,
  low,
  high,
  title,
  onReset,
  fmt = defaultFmt,
}: SliderProps) {
  const dirty = onReset && Math.abs(value - (min + max) / 2) > 1e-6;
  const bipolar = min < 0 && max > 0;
  return (
    <div className="slider" title={title}>
      <div className="slider-head">
        <span className="slider-label">{label}</span>
        <span className="slider-val">{fmt(value)}</span>
        {onReset && (
          <button
            className={`slider-reset ${dirty ? 'dirty' : ''}`}
            onClick={onReset}
            title="复位"
            tabIndex={-1}
          >
            ↺
          </button>
        )}
      </div>
      <input
        className={bipolar ? 'bipolar' : ''}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        onDoubleClick={onReset}
      />
      {(low || high) && (
        <div className="slider-poles">
          <span>{low}</span>
          <span>{high}</span>
        </div>
      )}
    </div>
  );
}

export function Swatches({
  colors,
  value,
  onChange,
}: {
  colors: { name: string; color: string }[];
  value: string;
  onChange: (c: string) => void;
}) {
  return (
    <div className="swatches">
      {colors.map((c) => (
        <button
          key={c.color}
          className={`swatch ${value.toLowerCase() === c.color.toLowerCase() ? 'on' : ''}`}
          style={{ background: c.color }}
          title={c.name}
          onClick={() => onChange(c.color)}
        />
      ))}
    </div>
  );
}

export function Section({
  title,
  sub,
  children,
  open = true,
}: {
  title: string;
  sub?: string;
  children: React.ReactNode;
  open?: boolean;
}) {
  return (
    <details className="section" open={open}>
      <summary>
        <span className="sec-title">{title}</span>
        {sub && <span className="sec-sub">{sub}</span>}
      </summary>
      <div className="section-body">{children}</div>
    </details>
  );
}
