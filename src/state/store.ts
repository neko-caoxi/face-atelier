import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { defaultParams, PARAM_IDS } from '../params/schema';
import { DEFAULT_LOOK, Look } from './look';
import { emptyRatings } from '../study/scales';

export type CameraPreset = 'front' | 'threeQuarter' | 'side' | 'back';
export type LightPreset = 'studio' | 'natural' | 'dramatic';

export type Snapshot = {
  id: string;
  name: string;
  createdAt: number;
  params: Record<string, number>;
  look: Look;
  ratings: Record<string, number>;
  note: string;
};

type State = {
  params: Record<string, number>;
  look: Look;
  ratings: Record<string, number>;
  note: string;
  snapshots: Snapshot[];

  camera: CameraPreset;
  cameraNonce: number;
  light: LightPreset;
  showRulers: boolean;
  showBones: boolean;
  showMuscles: boolean;
  abAId: string | null;
  abBId: string | null;

  setParam: (id: string, v: number) => void;
  resetParam: (id: string) => void;
  resetParams: () => void;
  randomize: () => void;
  setLook: (patch: Partial<Look>) => void;
  resetLook: () => void;

  setRating: (id: string, v: number) => void;
  setNote: (s: string) => void;
  clearRatings: () => void;

  saveSnapshot: () => string;
  deleteSnapshot: (id: string) => void;
  renameSnapshot: (id: string, name: string) => void;
  applySnapshot: (id: string) => void;
  importSnapshots: (list: Snapshot[]) => number;

  setCamera: (c: CameraPreset) => void;
  setLight: (l: LightPreset) => void;
  toggle: (key: 'showRulers' | 'showBones' | 'showMuscles') => void;
  setAb: (slot: 'a' | 'b', id: string | null) => void;
  loadAb: (slot: 'a' | 'b') => void;
  swapAb: () => void;
};

function normalizeParams(p: Record<string, number> | undefined): Record<string, number> {
  const out: Record<string, number> = {};
  for (const id of PARAM_IDS) out[id] = typeof p?.[id] === 'number' ? p![id] : 0;
  return out;
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      params: defaultParams(),
      look: { ...DEFAULT_LOOK },
      ratings: emptyRatings(),
      note: '',
      snapshots: [],

      camera: 'threeQuarter',
      cameraNonce: 0,
      light: 'studio',
      showRulers: false,
      showBones: false,
      showMuscles: false,
      abAId: null,
      abBId: null,

      setParam: (id, v) =>
        set((s) => ({ params: { ...s.params, [id]: Math.max(-1, Math.min(1, v)) } })),
      resetParam: (id) => set((s) => ({ params: { ...s.params, [id]: 0 } })),
      resetParams: () => set({ params: defaultParams() }),
      randomize: () => {
        const p: Record<string, number> = {};
        for (const id of PARAM_IDS) {
          p[id] = Math.round((Math.random() * 2 - 1) * 0.55 * 100) / 100;
        }
        set({ params: p });
      },
      setLook: (patch) => set((s) => ({ look: { ...s.look, ...patch } })),
      resetLook: () => set({ look: { ...DEFAULT_LOOK } }),

      setRating: (id, v) => set((s) => ({ ratings: { ...s.ratings, [id]: v } })),
      setNote: (note) => set({ note }),
      clearRatings: () => set({ ratings: emptyRatings() }),

      saveSnapshot: () => {
        const s = get();
        const n = s.snapshots.length + 1;
        const snap: Snapshot = {
          id: `s${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`,
          name: `样本 ${n}`,
          createdAt: Date.now(),
          params: { ...s.params },
          look: { ...s.look },
          ratings: { ...s.ratings },
          note: s.note,
        };
        set({ snapshots: [...s.snapshots, snap] });
        return snap.id;
      },
      deleteSnapshot: (id) =>
        set((s) => ({
          snapshots: s.snapshots.filter((x) => x.id !== id),
          abAId: s.abAId === id ? null : s.abAId,
          abBId: s.abBId === id ? null : s.abBId,
        })),
      renameSnapshot: (id, name) =>
        set((s) => ({ snapshots: s.snapshots.map((x) => (x.id === id ? { ...x, name } : x)) })),
      applySnapshot: (id) => {
        const snap = get().snapshots.find((x) => x.id === id);
        if (!snap) return;
        set({
          params: normalizeParams(snap.params),
          look: { ...DEFAULT_LOOK, ...snap.look },
          ratings: { ...emptyRatings(), ...snap.ratings },
          note: snap.note ?? '',
        });
      },
      importSnapshots: (list) => {
        const s = get();
        const existing = new Set(s.snapshots.map((x) => x.id));
        const fresh = list
          .filter((x) => x && typeof x.id === 'string' && !existing.has(x.id))
          .map((x) => ({
            id: x.id,
            name: x.name ?? '导入样本',
            createdAt: x.createdAt ?? Date.now(),
            params: normalizeParams(x.params),
            look: { ...DEFAULT_LOOK, ...(x.look ?? {}) },
            ratings: { ...emptyRatings(), ...(x.ratings ?? {}) },
            note: x.note ?? '',
          }));
        if (fresh.length) set({ snapshots: [...s.snapshots, ...fresh] });
        return fresh.length;
      },

      setCamera: (camera) => set((s) => ({ camera, cameraNonce: s.cameraNonce + 1 })),
      setLight: (light) => set({ light }),
      toggle: (key) => set((s) => ({ [key]: !s[key] }) as Partial<State>),
      setAb: (slot, id) => set(slot === 'a' ? { abAId: id } : { abBId: id }),
      loadAb: (slot) => {
        const s = get();
        const id = slot === 'a' ? s.abAId : s.abBId;
        if (id) get().applySnapshot(id);
      },
      swapAb: () => set((s) => ({ abAId: s.abBId, abBId: s.abAId })),
    }),
    {
      name: 'face-atelier-v1',
      version: 1,
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>;
        return {
          ...current,
          ...p,
          params: { ...current.params, ...normalizeParams(p.params) },
          look: { ...DEFAULT_LOOK, ...(p.look ?? {}) },
          ratings: { ...emptyRatings(), ...(p.ratings ?? {}) },
          snapshots: Array.isArray(p.snapshots) ? p.snapshots : [],
        };
      },
    },
  ),
);
