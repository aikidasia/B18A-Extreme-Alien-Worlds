import EventEmitter from 'eventemitter3';
import type { LabSnapshot, PlanetParams, PropulsionId } from '../types';

export interface LabEvents {
  stateChanged: (snapshot: LabSnapshot) => void;
  sfx: (key: string) => void;
  flightEvent: (payload: {
    type: 'launch' | 'stage' | 'tether_catch' | 'orbit_locked' | 'suborbital_crash' | 'reset';
    title: string;
    body: string;
    tone: 'info' | 'success' | 'warn' | 'danger';
  }) => void;
  milestoneUnlocked: (title: string) => void;
  requestPlanet: (planet: PlanetParams) => void;
  requestPropulsion: (prop: PropulsionId) => void;
  requestLaunch: () => void;
  requestReset: () => void;
  requestSimSpeed: (speed: number) => void;
  requestStartLab: () => void;
}

export const labBus = new EventEmitter<LabEvents>();
