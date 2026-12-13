export const DB_NAME = 'my-tales-db';
export const DB_VERSION = 3;
export const STORE_ENTRIES = 'entries';
export const STORE_SCREENPLAYS = 'screenplays';
export const STORE_WORLDS = 'worlds';
export const STORE_CHARACTERS = 'characters';
export const STORE_CONNECTIONS = 'connections';

let dbPromise: Promise<IDBDatabase> | null = null;

/**
 * Shared IndexedDB connection for My Tales.
 * - Version 1: `entries` (Creative Library + Writing Studio)
 * - Version 2: adds `screenplays` (Professional Screenplay Studio)
 * - Version 3: adds `worlds`, `characters`, and `connections` (Creative Connections)
 *   without modifying or deleting any existing records.
 */
export function openMyTalesDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      dbPromise = null;
      reject(new Error('IndexedDB is not available in this browser environment.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORE_ENTRIES)) {
        const entryStore = db.createObjectStore(STORE_ENTRIES, { keyPath: 'id' });
        entryStore.createIndex('by-category', 'category', { unique: false });
        entryStore.createIndex('by-updatedAt', 'updatedAt', { unique: false });
        entryStore.createIndex('by-lastOpenedAt', 'lastOpenedAt', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORE_SCREENPLAYS)) {
        const screenplayStore = db.createObjectStore(STORE_SCREENPLAYS, { keyPath: 'id' });
        screenplayStore.createIndex('by-updatedAt', 'updatedAt', { unique: false });
        screenplayStore.createIndex('by-lastOpenedAt', 'lastOpenedAt', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORE_WORLDS)) {
        const worldStore = db.createObjectStore(STORE_WORLDS, { keyPath: 'id' });
        worldStore.createIndex('by-updatedAt', 'updatedAt', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORE_CHARACTERS)) {
        const charStore = db.createObjectStore(STORE_CHARACTERS, { keyPath: 'id' });
        charStore.createIndex('by-worldId', 'worldId', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORE_CONNECTIONS)) {
        const connStore = db.createObjectStore(STORE_CONNECTIONS, { keyPath: 'id' });
        connStore.createIndex('by-fromId', 'fromId', { unique: false });
        connStore.createIndex('by-toId', 'toId', { unique: false });
      }
    };

    request.onblocked = () => {
      dbPromise = null;
      reject(
        new Error(
          'Database upgrade is waiting on another open My Tales tab. Close other tabs or reload.'
        )
      );
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      db.onclose = () => {
        dbPromise = null;
      };
      resolve(db);
    };

    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error('Failed to open My Tales local database.'));
    };
  });

  return dbPromise;
}
