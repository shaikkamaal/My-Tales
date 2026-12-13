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
  deleteCharacter,
  deleteConnection,
  deleteWorld,
  getAllCharacters,
  getAllConnections,
  getAllWorlds,
  putCharacter,
  putConnection,
  putWorld,
} from '../storage/connectionsDb';
import type {
  CharacterRecord,
  ConnectionEntityKind,
  ConnectionLink,
  WorldRecord,
} from '../types/connections';
import { normalizeTags } from '../types/library';

interface WorldInput {
  name: string;
  genre?: string;
  summary?: string;
  rules?: string;
}

interface CharacterInput {
  name: string;
  role?: string;
  archetype?: string;
  traits?: string[];
  bio?: string;
  worldId?: string;
}

interface ConnectionInput {
  fromKind: ConnectionEntityKind;
  fromId: string;
  toKind: ConnectionEntityKind;
  toId: string;
  relationLabel: string;
  note?: string;
}

interface ConnectionsContextValue {
  worlds: WorldRecord[];
  characters: CharacterRecord[];
  connections: ConnectionLink[];
  loading: boolean;
  error: string | null;
  createWorld: (input: WorldInput) => Promise<WorldRecord>;
  updateWorld: (id: string, patch: Partial<WorldInput>) => Promise<WorldRecord | null>;
  removeWorld: (id: string) => Promise<void>;
  createCharacter: (input: CharacterInput) => Promise<CharacterRecord>;
  updateCharacter: (id: string, patch: Partial<CharacterInput>) => Promise<CharacterRecord | null>;
  removeCharacter: (id: string) => Promise<void>;
  createConnection: (input: ConnectionInput) => Promise<ConnectionLink>;
  removeConnection: (id: string) => Promise<void>;
  getConnectionsForEntity: (kind: ConnectionEntityKind, id: string) => ConnectionLink[];
  refreshFromDb: () => Promise<void>;
}

