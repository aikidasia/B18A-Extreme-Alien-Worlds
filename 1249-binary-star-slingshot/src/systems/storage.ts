import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import type { ConceptId, SaveData } from '../types';

const SAVE_KEY = 'binary_slingshot_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedLogs: [],
  completedMissions: [],
  seenConcepts: [],
  bestVelocityKmS: 0,
  tracedCount: 0,
  score: 0,
  tutorialDone: false,
};

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Partial<SaveData>;
  return {
    schemaVersion: 1,
    unlockedLogs: Array.isArray(obj.unlockedLogs)
      ? obj.unlockedLogs.filter((x): x is string => typeof x === 'string')
      : [],
    completedMissions: Array.isArray(obj.completedMissions)
      ? obj.completedMissions.filter((x): x is number => Number.isFinite(x))
      : [],
    seenConcepts: Array.isArray(obj.seenConcepts)
      ? obj.seenConcepts.filter((x): x is ConceptId => typeof x === 'string')
      : [],
    bestVelocityKmS: Number.isFinite(obj.bestVelocityKmS) ? Math.max(0, obj.bestVelocityKmS!) : 0,
    tracedCount: Number.isFinite(obj.tracedCount) ? Math.max(0, obj.tracedCount!) : 0,
    score: Number.isFinite(obj.score) ? Math.max(0, obj.score!) : 0,
    tutorialDone: Boolean(obj.tutorialDone),
  };
}

export class GameStorage {
  public data: SaveData = structuredClone(DEFAULT_SAVE);
  private unsubscribeAutoSave: (() => void) | null = null;

  public async hydrate(): Promise<SaveData> {
    const raw = await loadState<SaveData | null>(SAVE_KEY, null);
    this.data = sanitizeSave(raw);
    return this.data;
  }

  public startAutoSave(): void {
    if (this.unsubscribeAutoSave) return;
    this.unsubscribeAutoSave = registerAutoSave(() => this.data, {
      key: SAVE_KEY,
      intervalMs: 12000,
    });
  }

  public async persistNow(): Promise<void> {
    await saveState(SAVE_KEY, this.data);
  }

  public dispose(): void {
    if (this.unsubscribeAutoSave) {
      this.unsubscribeAutoSave();
      this.unsubscribeAutoSave = null;
    }
  }
}
