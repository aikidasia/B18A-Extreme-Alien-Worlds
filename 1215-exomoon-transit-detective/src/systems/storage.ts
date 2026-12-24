import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { SaveData } from '../types';

const SAVE_KEY = 'exomoon_hunter_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  completedCases: {},
  totalScore: 0,
  seenConcepts: [],
  tutorialCompleted: false,
  muted: false
};

export async function hydrateSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const completedCases: Record<string, number> = {};
  if (raw.completedCases && typeof raw.completedCases === 'object') {
    for (const [k, v] of Object.entries(raw.completedCases)) {
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        completedCases[k] = Math.round(v);
      }
    }
  }
  const totalScore = Object.values(completedCases).reduce((a, b) => a + b, 0);
  return {
    schemaVersion: 1,
    completedCases,
    totalScore: Number.isFinite(raw.totalScore) ? Math.max(totalScore, raw.totalScore as number) : totalScore,
    seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts.filter((s) => typeof s === 'string') : [],
    tutorialCompleted: Boolean(raw.tutorialCompleted),
    muted: Boolean(raw.muted)
  };
}

export async function persistSave(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export function bindAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(() => getSnapshot(), { intervalMs: 12000, key: SAVE_KEY });
}
