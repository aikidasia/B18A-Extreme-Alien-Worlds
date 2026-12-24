import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { SaveData } from '../types';

const SAVE_KEY = 'starlight_archive_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highestShiftUnlocked: 1,
  totalCurated: 0,
  totalCorrect: 0,
  totalAttempts: 0,
  trickStarsCaught: 0,
  stampedCount: 0,
  unlockedGuides: ['letters', 'kepler'],
  earnedBadges: [],
  tutorialCompleted: false,
  bestScore: 0,
};

let cachedSave: SaveData = structuredClone(DEFAULT_SAVE);
let unsubscribeAutoSave: (() => void) | null = null;

export async function hydrateSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    cachedSave = structuredClone(DEFAULT_SAVE);
    return cachedSave;
  }

  cachedSave = {
    ...structuredClone(DEFAULT_SAVE),
    ...raw,
    highestShiftUnlocked: Number.isFinite(raw.highestShiftUnlocked)
      ? Math.max(1, Math.min(5, Math.floor(raw.highestShiftUnlocked!)))
      : DEFAULT_SAVE.highestShiftUnlocked,
    totalCurated: Number.isFinite(raw.totalCurated) ? Math.max(0, raw.totalCurated!) : 0,
    totalCorrect: Number.isFinite(raw.totalCorrect) ? Math.max(0, raw.totalCorrect!) : 0,
    totalAttempts: Number.isFinite(raw.totalAttempts) ? Math.max(0, raw.totalAttempts!) : 0,
    trickStarsCaught: Number.isFinite(raw.trickStarsCaught) ? Math.max(0, raw.trickStarsCaught!) : 0,
    stampedCount: Number.isFinite(raw.stampedCount) ? Math.max(0, raw.stampedCount!) : 0,
    bestScore: Number.isFinite(raw.bestScore) ? Math.max(0, raw.bestScore!) : 0,
    unlockedGuides: Array.isArray(raw.unlockedGuides)
      ? Array.from(new Set([...DEFAULT_SAVE.unlockedGuides, ...raw.unlockedGuides]))
      : [...DEFAULT_SAVE.unlockedGuides],
    earnedBadges: Array.isArray(raw.earnedBadges) ? Array.from(new Set(raw.earnedBadges)) : [],
    tutorialCompleted: Boolean(raw.tutorialCompleted),
  };

  if (!unsubscribeAutoSave) {
    unsubscribeAutoSave = registerAutoSave(
      () => ({ [SAVE_KEY]: cachedSave }),
      { intervalMs: 12000 },
    );
  }

  return cachedSave;
}

export function getSave(): SaveData {
  return cachedSave;
}

export async function persistSave(patch?: Partial<SaveData>): Promise<SaveData> {
  if (patch) {
    cachedSave = { ...cachedSave, ...patch };
  }
  await saveState(SAVE_KEY, cachedSave);
  return cachedSave;
}
