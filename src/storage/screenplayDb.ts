import type { ScreenplayDocument } from '../types/screenplay';
import { openMyTalesDb, STORE_SCREENPLAYS } from './db';

export async function getAllScreenplays(): Promise<ScreenplayDocument[]> {
  const db = await openMyTalesDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SCREENPLAYS, 'readonly');
    const store = tx.objectStore(STORE_SCREENPLAYS);
    const request = store.getAll();

    request.onsuccess = () => {
      const results = (request.result as ScreenplayDocument[]) ?? [];
      results.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      resolve(results);
    };

    request.onerror = () => {
      reject(request.error ?? new Error('Failed to load screenplays from IndexedDB.'));
    };
  });
}

export async function putScreenplay(doc: ScreenplayDocument): Promise<ScreenplayDocument> {
  const db = await openMyTalesDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SCREENPLAYS, 'readwrite');
    const store = tx.objectStore(STORE_SCREENPLAYS);
    store.put(doc);

    tx.oncomplete = () => resolve(doc);
    tx.onerror = () => reject(tx.error ?? new Error('Failed to save screenplay to IndexedDB.'));
  });
}

export async function deleteScreenplay(id: string): Promise<void> {
  const db = await openMyTalesDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SCREENPLAYS, 'readwrite');
    const store = tx.objectStore(STORE_SCREENPLAYS);
    store.delete(id);

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to delete screenplay from IndexedDB.'));
  });
}
