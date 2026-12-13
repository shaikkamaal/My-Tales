import type { LibraryEntry } from '../types/library';
import { openMyTalesDb, STORE_ENTRIES } from './db';

export async function getAllLibraryEntries(): Promise<LibraryEntry[]> {
  const db = await openMyTalesDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ENTRIES, 'readonly');
    const store = tx.objectStore(STORE_ENTRIES);
    const request = store.getAll();

    request.onsuccess = () => {
      const results = (request.result as LibraryEntry[]) ?? [];
      results.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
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
