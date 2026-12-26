import {
  openMyTalesDb,
  STORE_CHARACTERS,
  STORE_CONNECTIONS,
  STORE_ENTRIES,
  STORE_SCREENPLAYS,
  STORE_WORLDS,
} from '../storage/db';
import { getAllLibraryEntries } from '../storage/libraryDb';
import { getAllScreenplays } from '../storage/screenplayDb';
import {
  getAllCharacters,
  getAllConnections,
  getAllWorlds,
} from '../storage/connectionsDb';
import type {
  CharacterRecord,
  ConnectionLink,
  WorldRecord,
} from '../types/connections';
import type { LibraryEntry } from '../types/library';
import type { ScreenplayDocument } from '../types/screenplay';

const PREFERENCES_STORAGE_KEY = 'my-tales:preferences:v1';
const LAST_BACKUP_STORAGE_KEY = 'my-tales:last-backup-at';
const RECOVERY_SNAPSHOT_KEY = 'my-tales:recovery-snapshot';

export interface BackupPreferencesSnapshot {
  appearance?: 'light' | 'dark';
  showOpeningReveal?: boolean;
  bioscopeSoundEnabled?: boolean;
  bioscopeSkipIntro?: boolean;
  /** Legacy fields preserved for v1-v3 backup compatibility. */
  showThemeTransitions?: boolean;
  cleanWritingMode?: boolean;
  globalTheme?: string;
}

export interface MyTalesBackupPayload {
  app: 'My Tales';
  schemaVersion: 1;
  appVersion: string;
  exportedAt: string;
  preferences?: BackupPreferencesSnapshot;
  data: {
    entries: LibraryEntry[];
    screenplays: ScreenplayDocument[];
    worlds: WorldRecord[];
    characters: CharacterRecord[];
    connections: ConnectionLink[];
  };
}

export interface BackupSummary {
  entries: number;
  screenplays: number;
  worlds: number;
  characters: number;
  connections: number;
  exportedAt: string;
  appVersion: string;
}

export type BackupValidationResult =
  | { ok: true; payload: MyTalesBackupPayload; summary: BackupSummary }
  | { ok: false; error: string };

export interface RecoverySnapshotInfo {
  savedAt: string;
  summary: BackupSummary;
}

export function getLastBackupTimestamp(): string | null {
  try {
    return window.localStorage.getItem(LAST_BACKUP_STORAGE_KEY);
  } catch {
    return null;
  }
}

function recordBackupTimestamp(iso: string): void {
  try {
    window.localStorage.setItem(LAST_BACKUP_STORAGE_KEY, iso);
  } catch {
    // Ignore storage restriction errors.
  }
}

export async function buildBackupSnapshot(): Promise<MyTalesBackupPayload> {
  const [entries, screenplays, worlds, characters, connections] = await Promise.all([
    getAllLibraryEntries(),
    getAllScreenplays(),
    getAllWorlds(),
    getAllCharacters(),
    getAllConnections(),
  ]);

  let preferences: BackupPreferencesSnapshot | undefined;
  try {
    const rawPrefs = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (rawPrefs) {
      preferences = JSON.parse(rawPrefs) as BackupPreferencesSnapshot;
    }
  } catch {
    preferences = undefined;
  }

  return {
    app: 'My Tales',
    schemaVersion: 1,
    appVersion: '4.0.0',
    exportedAt: new Date().toISOString(),
    preferences,
    data: {
      entries,
      screenplays,
      worlds,
      characters,
      connections,
    },
  };
}

export async function downloadBackupJson(): Promise<MyTalesBackupPayload> {
  const snapshot = await buildBackupSnapshot();
  const datePart = snapshot.exportedAt.slice(0, 10);
  const filename = `my-tales-backup-${datePart}.json`;
  const jsonText = JSON.stringify(snapshot, null, 2);
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  recordBackupTimestamp(snapshot.exportedAt);
  return snapshot;
}

function hasStringId(item: unknown): item is { id: string } {
  return (
    typeof item === 'object' &&
    item !== null &&
    typeof (item as { id?: unknown }).id === 'string' &&
    (item as { id: string }).id.trim().length > 0
  );
}

export function validateBackupJson(rawText: string): BackupValidationResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'The selected file is not valid JSON.' };
  }

  if (typeof parsed !== 'object' || parsed === null) {
    return { ok: false, error: 'Invalid backup structure: expected a JSON object.' };
  }

  const candidate = parsed as Partial<MyTalesBackupPayload>;
  if (candidate.app !== 'My Tales') {
    return {
      ok: false,
      error: 'Unrecognized backup file. Expected a My Tales backup ("app": "My Tales").',
    };
  }

  if (candidate.schemaVersion !== 1) {
    return {
      ok: false,
      error: `Unsupported backup schema version (${String(candidate.schemaVersion ?? 'unknown')}).`,
    };
  }

  if (typeof candidate.data !== 'object' || candidate.data === null) {
    return { ok: false, error: 'Backup file is missing its "data" collection.' };
  }

  const d = candidate.data as Partial<MyTalesBackupPayload['data']>;
  const entries = Array.isArray(d.entries) ? d.entries.filter(hasStringId) : null;
  const screenplays = Array.isArray(d.screenplays) ? d.screenplays.filter(hasStringId) : null;
  const worlds = Array.isArray(d.worlds) ? d.worlds.filter(hasStringId) : [];
  const characters = Array.isArray(d.characters) ? d.characters.filter(hasStringId) : [];
  const connections = Array.isArray(d.connections) ? d.connections.filter(hasStringId) : [];

  if (!entries || !screenplays) {
    return {
      ok: false,
      error: 'Backup "data" must include valid "entries" and "screenplays" arrays.',
    };
  }

  const exportedAt =
    typeof candidate.exportedAt === 'string'
      ? candidate.exportedAt
      : new Date().toISOString();
  const appVersion =
    typeof candidate.appVersion === 'string' ? candidate.appVersion : '1.x';

  const normalizedPayload: MyTalesBackupPayload = {
    app: 'My Tales',
    schemaVersion: 1,
    appVersion,
    exportedAt,
    preferences: candidate.preferences,
    data: {
      entries,
      screenplays,
      worlds,
      characters,
      connections,
    },
  };

  return {
    ok: true,
    payload: normalizedPayload,
    summary: {
      entries: entries.length,
      screenplays: screenplays.length,
      worlds: worlds.length,
      characters: characters.length,
      connections: connections.length,
      exportedAt,
      appVersion,
    },
  };
}

