import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { SPECTRAL_ORDER } from '../data/spectralData';
import type { SaveProgress, SpectralClassId } from '../types';

const SAVE_KEY = 'starlight_spectral_progress_v1';

export const DEFAULT_SAVE: SaveProgress = {
  schemaVersion: 1,
  highScore: 0,
  totalSorted: 0,
  unlockedClasses: [],
  seenConcepts: [],
};

export async function hydrateProgress(): Promise<SaveProgress> {
  const raw = await loadState<Partial<SaveProgress> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_SAVE,
      unlockedClasses: [],
      seenConcepts: [],
    };
  }
  const validSet = new Set<string>(SPECTRAL_ORDER);
  const unlockedClasses = Array.isArray(raw.unlockedClasses)
    ? (raw.unlockedClasses.filter((c): c is SpectralClassId => typeof c === 'string' && validSet.has(c)))
    : [];
  const seenConcepts = Array.isArray(raw.seenConcepts)
    ? raw.seenConcepts.filter((s): s is string => typeof s === 'string')
    : [];

  return {
    schemaVersion: 1,
    highScore: Number.isFinite(raw.highScore) ? Math.max(0, Math.floor(raw.highScore!)) : 0,
    totalSorted: Number.isFinite(raw.totalSorted) ? Math.max(0, Math.floor(raw.totalSorted!)) : 0,
    unlockedClasses: Array.from(new Set(unlockedClasses)),
    seenConcepts: Array.from(new Set(seenConcepts)),
  };
}

export async function persistProgress(progress: SaveProgress): Promise<void> {
  await saveState(SAVE_KEY, progress);
}

export function bindAutoSave(getSnapshot: () => SaveProgress): () => void {
  return registerAutoSave(
    () => ({
      [SAVE_KEY]: getSnapshot(),
    }),
    { intervalMs: 12000 },
  );
}
