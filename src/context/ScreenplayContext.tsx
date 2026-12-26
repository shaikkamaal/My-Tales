import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
  createScreenplay: (
    title?: string,
    initial?: Partial<Pick<ScreenplayDocument, 'author' | 'logline' | 'blocks'>>
  ) => Promise<ScreenplayDocument>;
  updateScreenplay: (
    id: string,
    patch: Partial<Pick<ScreenplayDocument, 'title' | 'author' | 'logline' | 'blocks' | 'themeId'>>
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
  const screenplaysRef = useRef<ScreenplayDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const setScreenplaysSynced = useCallback(
    (updater: ScreenplayDocument[] | ((prev: ScreenplayDocument[]) => ScreenplayDocument[])) => {
      setScreenplays((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        screenplaysRef.current = next;
        return next;
      });
    },
    []
  );

  const refreshFromDb = useCallback(async () => {
    try {
      const loaded = await getAllScreenplays();
      setScreenplaysSynced(loaded);
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reload screenplays.');
    }
  }, [setScreenplaysSynced]);

  useEffect(() => {
    let active = true;
    getAllScreenplays()
      .then((loaded) => {
        if (!active) return;
        setScreenplaysSynced(loaded);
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
  }, [setScreenplaysSynced]);

  const createScreenplay = useCallback(
    async (
      title = 'Untitled Screenplay',
      initial?: Partial<Pick<ScreenplayDocument, 'author' | 'logline' | 'blocks'>>
    ) => {
      const now = new Date().toISOString();
      const initialBlocks =
        initial?.blocks && initial.blocks.length > 0 ? initial.blocks : createDefaultBlocks();
      const doc: ScreenplayDocument = {
        id: generateScriptId(),
        title: title.trim() || 'Untitled Screenplay',
        author: (initial?.author ?? '').trim(),
        logline: (initial?.logline ?? '').trim(),
        blocks: initialBlocks,
        createdAt: now,
        updatedAt: now,
        lastOpenedAt: now,
      };
      await putScreenplay(doc);
      setScreenplaysSynced((prev) => [doc, ...prev]);
      setError(null);
      return doc;
    },
    [setScreenplaysSynced]
  );

  const updateScreenplay = useCallback(
    async (
      id: string,
      patch: Partial<{
        title: string;
        author: string;
        logline: string;
        blocks: ScreenplayBlock[];
        themeId: string;
      }>
    ) => {
      const existing = screenplaysRef.current.find((s) => s.id === id);
      if (!existing) return null;

      const now = new Date().toISOString();
      const updated: ScreenplayDocument = {
        ...existing,
        title: patch.title !== undefined ? patch.title.trim() || 'Untitled Screenplay' : existing.title,
        author: patch.author !== undefined ? patch.author : existing.author,
        logline: patch.logline !== undefined ? patch.logline : existing.logline,
        blocks: patch.blocks !== undefined ? patch.blocks : existing.blocks,
        themeId: patch.themeId !== undefined ? patch.themeId : existing.themeId,
        updatedAt: now,
        lastOpenedAt: now,
      };

      await putScreenplay(updated);
      setScreenplaysSynced((prev) =>
        prev
          .map((item) => (item.id === id ? updated : item))
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      );
      setError(null);
      return updated;
    },
    [setScreenplaysSynced]
  );

  const removeScreenplay = useCallback(
    async (id: string) => {
      await deleteScreenplay(id);
      setScreenplaysSynced((prev) => prev.filter((item) => item.id !== id));
      setError(null);
    },
    [setScreenplaysSynced]
  );

  const markScreenplayOpened = useCallback(
    async (id: string) => {
      const existing = screenplaysRef.current.find((s) => s.id === id);
      if (!existing) return;
      const updated: ScreenplayDocument = {
        ...existing,
        lastOpenedAt: new Date().toISOString(),
      };
      await putScreenplay(updated);
      setScreenplaysSynced((prev) => prev.map((item) => (item.id === id ? updated : item)));
    },
    [setScreenplaysSynced]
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