async function savePreRestoreRecoverySnapshot(): Promise<void> {
  try {
    const currentSnapshot = await buildBackupSnapshot();
    const record = {
      savedAt: new Date().toISOString(),
      payload: currentSnapshot,
    };
    window.localStorage.setItem(RECOVERY_SNAPSHOT_KEY, JSON.stringify(record));
  } catch {
    // Non-fatal if localStorage quota is exceeded by a very large manuscript archive.
  }
}

export function getRecoverySnapshotInfo(): RecoverySnapshotInfo | null {
  try {
    const raw = window.localStorage.getItem(RECOVERY_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { savedAt?: string; payload?: MyTalesBackupPayload };
    if (!parsed.savedAt || !parsed.payload) return null;
    const validation = validateBackupJson(JSON.stringify(parsed.payload));
    if (!validation.ok) return null;
    return {
      savedAt: parsed.savedAt,
      summary: validation.summary,
    };
  } catch {
    return null;
  }
}

export async function restoreBackupSnapshot(
  payload: MyTalesBackupPayload,
  mode: 'merge' | 'replace'
): Promise<BackupSummary> {
  if (mode === 'replace') {
    await savePreRestoreRecoverySnapshot();
  }

  const db = await openMyTalesDb();
  const stores = [
    STORE_ENTRIES,
    STORE_SCREENPLAYS,
    STORE_WORLDS,
    STORE_CHARACTERS,
    STORE_CONNECTIONS,
  ];

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(stores, 'readwrite');

    const entryStore = tx.objectStore(STORE_ENTRIES);
    const screenplayStore = tx.objectStore(STORE_SCREENPLAYS);
    const worldStore = tx.objectStore(STORE_WORLDS);
    const charStore = tx.objectStore(STORE_CHARACTERS);
    const connStore = tx.objectStore(STORE_CONNECTIONS);

    if (mode === 'replace') {
      entryStore.clear();
      screenplayStore.clear();
      worldStore.clear();
      charStore.clear();
      connStore.clear();
    }

    for (const item of payload.data.entries) entryStore.put(item);
    for (const item of payload.data.screenplays) screenplayStore.put(item);
    for (const item of payload.data.worlds) worldStore.put(item);
    for (const item of payload.data.characters) charStore.put(item);
    for (const item of payload.data.connections) connStore.put(item);

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to restore backup into IndexedDB.'));
  });

  if (mode === 'replace' && payload.preferences) {
    try {
      const currentRaw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
      const current = currentRaw ? (JSON.parse(currentRaw) as Record<string, unknown>) : {};
      window.localStorage.setItem(
        PREFERENCES_STORAGE_KEY,
        JSON.stringify({ ...current, ...payload.preferences })
      );
    } catch {
      // Ignore preference write failure.
    }
  }

  return {
    entries: payload.data.entries.length,
    screenplays: payload.data.screenplays.length,
    worlds: payload.data.worlds.length,
    characters: payload.data.characters.length,
    connections: payload.data.connections.length,
    exportedAt: payload.exportedAt,
    appVersion: payload.appVersion,
  };
}

export async function restoreRecoverySnapshot(): Promise<BackupSummary | null> {
  try {
    const raw = window.localStorage.getItem(RECOVERY_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { payload?: MyTalesBackupPayload };
    if (!parsed.payload) return null;
    const validation = validateBackupJson(JSON.stringify(parsed.payload));
    if (!validation.ok) return null;

    const db = await openMyTalesDb();
    const stores = [
      STORE_ENTRIES,
      STORE_SCREENPLAYS,
      STORE_WORLDS,
      STORE_CHARACTERS,
      STORE_CONNECTIONS,
    ];

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(stores, 'readwrite');
      tx.objectStore(STORE_ENTRIES).clear();
      tx.objectStore(STORE_SCREENPLAYS).clear();
      tx.objectStore(STORE_WORLDS).clear();
      tx.objectStore(STORE_CHARACTERS).clear();
      tx.objectStore(STORE_CONNECTIONS).clear();

      for (const item of validation.payload.data.entries) tx.objectStore(STORE_ENTRIES).put(item);
      for (const item of validation.payload.data.screenplays)
        tx.objectStore(STORE_SCREENPLAYS).put(item);
      for (const item of validation.payload.data.worlds) tx.objectStore(STORE_WORLDS).put(item);
      for (const item of validation.payload.data.characters)
        tx.objectStore(STORE_CHARACTERS).put(item);
      for (const item of validation.payload.data.connections)
        tx.objectStore(STORE_CONNECTIONS).put(item);

      tx.oncomplete = () => resolve();
      tx.onerror = () =>
        reject(tx.error ?? new Error('Failed to restore previous recovery snapshot.'));
    });

    return validation.summary;
  } catch {
    return null;
  }
}

export function formatBytes(bytes: number | null): string {
  if (bytes === null) return 'Unavailable';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
