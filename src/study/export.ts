import { PARAM_IDS } from '../params/schema';
import { SCALES } from './scales';
import type { Snapshot } from '../state/store';
import type { Look } from '../state/look';

const LOOK_NUM: (keyof Look)[] = [
  'tan',
  'rosy',
  'gloss',
  'texture',
  'blushAmt',
  'lipAmt',
  'eyeshadowAmt',
  'browAmt',
  'contourAmt',
  'hairLength',
  'hairVolume',
  'bangs',
];
const LOOK_STR: (keyof Look)[] = ['blushColor', 'lipColor', 'eyeshadowColor', 'hairColor'];

function esc(v: unknown): string {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function snapshotsToCSV(snaps: Snapshot[]): string {
  const header = [
    'id',
    'name',
    'createdAt',
    'note',
    ...PARAM_IDS.map((p) => `p:${p}`),
    ...SCALES.map((s) => `s:${s.id}`),
    ...LOOK_NUM.map((k) => `look:${k}`),
    ...LOOK_STR.map((k) => `look:${k}`),
    'look:hairShow',
  ];
  const rows = snaps.map((sn) => {
    const row: unknown[] = [sn.id, sn.name, new Date(sn.createdAt).toISOString(), sn.note ?? ''];
    for (const p of PARAM_IDS) row.push(sn.params[p] ?? 0);
    for (const s of SCALES) row.push(sn.ratings[s.id] ?? 0);
    for (const k of LOOK_NUM) row.push((sn.look as any)[k] ?? 0);
    for (const k of LOOK_STR) row.push((sn.look as any)[k] ?? '');
    row.push(sn.look.hairShow ? 1 : 0);
    return row.map(esc).join(',');
  });
  return '\ufeff' + [header.join(','), ...rows].join('\n') + '\n';
}

export function snapshotsToJSON(snaps: Snapshot[]): string {
  return JSON.stringify({ app: 'face-atelier', version: 1, snapshots: snaps }, null, 2);
}

export function download(filename: string, content: string, type = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
