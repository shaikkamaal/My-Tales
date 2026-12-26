import { createDefaultBlocks, type ScreenplayDocument } from '../types/screenplay';
import { openMyTalesDb, STORE_SCREENPLAYS } from './db';

function normalizeScreenplay(raw: Partial<ScreenplayDocument>): ScreenplayDocument {
  const fallbackNow = new Date().toISOString();
  const createdAt =
    typeof raw.createdAt === 'string' && raw.createdAt ? raw.createdAt : fallbackNow;
  const updatedAt =
    typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : createdAt;
  const lastOpenedAt =
    typeof raw.lastOpenedAt === 'string' && raw.lastOpenedAt ? raw.lastOpenedAt : updatedAt;

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : `sp-${Date.now()}`,
    title:
      typeof raw.title === 'string' && raw.title.trim() ? raw.title : 'Untitled Screenplay',
    author: typeof raw.author === 'string' ? raw.author : '',
    logline: typeof raw.logline === 'string' ? raw.logline : '',
    blocks: Array.isArray(raw.blocks) && raw.blocks.length > 0 ? raw.blocks : createDefaultBlocks(),
    themeId: typeof raw.themeId === 'string' ? raw.themeId : undefined,
    createdAt,
    updatedAt,
    lastOpenedAt,
  };
}

export async function getAllScreenplays(): Promise<ScreenplayDocument[]> {
  const db = await openMyTalesDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SCREENPLAYS, 'readonly');
    const store = tx.objectStore(STORE_SCREENPLAYS);
    const request = store.getAll();

    request.onsuccess = () => {
      const rawResults = Array.isArray(request.result)
        ? (request.result as Partial<ScreenplayDocument>[])
        : [];
      const results = rawResults
        .filter((item) => item && typeof item === 'object' && typeof item.id === 'string')
        .map(normalizeScreenplay);
      results.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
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
