import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import type { SavedProgress } from './types';

const STORAGE_KEY = 'magma_ocean_analyst_v1';

const DEFAULT_PROGRESS: SavedProgress = {
  schemaVersion: 1,
  highScore: 0,
  unlockedArchiveIds: [],
  completedMissionIds: [],
};

export async function loadProgress(): Promise<SavedProgress> {
  const raw = await loadState<Partial<SavedProgress>>(STORAGE_KEY, DEFAULT_PROGRESS);
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_PROGRESS);
  }
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
    unlockedArchiveIds: Array.isArray(raw.unlockedArchiveIds)
      ? raw.unlockedArchiveIds.filter((x): x is string => typeof x === 'string')
      : [],
    completedMissionIds: Array.isArray(raw.completedMissionIds)
      ? raw.completedMissionIds.filter((x): x is string => typeof x === 'string')
      : [],
  };
}

export async function persistProgress(progress: SavedProgress): Promise<void> {
  await saveState(STORAGE_KEY, progress);
}

export function bindAutoSave(getSnapshot: () => SavedProgress): () => void {
  return registerAutoSave(() => ({ [STORAGE_KEY]: getSnapshot() }), {
    intervalMs: 12000,
  });
}
