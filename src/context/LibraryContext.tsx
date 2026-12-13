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
  deleteLibraryEntry,
  getAllLibraryEntries,
  putLibraryEntry,
} from '../storage/libraryDb';
import {
  normalizeTags,
  type LibraryCategory,
  type LibraryEntry,
  type LibraryEntryInput,
} from '../types/library';

interface LibraryContextValue {
  entries: LibraryEntry[];
  loading: boolean;
  error: string | null;
  allTags: string[];
  recentEntries: LibraryEntry[];
  quickCaptureOpen: boolean;
  quickCaptureDefaultCategory: LibraryCategory;
  openQuickCapture: (category?: LibraryCategory) => void;
  closeQuickCapture: () => void;
  createEntry: (input: LibraryEntryInput) => Promise<LibraryEntry>;
  updateEntry: (id: string, patch: Partial<LibraryEntryInput>) => Promise<LibraryEntry | null>;
  removeEntry: (id: string) => Promise<void>;
  togglePinEntry: (id: string) => Promise<void>;
  markEntryOpened: (id: string) => Promise<void>;
  refreshFromDb: () => Promise<void>;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

function generateEntryId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `mt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<LibraryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quickCaptureOpen, setQuickCaptureOpen] = useState(false);
  const [quickCaptureDefaultCategory, setQuickCaptureDefaultCategory] =
    useState<LibraryCategory>('idea');

  const refreshFromDb = useCallback(async () => {
    try {
      const loaded = await getAllLibraryEntries();
      setEntries(loaded);
      setError(null);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Unable to reload Creative Library from IndexedDB.'
      );
    }
  }, []);

  useEffect(() => {
    let active = true;
    getAllLibraryEntries()
      .then((loaded) => {
        if (!active) return;
        setEntries(loaded);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        const message =
          err instanceof Error ? err.message : 'Unable to access local IndexedDB storage.';
        setError(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const openQuickCapture = useCallback((category: LibraryCategory = 'idea') => {
    setQuickCaptureDefaultCategory(category);
    setQuickCaptureOpen(true);
  }, []);

  const closeQuickCapture = useCallback(() => {
    setQuickCaptureOpen(false);
  }, []);

  const createEntry = useCallback(async (input: LibraryEntryInput): Promise<LibraryEntry> => {
    const now = new Date().toISOString();
    const entry: LibraryEntry = {
      id: generateEntryId(),
      category: input.category,
      title: input.title.trim() || 'Untitled Entry',
      excerpt: (input.excerpt ?? '').trim(),
      content: input.content.trim(),
      richContent: input.richContent,
      themeId: input.themeId,
      tags: normalizeTags(input.tags ?? []),
      pinned: Boolean(input.pinned),
      createdAt: now,
      updatedAt: now,
      lastOpenedAt: now,
    };

    await putLibraryEntry(entry);
    setEntries((prev) => [entry, ...prev]);
    setError(null);
    return entry;
  }, []);

  const updateEntry = useCallback(
    async (id: string, patch: Partial<LibraryEntryInput>): Promise<LibraryEntry | null> => {
      const existing = entries.find((item) => item.id === id);
      if (!existing) return null;

      const now = new Date().toISOString();
      const updated: LibraryEntry = {
        ...existing,
        category: patch.category ?? existing.category,
        title: patch.title !== undefined ? patch.title.trim() || 'Untitled Entry' : existing.title,
        excerpt: patch.excerpt !== undefined ? patch.excerpt.trim() : existing.excerpt,
        content: patch.content !== undefined ? patch.content.trim() : existing.content,
        richContent:
          patch.richContent !== undefined
            ? patch.richContent
            : patch.content !== undefined
              ? undefined
              : existing.richContent,
        themeId: patch.themeId !== undefined ? patch.themeId : existing.themeId,
        tags: patch.tags !== undefined ? normalizeTags(patch.tags) : existing.tags,
        pinned: patch.pinned !== undefined ? patch.pinned : existing.pinned,
        updatedAt: now,
        lastOpenedAt: now,
      };

      await putLibraryEntry(updated);
      setEntries((prev) =>
        prev
          .map((item) => (item.id === id ? updated : item))
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      );
      setError(null);
      return updated;
    },
    [entries]
  );

  const removeEntry = useCallback(async (id: string): Promise<void> => {
    await deleteLibraryEntry(id);
    setEntries((prev) => prev.filter((item) => item.id !== id));
    setError(null);
  }, []);

  const togglePinEntry = useCallback(
    async (id: string): Promise<void> => {
      const existing = entries.find((item) => item.id === id);
      if (!existing) return;
      const updated: LibraryEntry = {
        ...existing,
        pinned: !existing.pinned,
        updatedAt: new Date().toISOString(),
      };
      await putLibraryEntry(updated);
      setEntries((prev) => prev.map((item) => (item.id === id ? updated : item)));
    },
    [entries]
  );

  const markEntryOpened = useCallback(
    async (id: string): Promise<void> => {
      const existing = entries.find((item) => item.id === id);
      if (!existing) return;
      const updated: LibraryEntry = {
        ...existing,
        lastOpenedAt: new Date().toISOString(),
      };
      await putLibraryEntry(updated);
      setEntries((prev) => prev.map((item) => (item.id === id ? updated : item)));
    },
    [entries]
  );

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    for (const entry of entries) {
      for (const tag of entry.tags) {
        tagSet.add(tag);
      }
    }
    return Array.from(tagSet).sort((a, b) => a.localeCompare(b));
  }, [entries]);

  const recentEntries = useMemo(() => {
    return [...entries]
      .sort((a, b) => b.lastOpenedAt.localeCompare(a.lastOpenedAt))
      .slice(0, 4);
  }, [entries]);

  const value = useMemo<LibraryContextValue>(
    () => ({
      entries,
      loading,
      error,
      allTags,
      recentEntries,
      quickCaptureOpen,
      quickCaptureDefaultCategory,
      openQuickCapture,
      closeQuickCapture,
      createEntry,
      updateEntry,
      removeEntry,
      togglePinEntry,
      markEntryOpened,
      refreshFromDb,
    }),
    [
      entries,
      loading,
      error,
      allTags,
      recentEntries,
      quickCaptureOpen,
      quickCaptureDefaultCategory,
      openQuickCapture,
      closeQuickCapture,
      createEntry,
      updateEntry,
      removeEntry,
      togglePinEntry,
      markEntryOpened,
      refreshFromDb,
    ]
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary(): LibraryContextValue {
  const ctx = useContext(LibraryContext);
  if (!ctx) {
    throw new Error('useLibrary must be used within a LibraryProvider');
  }
  return ctx;
}
