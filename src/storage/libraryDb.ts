import {
  CATEGORY_META_MAP,
  type LibraryCategory,
  type LibraryEntry,
} from '../types/library';
import { openMyTalesDb, STORE_ENTRIES } from './db';

function normalizeLibraryEntry(raw: Partial<LibraryEntry>): LibraryEntry {
  const fallbackNow = new Date().toISOString();
  const category: LibraryCategory =
    raw.category && raw.category in CATEGORY_META_MAP ? raw.category : 'idea';

  const createdAt =
    typeof raw.createdAt === 'string' && raw.createdAt ? raw.createdAt : fallbackNow;
  const updatedAt =
    typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : createdAt;
  const lastOpenedAt =
    typeof raw.lastOpenedAt === 'string' && raw.lastOpenedAt ? raw.lastOpenedAt : updatedAt;

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : `mt-${Date.now()}`,
    category,
    title: typeof raw.title === 'string' && raw.title.trim() ? raw.title : 'Untitled Entry',
    excerpt: typeof raw.excerpt === 'string' ? raw.excerpt : '',
    content: typeof raw.content === 'string' ? raw.content : '',
    richContent: typeof raw.richContent === 'string' ? raw.richContent : undefined,
    themeId: raw.themeId,
    tags: Array.isArray(raw.tags)
      ? raw.tags.filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
      : [],
    pinned: Boolean(raw.pinned),
    createdAt,
    updatedAt,
    lastOpenedAt,
  };
}

export async function getAllLibraryEntries(): Promise<LibraryEntry[]> {
  const db = await openMyTalesDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ENTRIES, 'readonly');
    const store = tx.objectStore(STORE_ENTRIES);
    const request = store.getAll();

    request.onsuccess = () => {
      const rawResults = Array.isArray(request.result)
        ? (request.result as Partial<LibraryEntry>[])
        : [];
      const results = rawResults
        .filter((item) => item && typeof item === 'object' && typeof item.id === 'string')
        .map(normalizeLibraryEntry);
      results.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
      resolve(results);
    };

    request.onerror = () => {
      reject(request.error ?? new Error('Failed to load Creative Library entries.'));
    };
  });
}

export async function putLibraryEntry(entry: LibraryEntry): Promise<LibraryEntry> {
  const db = await openMyTalesDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ENTRIES, 'readwrite');
    const store = tx.objectStore(STORE_ENTRIES);
    store.put(entry);

    tx.oncomplete = () => resolve(entry);
    tx.onerror = () => reject(tx.error ?? new Error('Failed to save entry to IndexedDB.'));
  });
}

export async function deleteLibraryEntry(id: string): Promise<void> {
  const db = await openMyTalesDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ENTRIES, 'readwrite');
    const store = tx.objectStore(STORE_ENTRIES);
    store.delete(id);

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to delete entry from IndexedDB.'));
  });
}
