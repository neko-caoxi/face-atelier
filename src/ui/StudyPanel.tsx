import { useRef, useState } from 'react';
import { useStore } from '../state/store';
import { SCALES, SCALE_VALUES } from '../study/scales';
import { PARAMS } from '../params/schema';
import { download, snapshotsToCSV, snapshotsToJSON } from '../study/export';
import { Section } from './controls';
import type { Snapshot } from '../state/store';

const signed = (v: number) => (v > 0 ? `+${Math.round(v * 100)}` : `${Math.round(v * 100)}`);

const timeFmt = (t: number) =>
  new Date(t).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });

function RatingRow({ id, left, right, desc }: { id: string; left: string; right: string; desc: string }) {
  const v = useStore((s) => s.ratings[id] ?? 0);
  const setRating = useStore((s) => s.setRating);
  return (
    <div className="rating" title={desc}>
      <span className="rate-end left">{left}</span>
      <div className="rate-dots">
        {SCALE_VALUES.map((k) => (
          <button
            key={k}
            className={`dot ${v === k ? 'on' : ''}`}
            onClick={() => setRating(id, k)}
            title={`${left} -2 ←→ +2 ${right} · 当前 ${k}`}
          />
        ))}
      </div>
      <span className="rate-end right">{right}</span>
    </div>
  );
}

