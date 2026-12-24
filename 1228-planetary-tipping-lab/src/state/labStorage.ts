import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { PersistentLabSave, StarId } from '../types';
import { STARS } from '../data/stars';

const SAVE_KEY = 'planetary_tipping_lab_save_v1';

export const DEFAULT_LAB_SAVE: PersistentLabSave = {
  schemaVersion: 1,
  earnedBadges: [],
  seenConcepts: [],
  habitableStars: [],
  loggedPoints: [],
  tutorialCompleted: false,
  activeStarId: 'g_star',
};

export async function loadLabSave(): Promise<PersistentLabSave> {
  const raw = await loadState<Partial<PersistentLabSave>>(SAVE_KEY, DEFAULT_LAB_SAVE);
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_LAB_SAVE);
  }
  const activeStarId: StarId =
    raw.activeStarId && raw.activeStarId in STARS ? raw.activeStarId : 'g_star';

  return {
    schemaVersion: 1,
    earnedBadges: Array.isArray(raw.earnedBadges) ? raw.earnedBadges.filter((x) => typeof x === 'string') : [],
    seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts.filter((x) => typeof x === 'string') : [],
    habitableStars: Array.isArray(raw.habitableStars)
      ? (raw.habitableStars.filter((x): x is StarId => typeof x === 'string' && x in STARS))
      : [],
    loggedPoints: Array.isArray(raw.loggedPoints) ? raw.loggedPoints.slice(-30) : [],
    tutorialCompleted: Boolean(raw.tutorialCompleted),
    activeStarId,
  };
}

export async function persistLabSave(save: PersistentLabSave): Promise<void> {
  await saveState(SAVE_KEY, save);
}

export function attachLabAutoSave(getSnapshot: () => PersistentLabSave): () => void {
  return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), { intervalMs: 12000 });
}
