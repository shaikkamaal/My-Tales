import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { LibraryCategory } from '../types/library';

export type ScanTarget = LibraryCategory | 'screenplay';

interface ScannerContextValue {
  scannerOpen: boolean;
  defaultTarget: ScanTarget;
  openScanner: (target?: ScanTarget) => void;
  closeScanner: () => void;
}

const ScannerContext = createContext<ScannerContextValue | null>(null);

export function ScannerProvider({ children }: { children: ReactNode }) {
  const [scannerOpen, setScannerOpen] = useState(false);
  const [defaultTarget, setDefaultTarget] = useState<ScanTarget>('story');

  const openScanner = useCallback((target: ScanTarget = 'story') => {
    setDefaultTarget(target);
    setScannerOpen(true);
  }, []);

  const closeScanner = useCallback(() => {
    setScannerOpen(false);
  }, []);

  const value = useMemo<ScannerContextValue>(
    () => ({
      scannerOpen,
      defaultTarget,
      openScanner,
      closeScanner,
    }),
    [scannerOpen, defaultTarget, openScanner, closeScanner]
  );

  return <ScannerContext.Provider value={value}>{children}</ScannerContext.Provider>;
}

export function useScanner(): ScannerContextValue {
  const ctx = useContext(ScannerContext);
  if (!ctx) {
    throw new Error('useScanner must be used within a ScannerProvider');
  }
  return ctx;
}
