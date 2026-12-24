import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { PlayerProgress } from './types';

const SAVE_KEY = 'dust_tail_forensics_progress_v1';

export const DEFAULT_PROGRESS: PlayerProgress = {
  schemaVersion: 1,
  completedCaseIds: [],
  bestScore: 0,
  caseScores: {},
  seenPopups: [],
  tutorialCompleted: false,
};

export async function hydrateProgress(): Promise<PlayerProgress> {
  const raw = await loadState<Partial<PlayerProgress> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_PROGRESS);
  }
  return {
    schemaVersion: 1,
    completedCaseIds: Array.isArray(raw.completedCaseIds)
      ? raw.completedCaseIds.filter((v): v is string => typeof v === 'string')
      : [],
    bestScore: Number.isFinite(raw.bestScore) ? (raw.bestScore as number) : 0,
    caseScores: raw.caseScores && typeof raw.caseScores === 'object' ? { ...raw.caseScores } : {},
    seenPopups: Array.isArray(raw.seenPopups)
      ? raw.seenPopups.filter((v): v is string => typeof v === 'string')
      : [],
    tutorialCompleted: Boolean(raw.tutorialCompleted),
  };
}

export async function persistProgress(progress: PlayerProgress): Promise<void> {
  await saveState(SAVE_KEY, progress);
}

export function bindAutoSave(getSnapshot: () => PlayerProgress): () => void {
  return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), { intervalMs: 12000 });
}
