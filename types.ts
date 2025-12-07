import { Vector3 } from 'three';

export enum AppState {
  CHAOS = 'CHAOS',
  FORMED = 'FORMED',
}

export interface TreeElementData {
  id: string;
  chaosPos: Vector3;
  targetPos: Vector3;
  color?: string;
  scale?: number;
  rotation?: [number, number, number];
}

export interface HandGestureState {
  isOpen: boolean; // True = Chaos, False = Formed
  position: { x: number; y: number }; // Normalized -1 to 1
}