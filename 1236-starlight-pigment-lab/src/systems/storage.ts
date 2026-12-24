import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SaveData, StarId } from '../types';

const SAVE_KEY = 'starlight_pigment_lab_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  unlockedIndex: 0,
  bestStars: { G: 0, K: 0, M: 0, F: 0 },
  bestScores: { G: 0, K: 0, M: 0, F: 0 },
  seenConcepts: [],
  tutorialDone: false,
};

export async function loadLabSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const stars = raw.bestStars && typeof raw.bestStars === 'object' ? raw.bestStars : {};
  const scores = raw.bestScores && typeof raw.bestScores === 'object' ? raw.bestScores : {};

  return {
    schemaVersion: 1,
    highScore: Number.isFinite(raw.highScore) ? Math.max(0, raw.highScore as number) : 0,
    unlockedIndex: Number.isFinite(raw.unlockedIndex)
      ? Math.min(3, Math.max(0, raw.unlockedIndex as number))
      : 0,
    bestStars: {
      G: Number.isFinite((stars as Record<StarId, number>).G) ? (stars as Record<StarId, number>).G : 0,
      K: Number.isFinite((stars as Record<StarId, number>).K) ? (stars as Record<StarId, number>).K : 0,
      M: Number.isFinite((stars as Record<StarId, number>).M) ? (stars as Record<StarId, number>).M : 0,
      F: Number.isFinite((stars as Record<StarId, number>).F) ? (stars as Record<StarId, number>).F : 0,
    },
    bestScores: {
      G: Number.isFinite((scores as Record<StarId, number>).G) ? (scores as Record<StarId, number>).G : 0,
      K: Number.isFinite((scores as Record<StarId, number>).K) ? (scores as Record<StarId, number>).K : 0,
      M: Number.isFinite((scores as Record<StarId, number>).M) ? (scores as Record<StarId, number>).M : 0,
      F: Number.isFinite((scores as Record<StarId, number>).F) ? (scores as Record<StarId, number>).F : 0,
    },
    seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts.filter((c) => typeof c === 'string') : [],
    tutorialDone: Boolean(raw.tutorialDone),
  };
}

export function saveLabState(data: SaveData): void {
  void saveState(SAVE_KEY, data);
}

export function setupLabAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(() => getSnapshot(), { key: SAVE_KEY, intervalMs: 12000 });
}
