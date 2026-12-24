import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { ConceptId, SaveData, UpgradeState } from './types';

const SAVE_KEY = 'spiral_arm_cartographer_v1';

export function createDefaultSave(): SaveData {
  return {
    schemaVersion: 1,
    rp: 0,
    totalRpEarned: 0,
    habitableCharted: 0,
    totalSectorsCharted: 0,
    nurseriesScanned: 0,
    roguesScanned: 0,
    burstsRecalibrated: 0,
    solFound: false,
    tutorialDone: false,
    activeBountyIndex: 0,
    earnedBadges: [],
    seenConcepts: [],
    upgrades: {
      wide_mirror: 0,
      spectrograph: 0,
      rad_shield: 0,
      interferometer: 0,
    },
  };
}

export async function loadSurveySave(): Promise<{ data: SaveData; hasExistingProgress: boolean }> {
  const defaults = createDefaultSave();
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return { data: defaults, hasExistingProgress: false };
  }

  const rawUpgrades: Partial<UpgradeState> =
    raw.upgrades && typeof raw.upgrades === 'object' ? raw.upgrades : {};
  const data: SaveData = {
    ...defaults,
    ...raw,
    rp: Number.isFinite(raw.rp) ? Math.max(0, Number(raw.rp)) : defaults.rp,
    totalRpEarned: Number.isFinite(raw.totalRpEarned)
      ? Math.max(0, Number(raw.totalRpEarned))
      : defaults.totalRpEarned,
    habitableCharted: Number.isFinite(raw.habitableCharted)
      ? Math.max(0, Number(raw.habitableCharted))
      : defaults.habitableCharted,
    totalSectorsCharted: Number.isFinite(raw.totalSectorsCharted)
      ? Math.max(0, Number(raw.totalSectorsCharted))
      : defaults.totalSectorsCharted,
    nurseriesScanned: Number.isFinite(raw.nurseriesScanned)
      ? Math.max(0, Number(raw.nurseriesScanned))
      : defaults.nurseriesScanned,
    roguesScanned: Number.isFinite(raw.roguesScanned)
      ? Math.max(0, Number(raw.roguesScanned))
      : defaults.roguesScanned,
    burstsRecalibrated: Number.isFinite(raw.burstsRecalibrated)
      ? Math.max(0, Number(raw.burstsRecalibrated))
      : defaults.burstsRecalibrated,
    solFound: Boolean(raw.solFound),
    tutorialDone: Boolean(raw.tutorialDone),
    activeBountyIndex: Number.isFinite(raw.activeBountyIndex)
      ? Math.max(0, Number(raw.activeBountyIndex))
      : defaults.activeBountyIndex,
    earnedBadges: Array.isArray(raw.earnedBadges) ? raw.earnedBadges.map(String) : [],
    seenConcepts: Array.isArray(raw.seenConcepts)
      ? (raw.seenConcepts.map(String) as ConceptId[])
      : [],
    upgrades: {
      wide_mirror: Number.isFinite(rawUpgrades.wide_mirror)
        ? Math.max(0, Math.min(4, Number(rawUpgrades.wide_mirror)))
        : 0,
      spectrograph: Number.isFinite(rawUpgrades.spectrograph)
        ? Math.max(0, Math.min(4, Number(rawUpgrades.spectrograph)))
        : 0,
      rad_shield: Number.isFinite(rawUpgrades.rad_shield)
        ? Math.max(0, Math.min(3, Number(rawUpgrades.rad_shield)))
        : 0,
      interferometer: Number.isFinite(rawUpgrades.interferometer)
        ? Math.max(0, Math.min(3, Number(rawUpgrades.interferometer)))
        : 0,
    },
  };

  const hasExistingProgress = data.totalSectorsCharted > 0 || data.rp > 0 || data.earnedBadges.length > 0;
  return { data, hasExistingProgress };
}

export async function persistSurveySave(data: SaveData): Promise<void> {
  try {
    await saveState(SAVE_KEY, data);
  } catch {
    // Ignore storage quota / sandbox edge errors gracefully
  }
}

export function attachSurveyAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), {
    intervalMs: 12000,
  });
}
