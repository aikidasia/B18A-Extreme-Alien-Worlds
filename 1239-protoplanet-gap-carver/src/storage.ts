import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import type { ConceptId, SaveData } from './types';

const SAVE_KEY = 'protoplanet_gap_carver_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  completedMissions: [],
  bestMatchByMission: {},
  unlockedPapers: [],
  passedQuizzes: [],
  seenConcepts: [],
  tutorialCompleted: false,
  researchPoints: 0,
};

export async function hydrateSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  return {
    schemaVersion: 1,
    completedMissions: Array.isArray(raw.completedMissions) ? raw.completedMissions : [],
    bestMatchByMission:
      raw.bestMatchByMission && typeof raw.bestMatchByMission === 'object'
        ? { ...raw.bestMatchByMission }
        : {},
    unlockedPapers: Array.isArray(raw.unlockedPapers) ? raw.unlockedPapers : [],
    passedQuizzes: Array.isArray(raw.passedQuizzes) ? raw.passedQuizzes : [],
    seenConcepts: Array.isArray(raw.seenConcepts) ? (raw.seenConcepts as ConceptId[]) : [],
    tutorialCompleted: Boolean(raw.tutorialCompleted),
    researchPoints: Number.isFinite(raw.researchPoints) ? Number(raw.researchPoints) : 0,
  };
}

export async function persistSave(data: SaveData): Promise<void> {
  try {
    await saveState(SAVE_KEY, data);
  } catch {
    // Platform storage fallback already handled inside web-kit
  }
}

export function attachAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(
    () => ({
      [SAVE_KEY]: getSnapshot(),
    }),
    { intervalMs: 12000 },
  );
}
