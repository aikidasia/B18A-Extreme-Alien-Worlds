import EventEmitter from 'eventemitter3';
import { ConceptPopup, ProbeReading, WavelengthFilter } from './types';

export interface GameEvents {
  'scene:ready': () => void;
  'game:start': () => void;
  'game:restart': () => void;
  'filter:request': (filter: WavelengthFilter) => void;
  'filter:changed': (filter: WavelengthFilter) => void;
  'timelapse:set': (years: number) => void;
  'timelapse:toggle': (playing: boolean) => void;
  'timelapse:updated': (years: number, playing: boolean) => void;
  'probe:reading': (reading: ProbeReading) => void;
  'protostar:discovered': (id: string, count: number, total: number) => void;
  'knot:unveiled': (name: string) => void;
  'concept:trigger': (popup: ConceptPopup) => void;
  'tutorial:update': (step: number, completed: boolean) => void;
  'mission:complete': (score: number) => void;
  'sfx:play': (key: 'filter_switch' | 'probe_scan' | 'jet_chime' | 'ui_click' | 'knot_reveal') => void;
}

export const gameEvents = new EventEmitter<GameEvents>();
