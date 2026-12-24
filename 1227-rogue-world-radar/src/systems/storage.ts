import {
  deleteState,
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import type { InstrumentId, PopupConceptId, SaveState, SectorId } from '../types';

const SAVE_KEY = 'rogue_world_radar_v1';
const HIGH_SCORE_KEY = 'high_score';

const VALID_SECTORS: SectorId[] = [
  'trapezium_core',
  'molecular_edge',
  'protostellar_disks',
];

const VALID_INSTRUMENTS: InstrumentId[] = [
  'spectroscopic_filter',
  'heat_map',
  'trajectory_tracer',
];

export function createDefaultSave(): SaveState {
  return {
    schemaVersion: 1,
    researchData: 0,
    totalScore: 0,
    currentSector: 'trapezium_core',
    unlockedSectors: ['trapezium_core'],
    analyzedPairIds: [],
    unlockedInstruments: [],
    activeInstruments: {
      spectroscopic_filter: false,
      heat_map: false,
      trajectory_tracer: false,
    },
    seenPopups: [],
    tutorialStep: 0,
    tutorialComplete: false,
  };
}

export async function loadSurveySave(): Promise<{ save: SaveState; hasExistingProgress: boolean }> {
  const fallback = createDefaultSave();
  const raw = await loadState<Partial<SaveState> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return { save: fallback, hasExistingProgress: false };
  }

  const unlockedSectors = Array.isArray(raw.unlockedSectors)
    ? raw.unlockedSectors.filter((s): s is SectorId => VALID_SECTORS.includes(s as SectorId))
    : ['trapezium_core' as SectorId];
  if (!unlockedSectors.includes('trapezium_core')) {
    unlockedSectors.unshift('trapezium_core');
  }

  const currentSector =
    raw.currentSector && unlockedSectors.includes(raw.currentSector)
      ? raw.currentSector
      : 'trapezium_core';

  const unlockedInstruments = Array.isArray(raw.unlockedInstruments)
    ? raw.unlockedInstruments.filter((i): i is InstrumentId =>
        VALID_INSTRUMENTS.includes(i as InstrumentId),
      )
    : [];

  const activeRaw = raw.activeInstruments ?? ({} as Record<InstrumentId, boolean>);
  const activeInstruments: Record<InstrumentId, boolean> = {
    spectroscopic_filter:
      unlockedInstruments.includes('spectroscopic_filter') &&
      Boolean(activeRaw.spectroscopic_filter),
    heat_map:
      unlockedInstruments.includes('heat_map') && Boolean(activeRaw.heat_map),
    trajectory_tracer:
      unlockedInstruments.includes('trajectory_tracer') &&
      Boolean(activeRaw.trajectory_tracer),
  };

  const analyzedPairIds = Array.isArray(raw.analyzedPairIds)
    ? raw.analyzedPairIds.filter((id): id is string => typeof id === 'string')
    : [];

  const seenPopups = Array.isArray(raw.seenPopups)
    ? (raw.seenPopups.filter((p): p is PopupConceptId => typeof p === 'string'))
    : [];

  const save: SaveState = {
    schemaVersion: 1,
    researchData: Number.isFinite(raw.researchData) ? Math.max(0, Number(raw.researchData)) : 0,
    totalScore: Number.isFinite(raw.totalScore) ? Math.max(0, Number(raw.totalScore)) : 0,
    currentSector,
    unlockedSectors,
    analyzedPairIds,
    unlockedInstruments,
    activeInstruments,
    seenPopups,
    tutorialStep: Number.isFinite(raw.tutorialStep) ? Math.max(0, Math.min(4, Number(raw.tutorialStep))) : 0,
    tutorialComplete: Boolean(raw.tutorialComplete),
  };

  const hasExistingProgress =
    save.analyzedPairIds.length > 0 ||
    save.researchData > 0 ||
    save.unlockedSectors.length > 1 ||
    save.unlockedInstruments.length > 0;

  return { save, hasExistingProgress };
}

export async function persistSurveySave(save: SaveState): Promise<void> {
  await saveState(SAVE_KEY, save);
  const prevHigh = await loadState<number>(HIGH_SCORE_KEY, 0);
  if (save.totalScore > prevHigh) {
    await saveState(HIGH_SCORE_KEY, save.totalScore);
  }
}

export async function resetSurveySave(): Promise<SaveState> {
  await deleteState(SAVE_KEY);
  return createDefaultSave();
}

export function bindSurveyAutoSave(getSave: () => SaveState): () => void {
  return registerAutoSave(() => getSave(), {
    key: SAVE_KEY,
    intervalMs: 10000,
  });
}
