import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  deleteScreenplay,
  getAllScreenplays,
  putScreenplay,
} from '../storage/screenplayDb';
import {
  createDefaultBlocks,
  type ScreenplayBlock,
  type ScreenplayDocument,
} from '../types/screenplay';

interface ScreenplayContextValue {
  screenplays: ScreenplayDocument[];
  loading: boolean;
  error: string | null;
  createScreenplay: (title?: string) => Promise<ScreenplayDocument>;
  updateScreenplay: (
    id: string,
    patch: Partial<Pick<ScreenplayDocument, 'title' | 'author' | 'logline' | 'blocks'>>
  ) => Promise<ScreenplayDocument | null>;
  removeScreenplay: (id: string) => Promise<void>;
  markScreenplayOpened: (id: string) => Promise<void>;
  refreshFromDb: () => Promise<void>;
}

const ScreenplayContext = createContext<ScreenplayContextValue | null>(null);

function generateScriptId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sp-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function ScreenplayProvider({ children }: { children: ReactNode }) {
  const [screenplays, setScreenplays] = useState<ScreenplayDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshFromDb = useCallback(async () => {
    try {
      const loaded = await getAllScreenplays();
      setScreenplays(loaded);
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reload screenplays.');
    }
  }, []);

  useEffect(() => {
    let active = true;
    getAllScreenplays()
      .then((loaded) => {
        if (!active) return;
        setScreenplays(loaded);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load screenplays.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const createScreenplay = useCallback(async (title = 'Untitled Screenplay') => {
    const now = new Date().toISOString();
    const doc: ScreenplayDocument = {
      id: generateScriptId(),
      title: title.trim() || 'Untitled Screenplay',
      author: '',
      logline: '',
      blocks: createDefaultBlocks(),
      createdAt: now,
      updatedAt: now,
      lastOpenedAt: now,
    };
    await putScreenplay(doc);
    setScreenplays((prev) => [doc, ...prev]);
    setError(null);
    return doc;
  }, []);

  const updateScreenplay = useCallback(
    async (
      id: string,
      patch: Partial<{ title: string; author: string; logline: string; blocks: ScreenplayBlock[] }>
    ) => {
      const existing = screenplays.find((s) => s.id === id);
      if (!existing) return null;

      const now = new Date().toISOString();
      const updated: ScreenplayDocument = {
        ...existing,
        title: patch.title !== undefined ? patch.title.trim() || 'Untitled Screenplay' : existing.title,
        author: patch.author !== undefined ? patch.author : existing.author,
        logline: patch.logline !== undefined ? patch.logline : existing.logline,
        blocks: patch.blocks !== undefined ? patch.blocks : existing.blocks,
        updatedAt: now,
        lastOpenedAt: now,
      };

      await putScreenplay(updated);
      setScreenplays((prev) =>
        prev
          .map((item) => (item.id === id ? updated : item))
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      );
      setError(null);
      return updated;
    },
    [screenplays]
  );

  const removeScreenplay = useCallback(async (id: string) => {
    await deleteScreenplay(id);
    setScreenplays((prev) => prev.filter((item) => item.id !== id));
    setError(null);
  }, []);

  const markScreenplayOpened = useCallback(
    async (id: string) => {
      const existing = screenplays.find((s) => s.id === id);
      if (!existing) return;
      const updated: ScreenplayDocument = {
        ...existing,
        lastOpenedAt: new Date().toISOString(),
      };
      await putScreenplay(updated);
      setScreenplays((prev) => prev.map((item) => (item.id === id ? updated : item)));
    },
    [screenplays]
  );

  const value = useMemo<ScreenplayContextValue>(
    () => ({
      screenplays,
      loading,
      error,
      createScreenplay,
      updateScreenplay,
      removeScreenplay,
      markScreenplayOpened,
      refreshFromDb,
    }),
    [
      screenplays,
      loading,
      error,
      createScreenplay,
      updateScreenplay,
      removeScreenplay,
      markScreenplayOpened,
      refreshFromDb,
    ]
  );

  return <ScreenplayContext.Provider value={value}>{children}</ScreenplayContext.Provider>;
}

export function useScreenplays(): ScreenplayContextValue {
  const ctx = useContext(ScreenplayContext);
  if (!ctx) {
    throw new Error('useScreenplays must be used within a ScreenplayProvider');
  }
  return ctx;
}
