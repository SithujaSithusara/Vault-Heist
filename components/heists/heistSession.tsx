'use client';

import {
  createContext,
  useContext,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type RefObject,
  type SetStateAction,
} from 'react';
import type { Run } from '@/src/game/run';

type SavedSimulation = {
  runId: string;
  run: Run;
  lastTick: number;
};

type OpenTerminal = {
  runId: string;
  slot: number;
} | null;

type HeistSession = {
  simulationRef: RefObject<SavedSimulation | null>;
  terminal: OpenTerminal;
  setTerminal: Dispatch<SetStateAction<OpenTerminal>>;
};

const HeistSessionContext = createContext<HeistSession | null>(null);

export function HeistSessionProvider({ children }: { children: ReactNode }) {
  const simulationRef = useRef<SavedSimulation | null>(null);
  const [terminal, setTerminal] = useState<OpenTerminal>(null);

  return (
    <HeistSessionContext.Provider value={{ simulationRef, terminal, setTerminal }}>
      {children}
    </HeistSessionContext.Provider>
  );
}

export function useHeistSession() {
  const session = useContext(HeistSessionContext);

  if (!session) {
    throw new Error('HeistFloor requires HeistSessionProvider.');
  }

  return session;
}
