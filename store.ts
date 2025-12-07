import { create } from 'zustand';
import { AppState, HandGestureState } from './types';

interface StoreState {
  appState: AppState;
  progress: number; // 0 (Chaos) to 1 (Formed)
  handState: HandGestureState;
  setAppState: (state: AppState) => void;
  setProgress: (progress: number) => void;
  setHandState: (handState: Partial<HandGestureState>) => void;
  toggleState: () => void;
}

export const useStore = create<StoreState>((set) => ({
  appState: AppState.CHAOS,
  progress: 0,
  handState: { isOpen: true, position: { x: 0, y: 0 } },
  setAppState: (state) => set({ appState: state }),
  setProgress: (progress) => set({ progress }),
  setHandState: (partial) =>
    set((state) => ({ handState: { ...state.handState, ...partial } })),
  toggleState: () =>
    set((state) => ({
      appState: state.appState === AppState.FORMED ? AppState.CHAOS : AppState.FORMED,
      handState: {
        ...state.handState,
        isOpen: state.appState === AppState.FORMED, // If we were formed, we toggle to chaos (open)
      },
    })),
}));