import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { GlossaryKey, MasterySaveData } from './types';

const SAVE_KEY = 'alpha_centauri_mastery_v1';

export const DEFAULT_MASTERY_SAVE: MasterySaveData = {
  schemaVersion: 1,
  xp: 0,
  completedMissions: [],
  discoveredTerms: ['barycenter'],
  planetsPlottedCount: 0,
  flybysCompletedCount: 0,
  flaresShieldedCount: 0,
  skyViewsOpenedCount: 0,
  tutorialDone: false,
};

export async function loadMasteryData(): Promise<MasterySaveData> {
  const raw = await loadState<Partial<MasterySaveData>>(SAVE_KEY, DEFAULT_MASTERY_SAVE);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_MASTERY_SAVE, completedMissions: [], discoveredTerms: ['barycenter'] };
  }
  return {
    schemaVersion: 1,
    xp: Number.isFinite(raw.xp) && (raw.xp as number) >= 0 ? (raw.xp as number) : 0,
    completedMissions: Array.isArray(raw.completedMissions) ? [...raw.completedMissions] : [],
    discoveredTerms: Array.isArray(raw.discoveredTerms)
      ? (raw.discoveredTerms as GlossaryKey[])
      : ['barycenter'],
    planetsPlottedCount: Number.isFinite(raw.planetsPlottedCount)
      ? (raw.planetsPlottedCount as number)
      : 0,
    flybysCompletedCount: Number.isFinite(raw.flybysCompletedCount)
      ? (raw.flybysCompletedCount as number)
      : 0,
    flaresShieldedCount: Number.isFinite(raw.flaresShieldedCount)
      ? (raw.flaresShieldedCount as number)
      : 0,
    skyViewsOpenedCount: Number.isFinite(raw.skyViewsOpenedCount)
      ? (raw.skyViewsOpenedCount as number)
      : 0,
    tutorialDone: Boolean(raw.tutorialDone),
  };
}

export async function saveMasteryData(data: MasterySaveData): Promise<void> {
  try {
    await saveState(SAVE_KEY, data);
  } catch {
    // Ignore transient storage errors
  }
}

export function attachAutoSave(getData: () => MasterySaveData): () => void {
  return registerAutoSave(() => ({ [SAVE_KEY]: getData() }), { intervalMs: 12000 });
}