function DiffTable({ a, b }: { a: Snapshot; b: Snapshot }) {
  const rows = PARAMS.filter((p) => Math.abs((a.params[p.id] ?? 0) - (b.params[p.id] ?? 0)) >= 0.02);
  if (!rows.length) return <div className="hint">A / B 的结构参数一致</div>;
  return (
    <table className="diff">
      <thead>
        <tr>
          <th>参数</th>
          <th>A</th>
          <th>B</th>
          <th>A→B</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((p) => {
          const av = a.params[p.id] ?? 0;
          const bv = b.params[p.id] ?? 0;
          const d = bv - av;
          return (
            <tr key={p.id}>
              <td title={p.desc}>{p.label}</td>
              <td>{signed(av)}</td>
              <td>{signed(bv)}</td>
              <td className={d > 0 ? 'pos' : 'neg'}>{signed(d)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function StudyPanel() {
  const snapshots = useStore((s) => s.snapshots);
  const note = useStore((s) => s.note);
  const setNote = useStore((s) => s.setNote);
  const saveSnapshot = useStore((s) => s.saveSnapshot);
  const deleteSnapshot = useStore((s) => s.deleteSnapshot);
  const applySnapshot = useStore((s) => s.applySnapshot);
  const clearRatings = useStore((s) => s.clearRatings);
  const importSnapshots = useStore((s) => s.importSnapshots);
  const abAId = useStore((s) => s.abAId);
  const abBId = useStore((s) => s.abBId);
  const setAb = useStore((s) => s.setAb);
  const loadAb = useStore((s) => s.loadAb);
  const swapAb = useStore((s) => s.swapAb);

  const [msg, setMsg] = useState('');
  const flash = (t: string) => {
    setMsg(t);
    window.setTimeout(() => setMsg((m) => (m === t ? '' : m)), 2400);
  };
  const fileRef = useRef<HTMLInputElement>(null);

  const snapA = snapshots.find((x) => x.id === abAId) ?? null;
  const snapB = snapshots.find((x) => x.id === abBId) ?? null;

  const onSave = () => {
    const id = saveSnapshot();
    const s = useStore.getState().snapshots.find((x) => x.id === id);
    flash(`已保存「${s?.name}」`);
  };

  const onImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const text = await f.text();
      const data = JSON.parse(text);
      const list = Array.isArray(data) ? data : data?.snapshots;
      if (!Array.isArray(list)) throw new Error('bad format');
      const n = importSnapshots(list);
      flash(`导入 ${n} 条样本`);
    } catch {
      flash('导入失败：不是有效的 JSON 样本文件');
    }
    e.target.value = '';
  };

  const stamp = () => {
    const d = new Date();
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
  };

  return (
    <aside className="side right">
      <Section title="气质感知" sub="语义差异量表 -2…+2">
        <div className="hint">看着当前形象，凭第一直觉为每一对词打点。</div>
        {SCALES.map((s) => (
          <RatingRow key={s.id} id={s.id} left={s.left} right={s.right} desc={s.desc} />
        ))}
        <textarea
          className="note"
          placeholder="观察笔记：例如 颧骨加宽后显得更有攻击性，眼距变宽则幼态上升…"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
        />
        <div className="btn-row">
          <button className="primary" onClick={onSave}>
            保存快照（含评分）
          </button>
          <button onClick={clearRatings}>清零评分</button>
        </div>
        {msg && <div className="toast">{msg}</div>}
      </Section>

      <Section title="快照" sub={`${snapshots.length} 条`}>
        {snapshots.length === 0 && <div className="hint">还没有快照。调出满意的形象后点「保存快照」。</div>}
        <div className="snap-list">
          {snapshots.map((s) => (
            <div key={s.id} className="snap">
              <div className="snap-main" onClick={() => applySnapshot(s.id)} title="点击载入这套形象">
                <span className="snap-name">{s.name}</span>
                <span className="snap-time">{timeFmt(s.createdAt)}</span>
              </div>
              <div className="snap-actions">
                <button
                  className={`ab ${abAId === s.id ? 'on' : ''}`}
                  title="设为 A"
                  onClick={() => setAb('a', abAId === s.id ? null : s.id)}
                >
                  A
                </button>
                <button
                  className={`ab ${abBId === s.id ? 'on' : ''}`}
                  title="设为 B"
                  onClick={() => setAb('b', abBId === s.id ? null : s.id)}
                >
                  B
                </button>
                <button className="x" title="删除" onClick={() => deleteSnapshot(s.id)}>
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="A / B 对比" sub="同一量表下的变量对照">
        <div className="ab-row">
          <span className="ab-tag a">A</span>
          <select value={abAId ?? ''} onChange={(e) => setAb('a', e.target.value || null)}>
            <option value="">选择快照…</option>
            {snapshots.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} · {timeFmt(s.createdAt)}
              </option>
            ))}
          </select>
          <button onClick={() => loadAb('a')} disabled={!snapA}>
            载入
          </button>
        </div>
        <div className="ab-row">
          <span className="ab-tag b">B</span>
          <select value={abBId ?? ''} onChange={(e) => setAb('b', e.target.value || null)}>
            <option value="">选择快照…</option>
            {snapshots.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} · {timeFmt(s.createdAt)}
              </option>
            ))}
          </select>
          <button onClick={() => loadAb('b')} disabled={!snapB}>
            载入
          </button>
        </div>
        <div className="btn-row">
          <button onClick={swapAb} disabled={!snapA && !snapB}>
            交换 A / B
          </button>
        </div>
        {snapA && snapB && (
          <>
            <div className="diff-title">
              结构差异 <span>{snapA.name} → {snapB.name}</span>
            </div>
            <DiffTable a={snapA} b={snapB} />
            <div className="diff-ratings">
              {SCALES.map((sc) => {
                const av = snapA.ratings[sc.id] ?? 0;
                const bv = snapB.ratings[sc.id] ?? 0;
                return (
                  <div key={sc.id} className="diff-rating-row">
                    <span className="dr-name">{sc.left}↔{sc.right}</span>
                    <span>{av}</span>
                    <span>→</span>
                    <span className={bv !== av ? (bv > av ? 'pos' : 'neg') : ''}>{bv}</span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </Section>

      <Section title="数据" open={false}>
        <div className="btn-row">
          <button
            onClick={() => {
              if (!snapshots.length) return flash('没有可导出的快照');
              download(`face-atelier-${stamp()}.csv`, snapshotsToCSV(snapshots), 'text/csv;charset=utf-8');
            }}
          >
            导出 CSV
          </button>
          <button
            onClick={() => {
              if (!snapshots.length) return flash('没有可导出的快照');
              download(`face-atelier-${stamp()}.json`, snapshotsToJSON(snapshots), 'application/json');
            }}
          >
            导出 JSON
          </button>
          <button onClick={() => fileRef.current?.click()}>导入 JSON</button>
          <input ref={fileRef} type="file" accept=".json,application/json" onChange={onImport} hidden />
        </div>
        <div className="hint">
          CSV 每行 = 一条「参数 + 外观 + 气质评分」样本，可直接导入 Excel / R / Python 做回归或均值比较。
        </div>
      </Section>
    </aside>
  );
}