const ConnectionsContext = createContext<ConnectionsContextValue | null>(null);

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function ConnectionsProvider({ children }: { children: ReactNode }) {
  const [worlds, setWorlds] = useState<WorldRecord[]>([]);
  const [characters, setCharacters] = useState<CharacterRecord[]>([]);
  const [connections, setConnections] = useState<ConnectionLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshFromDb = useCallback(async () => {
    try {
      const [w, c, l] = await Promise.all([
        getAllWorlds(),
        getAllCharacters(),
        getAllConnections(),
      ]);
      setWorlds(w);
      setCharacters(c);
      setConnections(l);
      setError(null);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Unable to reload Creative Connections database.'
      );
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([getAllWorlds(), getAllCharacters(), getAllConnections()])
      .then(([w, c, l]) => {
        if (!active) return;
        setWorlds(w);
        setCharacters(c);
        setConnections(l);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Unable to load Creative Connections database.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const createWorld = useCallback(async (input: WorldInput): Promise<WorldRecord> => {
    const now = new Date().toISOString();
    const record: WorldRecord = {
      id: makeId('wld'),
      name: input.name.trim() || 'Untitled World',
      genre: (input.genre ?? '').trim(),
      summary: (input.summary ?? '').trim(),
      rules: (input.rules ?? '').trim(),
      createdAt: now,
      updatedAt: now,
    };
    await putWorld(record);
    setWorlds((prev) => [record, ...prev]);
    setError(null);
    return record;
  }, []);

  const updateWorld = useCallback(
    async (id: string, patch: Partial<WorldInput>): Promise<WorldRecord | null> => {
      const existing = worlds.find((w) => w.id === id);
      if (!existing) return null;
      const updated: WorldRecord = {
        ...existing,
        name: patch.name !== undefined ? patch.name.trim() || 'Untitled World' : existing.name,
        genre: patch.genre !== undefined ? patch.genre.trim() : existing.genre,
        summary: patch.summary !== undefined ? patch.summary.trim() : existing.summary,
        rules: patch.rules !== undefined ? patch.rules.trim() : existing.rules,
        updatedAt: new Date().toISOString(),
      };
      await putWorld(updated);
      setWorlds((prev) =>
        prev.map((w) => (w.id === id ? updated : w)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      );
      return updated;
    },
    [worlds]
  );

  const removeWorld = useCallback(
    async (id: string): Promise<void> => {
      await deleteWorld(id);

      // Clear worldId on characters that belonged to this world
      const affectedChars = characters.filter((c) => c.worldId === id);
      if (affectedChars.length > 0) {
        const now = new Date().toISOString();
        const updatedChars = affectedChars.map((c) => ({ ...c, worldId: undefined, updatedAt: now }));
        await Promise.all(updatedChars.map((c) => putCharacter(c)));
        setCharacters((prev) =>
          prev.map((c) => (c.worldId === id ? { ...c, worldId: undefined, updatedAt: now } : c))
        );
      }

      // Remove connections referencing this world
      const orphanLinks = connections.filter(
        (l) => (l.fromKind === 'world' && l.fromId === id) || (l.toKind === 'world' && l.toId === id)
      );
      if (orphanLinks.length > 0) {
        await Promise.all(orphanLinks.map((l) => deleteConnection(l.id)));
        const orphanSet = new Set(orphanLinks.map((l) => l.id));
        setConnections((prev) => prev.filter((l) => !orphanSet.has(l.id)));
      }

      setWorlds((prev) => prev.filter((w) => w.id !== id));
    },
    [characters, connections]
  );

  const createCharacter = useCallback(async (input: CharacterInput): Promise<CharacterRecord> => {
    const now = new Date().toISOString();
    const record: CharacterRecord = {
      id: makeId('chr'),
      name: input.name.trim() || 'Unnamed Character',
      role: (input.role ?? '').trim(),
      archetype: (input.archetype ?? '').trim(),
      traits: normalizeTags(input.traits ?? []),
      bio: (input.bio ?? '').trim(),
      worldId: input.worldId || undefined,
      createdAt: now,
      updatedAt: now,
    };
    await putCharacter(record);
    setCharacters((prev) => [record, ...prev]);
    setError(null);
    return record;
  }, []);

  const updateCharacter = useCallback(
    async (id: string, patch: Partial<CharacterInput>): Promise<CharacterRecord | null> => {
      const existing = characters.find((c) => c.id === id);
      if (!existing) return null;
      const updated: CharacterRecord = {
        ...existing,
        name: patch.name !== undefined ? patch.name.trim() || 'Unnamed Character' : existing.name,
        role: patch.role !== undefined ? patch.role.trim() : existing.role,
        archetype: patch.archetype !== undefined ? patch.archetype.trim() : existing.archetype,
        traits: patch.traits !== undefined ? normalizeTags(patch.traits) : existing.traits,
        bio: patch.bio !== undefined ? patch.bio.trim() : existing.bio,
        worldId: patch.worldId !== undefined ? patch.worldId || undefined : existing.worldId,
        updatedAt: new Date().toISOString(),
      };
      await putCharacter(updated);
      setCharacters((prev) =>
        prev.map((c) => (c.id === id ? updated : c)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      );
      return updated;
    },
    [characters]
  );

  const removeCharacter = useCallback(
    async (id: string): Promise<void> => {
      await deleteCharacter(id);
      const orphanLinks = connections.filter(
        (l) =>
          (l.fromKind === 'character' && l.fromId === id) ||
          (l.toKind === 'character' && l.toId === id)
      );
      if (orphanLinks.length > 0) {
        await Promise.all(orphanLinks.map((l) => deleteConnection(l.id)));
        const orphanSet = new Set(orphanLinks.map((l) => l.id));
        setConnections((prev) => prev.filter((l) => !orphanSet.has(l.id)));
      }
      setCharacters((prev) => prev.filter((c) => c.id !== id));
    },
    [connections]
  );

  const createConnection = useCallback(async (input: ConnectionInput): Promise<ConnectionLink> => {
    const link: ConnectionLink = {
      id: makeId('lnk'),
      fromKind: input.fromKind,
      fromId: input.fromId,
      toKind: input.toKind,
      toId: input.toId,
      relationLabel: input.relationLabel.trim() || 'Connected to',
      note: (input.note ?? '').trim(),
      createdAt: new Date().toISOString(),
    };
    await putConnection(link);
    setConnections((prev) => [link, ...prev]);
    setError(null);
    return link;
  }, []);

  const removeConnection = useCallback(async (id: string): Promise<void> => {
    await deleteConnection(id);
    setConnections((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const getConnectionsForEntity = useCallback(
    (kind: ConnectionEntityKind, id: string) =>
      connections.filter(
        (l) => (l.fromKind === kind && l.fromId === id) || (l.toKind === kind && l.toId === id)
      ),
    [connections]
  );

  const value = useMemo<ConnectionsContextValue>(
    () => ({
      worlds,
      characters,
      connections,
      loading,
      error,
      createWorld,
      updateWorld,
      removeWorld,
      createCharacter,
      updateCharacter,
      removeCharacter,
      createConnection,
      removeConnection,
      getConnectionsForEntity,
      refreshFromDb,
    }),
    [
      worlds,
      characters,
      connections,
      loading,
      error,
      createWorld,
      updateWorld,
      removeWorld,
      createCharacter,
      updateCharacter,
      removeCharacter,
      createConnection,
      removeConnection,
      getConnectionsForEntity,
      refreshFromDb,
    ]
  );

  return <ConnectionsContext.Provider value={value}>{children}</ConnectionsContext.Provider>;
}

export function useConnections(): ConnectionsContextValue {
  const ctx = useContext(ConnectionsContext);
  if (!ctx) {
    throw new Error('useConnections must be used within a ConnectionsProvider');
  }
  return ctx;
}
