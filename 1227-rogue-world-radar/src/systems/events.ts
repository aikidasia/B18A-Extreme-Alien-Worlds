import EventEmitter from 'eventemitter3';
import type {
  BinaryPairData,
  CalibrationSnapshot,
  InstrumentId,
  PopupConceptId,
  SectorId,
} from '../types';

export interface GameEvents {
  'hud:sync': () => void;
  'calibration:update': (snap: CalibrationSnapshot) => void;
  'pair:locked': (pair: BinaryPairData) => void;
  'popup:trigger': (conceptId: PopupConceptId) => void;
  'tutorial:advance': (minStep: number) => void;
  'sector:switch': (sectorId: SectorId) => void;
  'instrument:toggle': (instrumentId: InstrumentId) => void;
  'toast:show': (message: string) => void;
}

export const gameEvents = new EventEmitter<GameEvents>();
