import type { CharacterRecord, ConnectionLink, WorldRecord } from '../types/connections';
import {
  openMyTalesDb,
  STORE_CHARACTERS,
  STORE_CONNECTIONS,
  STORE_WORLDS,
} from './db';

async function getAllFromStore<T>(storeName: string): Promise<T[]> {
  const db = await openMyTalesDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const request = store.getAll();
    request.onsuccess = () => resolve((request.result as T[]) ?? []);
    request.onerror = () => reject(request.error ?? new Error(`Failed to read ${storeName}.`));
  });
}

async function putInStore<T>(storeName: string, record: T): Promise<T> {
  const db = await openMyTalesDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(record);
    tx.oncomplete = () => resolve(record);
    tx.onerror = () => reject(tx.error ?? new Error(`Failed to save to ${storeName}.`));
  });
}

async function deleteFromStore(storeName: string, id: string): Promise<void> {
  const db = await openMyTalesDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error(`Failed to delete from ${storeName}.`));
  });
}

export async function getAllWorlds(): Promise<WorldRecord[]> {
  const items = await getAllFromStore<WorldRecord>(STORE_WORLDS);
  return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function putWorld(world: WorldRecord): Promise<WorldRecord> {
  return putInStore(STORE_WORLDS, world);
}

export function deleteWorld(id: string): Promise<void> {
  return deleteFromStore(STORE_WORLDS, id);
}

export async function getAllCharacters(): Promise<CharacterRecord[]> {
  const items = await getAllFromStore<CharacterRecord>(STORE_CHARACTERS);
  return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function putCharacter(character: CharacterRecord): Promise<CharacterRecord> {
  return putInStore(STORE_CHARACTERS, character);
}

export function deleteCharacter(id: string): Promise<void> {
  return deleteFromStore(STORE_CHARACTERS, id);
}

export async function getAllConnections(): Promise<ConnectionLink[]> {
  const items = await getAllFromStore<ConnectionLink>(STORE_CONNECTIONS);
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function putConnection(link: ConnectionLink): Promise<ConnectionLink> {
  return putInStore(STORE_CONNECTIONS, link);
}

export function deleteConnection(id: string): Promise<void> {
  return deleteFromStore(STORE_CONNECTIONS, id);
}
