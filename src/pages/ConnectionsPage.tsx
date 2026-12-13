import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  BookOpen,
  Clapperboard,
  Globe2,
  Link2,
  Network,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useConnections } from '../context/ConnectionsContext';
import { useLibrary } from '../context/LibraryContext';
import { useScreenplays } from '../context/ScreenplayContext';
import {
  ENTITY_KIND_LABELS,
  RELATION_PRESETS,
  type CharacterRecord,
  type ConnectionEntityKind,
  type WorldRecord,
} from '../types/connections';
import { parseTagsInput } from '../types/library';
import { extractCharacterNames } from '../types/screenplay';
import './ConnectionsPage.css';

type ConnectionsTab = 'links' | 'characters' | 'worlds';

interface EntityOption {
  kind: ConnectionEntityKind;
  id: string;
  label: string;
  subtitle: string;
  href?: string;
}

function EntityKindIcon({ kind }: { kind: ConnectionEntityKind }) {
  const props = { size: 14, strokeWidth: 1.7, 'aria-hidden': true as const };
  switch (kind) {
    case 'world':
      return <Globe2 {...props} />;
    case 'character':
      return <UserRound {...props} />;
    case 'entry':
      return <BookOpen {...props} />;
    case 'screenplay':
      return <Clapperboard {...props} />;
  }
}

export function ConnectionsPage() {
  const {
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
  } = useConnections();

  const { entries } = useLibrary();
  const { screenplays } = useScreenplays();

  const [activeTab, setActiveTab] = useState<ConnectionsTab>('links');
  const [searchQuery, setSearchQuery] = useState('');

  // Connection builder state
  const [fromKind, setFromKind] = useState<ConnectionEntityKind>('character');
  const [fromId, setFromId] = useState('');
  const [toKind, setToKind] = useState<ConnectionEntityKind>('entry');
  const [toId, setToId] = useState('');
  const [relationLabel, setRelationLabel] = useState<string>(RELATION_PRESETS[0]);
  const [linkNote, setLinkNote] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);

  // Character form state
  const [charFormOpen, setCharFormOpen] = useState(false);
  const [editingChar, setEditingChar] = useState<CharacterRecord | null>(null);
  const [charName, setCharName] = useState('');
  const [charRole, setCharRole] = useState('');
  const [charArchetype, setCharArchetype] = useState('');
  const [charTraits, setCharTraits] = useState('');
  const [charWorldId, setCharWorldId] = useState('');
  const [charBio, setCharBio] = useState('');
  const [confirmDeleteCharId, setConfirmDeleteCharId] = useState<string | null>(null);

  // World form state
  const [worldFormOpen, setWorldFormOpen] = useState(false);
  const [editingWorld, setEditingWorld] = useState<WorldRecord | null>(null);
  const [worldName, setWorldName] = useState('');
  const [worldGenre, setWorldGenre] = useState('');
  const [worldSummary, setWorldSummary] = useState('');
  const [worldRules, setWorldRules] = useState('');
  const [confirmDeleteWorldId, setConfirmDeleteWorldId] = useState<string | null>(null);

  const [importNotice, setImportNotice] = useState<string | null>(null);

  // Unified entity directory for resolving names & deep links
  const entityMap = useMemo(() => {
    const map = new Map<string, EntityOption>();
    for (const w of worlds) {
      map.set(`world:${w.id}`, {
        kind: 'world',
        id: w.id,
        label: w.name,
        subtitle: w.genre || 'Fictional World',
      });
    }
    for (const c of characters) {
      map.set(`character:${c.id}`, {
        kind: 'character',
        id: c.id,
        label: c.name,
        subtitle: c.role || c.archetype || 'Character',
      });
    }
    for (const e of entries) {
      map.set(`entry:${e.id}`, {
        kind: 'entry',
        id: e.id,
        label: e.title,
        subtitle: e.category,
        href: `/studio/${encodeURIComponent(e.id)}`,
      });
    }
    for (const s of screenplays) {
      map.set(`screenplay:${s.id}`, {
        kind: 'screenplay',
        id: s.id,
        label: s.title,
        subtitle: 'Screenplay',
        href: `/screenplay/${encodeURIComponent(s.id)}`,
      });
    }
    return map;
  }, [worlds, characters, entries, screenplays]);

  const optionsByKind = useMemo<Record<ConnectionEntityKind, EntityOption[]>>(() => {
    const grouped: Record<ConnectionEntityKind, EntityOption[]> = {
      world: [],
      character: [],
      entry: [],
      screenplay: [],
    };
    for (const opt of entityMap.values()) {
      grouped[opt.kind].push(opt);
    }
    return grouped;
  }, [entityMap]);

  const effectiveFromId = useMemo(() => {
    const list = optionsByKind[fromKind];
    if (list.some((item) => item.id === fromId)) return fromId;
    return list[0]?.id ?? '';
  }, [optionsByKind, fromKind, fromId]);

  const effectiveToId = useMemo(() => {
    const list = optionsByKind[toKind];
    if (list.some((item) => item.id === toId)) return toId;
    return list[0]?.id ?? '';
  }, [optionsByKind, toKind, toId]);

  const filteredLinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return connections.filter((link) => {
      if (!q) return true;
      const from = entityMap.get(`${link.fromKind}:${link.fromId}`);
      const to = entityMap.get(`${link.toKind}:${link.toId}`);
      return (
        (from?.label.toLowerCase().includes(q) ?? false) ||
        (to?.label.toLowerCase().includes(q) ?? false) ||
        link.relationLabel.toLowerCase().includes(q) ||
        link.note.toLowerCase().includes(q)
      );
    });
  }, [connections, entityMap, searchQuery]);

  const filteredCharacters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return characters.filter((c) => {
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.archetype.toLowerCase().includes(q) ||
        c.bio.toLowerCase().includes(q) ||
        c.traits.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [characters, searchQuery]);

  const filteredWorlds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return worlds.filter((w) => {
      if (!q) return true;
      return (
        w.name.toLowerCase().includes(q) ||
        w.genre.toLowerCase().includes(q) ||
        w.summary.toLowerCase().includes(q) ||
        w.rules.toLowerCase().includes(q)
      );
    });
  }, [worlds, searchQuery]);

  const handleCreateConnection = async (event: FormEvent) => {
    event.preventDefault();
    setLinkError(null);
    if (!effectiveFromId || !effectiveToId) {
      setLinkError('Choose both a source and a target item to connect.');
      return;
    }
    if (fromKind === toKind && effectiveFromId === effectiveToId) {
      setLinkError('An item cannot be connected to itself.');
      return;
    }
    await createConnection({
      fromKind,
      fromId: effectiveFromId,
      toKind,
      toId: effectiveToId,
      relationLabel,
      note: linkNote,
    });
    setLinkNote('');
  };

  const openNewCharForm = () => {
    setEditingChar(null);
    setCharName('');
    setCharRole('');
    setCharArchetype('');
    setCharTraits('');
    setCharWorldId('');
    setCharBio('');
    setCharFormOpen(true);
  };

  const openEditCharForm = (char: CharacterRecord) => {
    setEditingChar(char);
    setCharName(char.name);
    setCharRole(char.role);
    setCharArchetype(char.archetype);
    setCharTraits(char.traits.join(', '));
    setCharWorldId(char.worldId ?? '');
    setCharBio(char.bio);
    setCharFormOpen(true);
  };

  const handleSaveCharacter = async (event: FormEvent) => {
    event.preventDefault();
    if (!charName.trim()) return;
    const payload = {
      name: charName,
      role: charRole,
      archetype: charArchetype,
      traits: parseTagsInput(charTraits),
      worldId: charWorldId || undefined,
      bio: charBio,
    };
    if (editingChar) {
      await updateCharacter(editingChar.id, payload);
    } else {
      await createCharacter(payload);
    }
    setCharFormOpen(false);
    setEditingChar(null);
  };

  const handleImportScreenplayCharacters = async () => {
    const existingNames = new Set(characters.map((c) => c.name.trim().toUpperCase()));
    const toCreate: Array<{ name: string; scriptTitle: string; scriptId: string }> = [];

    for (const script of screenplays) {
      const names = extractCharacterNames(script.blocks);
      for (const name of names) {
        if (!existingNames.has(name)) {
          existingNames.add(name);
          toCreate.push({ name, scriptTitle: script.title, scriptId: script.id });
        }
      }
    }

    if (toCreate.length === 0) {
      setImportNotice('All screenplay characters are already in your Characters roster.');
      return;
    }

    for (const item of toCreate) {
      const created = await createCharacter({
        name: item.name,
        role: 'Screenplay Character',
        bio: `Imported from screenplay "${item.scriptTitle}".`,
      });
      await createConnection({
        fromKind: 'character',
        fromId: created.id,
        toKind: 'screenplay',
        toId: item.scriptId,
        relationLabel: 'Appears in',
        note: 'Imported from screenplay',
      });
    }

    setImportNotice(
      `Imported ${toCreate.length} ${toCreate.length === 1 ? 'character' : 'characters'} from Screenplay Studio.`
    );
  };

  const openNewWorldForm = () => {
    setEditingWorld(null);
    setWorldName('');
    setWorldGenre('');
    setWorldSummary('');
    setWorldRules('');
    setWorldFormOpen(true);
  };

  const openEditWorldForm = (world: WorldRecord) => {
    setEditingWorld(world);
    setWorldName(world.name);
    setWorldGenre(world.genre);
    setWorldSummary(world.summary);
    setWorldRules(world.rules);
    setWorldFormOpen(true);
  };

  const handleSaveWorld = async (event: FormEvent) => {
    event.preventDefault();
    if (!worldName.trim()) return;
    const payload = {
      name: worldName,
      genre: worldGenre,
      summary: worldSummary,
      rules: worldRules,
    };
    if (editingWorld) {
      await updateWorld(editingWorld.id, payload);
    } else {
      await createWorld(payload);
    }
    setWorldFormOpen(false);
    setEditingWorld(null);
  };

  return (
    <div className="conn-page animate-enter">
      <header className="conn-header">
        <div>
          <p className="conn-header__eyebrow">
            <Network size={13} aria-hidden="true" />
            <span>Creative Connections — Version 1.5</span>
          </p>
          <h1 className="conn-header__title">Weave Your Fictional Universe</h1>
          <p className="conn-header__subtitle">
            Build character profiles, craft shared fictional worlds, and connect quotes, ideas,
            stories, and screenplays into one living narrative tapestry.
          </p>
        </div>

        <div className="conn-header__actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setActiveTab('worlds');
              openNewWorldForm();
            }}
          >
            <Globe2 size={15} aria-hidden="true" />
            <span>New World</span>
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setActiveTab('characters');
              openNewCharForm();
            }}
          >
            <Plus size={15} aria-hidden="true" />
            <span>New Character</span>
          </button>
        </div>
      </header>

      {/* Tabs + Search */}
      <div className="conn-toolbar">
        <div className="conn-tabs" role="tablist" aria-label="Creative Connections sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'links'}
            className={`conn-tab ${activeTab === 'links' ? 'conn-tab--active' : ''}`}
            onClick={() => setActiveTab('links')}
          >
            <Link2 size={15} aria-hidden="true" />
            <span>Connections</span>
            <span className="conn-tab__count">{connections.length}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'characters'}
            className={`conn-tab ${activeTab === 'characters' ? 'conn-tab--active' : ''}`}
            onClick={() => setActiveTab('characters')}
          >
            <UserRound size={15} aria-hidden="true" />
            <span>Characters</span>
            <span className="conn-tab__count">{characters.length}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'worlds'}
            className={`conn-tab ${activeTab === 'worlds' ? 'conn-tab--active' : ''}`}
            onClick={() => setActiveTab('worlds')}
          >
            <Globe2 size={15} aria-hidden="true" />
            <span>Fictional Worlds</span>
            <span className="conn-tab__count">{worlds.length}</span>
          </button>
        </div>

        <div className="conn-search">
          <Search size={15} className="conn-search__icon" aria-hidden="true" />
          <input
            type="search"
            className="conn-search__input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter worlds, characters, or links…"
            aria-label="Filter Creative Connections"
          />
          {searchQuery && (
            <button
              type="button"
              className="conn-search__clear"
              onClick={() => setSearchQuery('')}
              aria-label="Clear filter"
            >
              <X size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="conn-alert" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="conn-empty">
          <p className="conn-empty__text">Opening your universe map…</p>
        </div>
      ) : (
        <>
          {/* TAB 1: CONNECTIONS BUILDER & GRAPH LIST */}
          {activeTab === 'links' && (
            <div className="conn-section">
              <form
                className="conn-builder"
                onSubmit={handleCreateConnection}
                aria-label="Create relationship link"
              >
                <div className="conn-builder__header">
                  <h2 className="conn-builder__title">Link Two Creative Elements</h2>
                  <p className="conn-builder__sub">
                    Connect characters with stories, quotes with projects, ideas with worlds, or
                    screenplays into shared universes.
                  </p>
                </div>

                <div className="conn-builder__grid">
                  <div className="conn-builder__col">
                    <label htmlFor="from-kind" className="conn-label">
                      From Type
                    </label>
                    <select
                      id="from-kind"
                      className="conn-select"
                      value={fromKind}
                      onChange={(e) => setFromKind(e.target.value as ConnectionEntityKind)}
                    >
                      {(Object.keys(ENTITY_KIND_LABELS) as ConnectionEntityKind[]).map((k) => (
                        <option key={k} value={k}>
                          {ENTITY_KIND_LABELS[k]}
                        </option>
                      ))}
                    </select>

                    <label htmlFor="from-item" className="conn-label">
                      Source Item
                    </label>
                    <select
                      id="from-item"
                      className="conn-select"
                      value={effectiveFromId}
                      onChange={(e) => setFromId(e.target.value)}
                      disabled={optionsByKind[fromKind].length === 0}
                    >
                      {optionsByKind[fromKind].length === 0 ? (
                        <option value="">No {ENTITY_KIND_LABELS[fromKind]}s yet</option>
                      ) : (
                        optionsByKind[fromKind].map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div className="conn-builder__col">
                    <label htmlFor="relation-label" className="conn-label">
                      Relationship
                    </label>
                    <select
                      id="relation-label"
                      className="conn-select"
                      value={relationLabel}
                      onChange={(e) => setRelationLabel(e.target.value)}
                    >
                      {RELATION_PRESETS.map((rel) => (
                        <option key={rel} value={rel}>
                          {rel}
                        </option>
                      ))}
                    </select>

                    <label htmlFor="link-note" className="conn-label">
                      Note (optional)
                    </label>
                    <input
                      id="link-note"
                      type="text"
                      className="conn-input"
                      value={linkNote}
                      onChange={(e) => setLinkNote(e.target.value)}
                      placeholder="e.g., Central conflict in Act II"
                    />
                  </div>

                  <div className="conn-builder__col">
                    <label htmlFor="to-kind" className="conn-label">
                      To Type
                    </label>
                    <select
                      id="to-kind"
                      className="conn-select"
                      value={toKind}
                      onChange={(e) => setToKind(e.target.value as ConnectionEntityKind)}
                    >
                      {(Object.keys(ENTITY_KIND_LABELS) as ConnectionEntityKind[]).map((k) => (
                        <option key={k} value={k}>
                          {ENTITY_KIND_LABELS[k]}
                        </option>
                      ))}
                    </select>

                    <label htmlFor="to-item" className="conn-label">
                      Target Item
                    </label>
                    <select
                      id="to-item"
                      className="conn-select"
                      value={effectiveToId}
                      onChange={(e) => setToId(e.target.value)}
                      disabled={optionsByKind[toKind].length === 0}
                    >
                      {optionsByKind[toKind].length === 0 ? (
                        <option value="">No {ENTITY_KIND_LABELS[toKind]}s yet</option>
                      ) : (
                        optionsByKind[toKind].map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                </div>

                {linkError && (
                  <p className="conn-alert" role="alert">
                    {linkError}
                  </p>
                )}

                <div className="conn-builder__footer">
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={!effectiveFromId || !effectiveToId}
                  >
                    <Link2 size={15} aria-hidden="true" />
                    <span>Connect Elements</span>
                  </button>
                </div>
              </form>

              {filteredLinks.length === 0 ? (
                <div className="conn-empty">
                  <h2 className="conn-empty__title">
                    {connections.length === 0
                      ? 'No narrative links woven yet'
                      : 'No connections match your search'}
                  </h2>
                  <p className="conn-empty__text">
                    {connections.length === 0
                      ? 'Create a Character or Fictional World above, or link your existing Library stories and Screenplays together.'
                      : 'Try clearing the filter input above.'}
                  </p>
                </div>
              ) : (
                <ul className="conn-links-list" aria-label="Saved creative connections">
                  {filteredLinks.map((link) => {
                    const from = entityMap.get(`${link.fromKind}:${link.fromId}`);
                    const to = entityMap.get(`${link.toKind}:${link.toId}`);
                    return (
                      <li key={link.id} className="conn-link-card">
                        <div className="conn-link-card__flow">
                          <div className="conn-node">
                            <span className="conn-node__kind">
                              <EntityKindIcon kind={link.fromKind} />
                              <span>{ENTITY_KIND_LABELS[link.fromKind]}</span>
                            </span>
                            {from?.href ? (
                              <Link to={from.href} className="conn-node__name conn-node__name--link">
                                {from.label}
                              </Link>
                            ) : (
                              <span className="conn-node__name">
                                {from?.label ?? 'Removed Item'}
                              </span>
                            )}
                          </div>

                          <div className="conn-edge">
                            <span className="conn-edge__label">{link.relationLabel}</span>
                            <ArrowRight size={15} className="conn-edge__arrow" aria-hidden="true" />
                          </div>

                          <div className="conn-node">
                            <span className="conn-node__kind">
                              <EntityKindIcon kind={link.toKind} />
                              <span>{ENTITY_KIND_LABELS[link.toKind]}</span>
                            </span>
                            {to?.href ? (
                              <Link to={to.href} className="conn-node__name conn-node__name--link">
                                {to.label}
                              </Link>
                            ) : (
                              <span className="conn-node__name">
                                {to?.label ?? 'Removed Item'}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="conn-link-card__right">
                          {link.note && <p className="conn-link-card__note">{link.note}</p>}
                          <button
                            type="button"
                            className="conn-icon-btn"
                            onClick={() => void removeConnection(link.id)}
                            aria-label="Remove connection"
                            title="Remove connection"
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          {/* TAB 2: CHARACTERS */}
          {activeTab === 'characters' && (
            <div className="conn-section">
              <div className="conn-subbar">
                <div className="conn-subbar__actions">
                  <button type="button" className="btn-primary" onClick={openNewCharForm}>
                    <Plus size={15} aria-hidden="true" />
                    <span>Add Character</span>
                  </button>
                  {screenplays.length > 0 && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => void handleImportScreenplayCharacters()}
                    >
                      <Sparkles size={14} aria-hidden="true" />
                      <span>Import from Screenplays</span>
                    </button>
                  )}
                </div>
                {importNotice && <p className="conn-notice">{importNotice}</p>}
              </div>

              {charFormOpen && (
                <form className="conn-form-card" onSubmit={handleSaveCharacter}>
                  <div className="conn-form-card__head">
                    <h2>{editingChar ? 'Edit Character' : 'New Character Profile'}</h2>
                    <button
                      type="button"
                      className="conn-icon-btn"
                      onClick={() => setCharFormOpen(false)}
                      aria-label="Close character form"
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="conn-form-grid">
                    <div>
                      <label htmlFor="char-name" className="conn-label">
                        Name
                      </label>
                      <input
                        id="char-name"
                        type="text"
                        className="conn-input"
                        value={charName}
                        onChange={(e) => setCharName(e.target.value)}
                        placeholder="e.g., Elena Vance"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="char-role" className="conn-label">
                        Role
                      </label>
                      <input
                        id="char-role"
                        type="text"
                        className="conn-input"
                        value={charRole}
                        onChange={(e) => setCharRole(e.target.value)}
                        placeholder="e.g., Protagonist, Harbor Keeper"
                      />
                    </div>
                    <div>
                      <label htmlFor="char-archetype" className="conn-label">
                        Archetype
                      </label>
                      <input
                        id="char-archetype"
                        type="text"
                        className="conn-input"
                        value={charArchetype}
                        onChange={(e) => setCharArchetype(e.target.value)}
                        placeholder="e.g., Reluctant Guardian"
                      />
                    </div>
                    <div>
                      <label htmlFor="char-world" className="conn-label">
                        Home World (optional)
                      </label>
                      <select
                        id="char-world"
                        className="conn-select"
                        value={charWorldId}
                        onChange={(e) => setCharWorldId(e.target.value)}
                      >
                        <option value="">None / Unassigned</option>
                        {worlds.map((w) => (
                          <option key={w.id} value={w.id}>
                            {w.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="char-traits" className="conn-label">
                      Traits (comma-separated)
                    </label>
                    <input
                      id="char-traits"
                      type="text"
                      className="conn-input"
                      value={charTraits}
                      onChange={(e) => setCharTraits(e.target.value)}
                      placeholder="observant, stubborn, haunted"
                    />
                  </div>

                  <div>
                    <label htmlFor="char-bio" className="conn-label">
                      Biography &amp; Motivation
                    </label>
                    <textarea
                      id="char-bio"
                      rows={3}
                      className="conn-textarea"
                      value={charBio}
                      onChange={(e) => setCharBio(e.target.value)}
                      placeholder="Backstory, secrets, voice, or core conflict…"
                    />
                  </div>

                  <div className="conn-form-card__foot">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setCharFormOpen(false)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary">
                      {editingChar ? 'Save Character' : 'Create Character'}
                    </button>
                  </div>
                </form>
              )}

              {filteredCharacters.length === 0 ? (
                <div className="conn-empty">
                  <h2 className="conn-empty__title">No characters created yet</h2>
                  <p className="conn-empty__text">
                    Build your cast here or import character names directly from your Screenplay
                    Studio scripts.
                  </p>
                </div>
              ) : (
                <div className="conn-cards-grid">
                  {filteredCharacters.map((char) => {
                    const homeWorld = char.worldId
                      ? worlds.find((w) => w.id === char.worldId)
                      : undefined;
                    const linkedCount = getConnectionsForEntity('character', char.id).length;
                    const isConfirming = confirmDeleteCharId === char.id;
                    return (
                      <article key={char.id} className="conn-entity-card">
                        <div className="conn-entity-card__top">
                          <span className="conn-entity-card__badge">
                            <UserRound size={13} aria-hidden="true" />
                            <span>{char.role || 'Character'}</span>
                          </span>
                          <span className="conn-entity-card__links">
                            {linkedCount} {linkedCount === 1 ? 'link' : 'links'}
                          </span>
                        </div>

                        <h3 className="conn-entity-card__title">{char.name}</h3>
                        {char.archetype && (
                          <p className="conn-entity-card__sub">{char.archetype}</p>
                        )}
                        {homeWorld && (
                          <p className="conn-entity-card__world">
                            <Globe2 size={12} aria-hidden="true" />
                            <span>{homeWorld.name}</span>
                          </p>
                        )}
                        {char.bio && <p className="conn-entity-card__body">{char.bio}</p>}

                        {char.traits.length > 0 && (
                          <div className="conn-traits">
                            {char.traits.map((trait) => (
                              <span key={trait} className="conn-trait-pill">
                                {trait}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="conn-entity-card__actions">
                          <button
                            type="button"
                            className="btn-secondary conn-sm-btn"
                            onClick={() => openEditCharForm(char)}
                          >
                            Edit
                          </button>

                          {!isConfirming ? (
                            <button
                              type="button"
                              className="btn-danger-ghost conn-sm-btn"
                              onClick={() => setConfirmDeleteCharId(char.id)}
                            >
                              Delete
                            </button>
                          ) : (
                            <div className="conn-confirm-row">
                              <button
                                type="button"
                                className="btn-danger conn-sm-btn"
                                onClick={async () => {
                                  setConfirmDeleteCharId(null);
                                  await removeCharacter(char.id);
                                }}
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                className="btn-secondary conn-sm-btn"
                                onClick={() => setConfirmDeleteCharId(null)}
                              >
                                Keep
                              </button>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: FICTIONAL WORLDS */}
          {activeTab === 'worlds' && (
            <div className="conn-section">
              <div className="conn-subbar">
                <button type="button" className="btn-primary" onClick={openNewWorldForm}>
                  <Plus size={15} aria-hidden="true" />
                  <span>Add Fictional World</span>
                </button>
              </div>

              {worldFormOpen && (
                <form className="conn-form-card" onSubmit={handleSaveWorld}>
                  <div className="conn-form-card__head">
                    <h2>{editingWorld ? 'Edit Fictional World' : 'New Fictional World'}</h2>
                    <button
                      type="button"
                      className="conn-icon-btn"
                      onClick={() => setWorldFormOpen(false)}
                      aria-label="Close world form"
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="conn-form-grid">
                    <div>
                      <label htmlFor="world-name" className="conn-label">
                        World Name
                      </label>
                      <input
                        id="world-name"
                        type="text"
                        className="conn-input"
                        value={worldName}
                        onChange={(e) => setWorldName(e.target.value)}
                        placeholder="e.g., Ashmere Coast"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="world-genre" className="conn-label">
                        Genre / Tone
                      </label>
                      <input
                        id="world-genre"
                        type="text"
                        className="conn-input"
                        value={worldGenre}
                        onChange={(e) => setWorldGenre(e.target.value)}
                        placeholder="e.g., Maritime Dark Fantasy"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="world-summary" className="conn-label">
                      World Overview
                    </label>
                    <textarea
                      id="world-summary"
                      rows={3}
                      className="conn-textarea"
                      value={worldSummary}
                      onChange={(e) => setWorldSummary(e.target.value)}
                      placeholder="Geography, era, atmosphere, and central mystery…"
                    />
                  </div>

                  <div>
                    <label htmlFor="world-rules" className="conn-label">
                      Lore, Magic &amp; Rules
                    </label>
                    <textarea
                      id="world-rules"
                      rows={3}
                      className="conn-textarea"
                      value={worldRules}
                      onChange={(e) => setWorldRules(e.target.value)}
                      placeholder="Key factions, laws of magic, or recurring motifs shared across stories…"
                    />
                  </div>

                  <div className="conn-form-card__foot">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setWorldFormOpen(false)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary">
                      {editingWorld ? 'Save World' : 'Create World'}
                    </button>
                  </div>
                </form>
              )}

              {filteredWorlds.length === 0 ? (
                <div className="conn-empty">
                  <h2 className="conn-empty__title">No fictional worlds built yet</h2>
                  <p className="conn-empty__text">
                    Create a shared universe so multiple stories, quotes, characters, and
                    screenplays can inhabit one living world.
                  </p>
                </div>
              ) : (
                <div className="conn-cards-grid">
                  {filteredWorlds.map((world) => {
                    const inhabitants = characters.filter((c) => c.worldId === world.id).length;
                    const linkedCount = getConnectionsForEntity('world', world.id).length;
                    const isConfirming = confirmDeleteWorldId === world.id;
                    return (
                      <article key={world.id} className="conn-entity-card">
                        <div className="conn-entity-card__top">
                          <span className="conn-entity-card__badge">
                            <Globe2 size={13} aria-hidden="true" />
                            <span>{world.genre || 'Fictional World'}</span>
                          </span>
                          <span className="conn-entity-card__links">
                            {inhabitants} {inhabitants === 1 ? 'character' : 'characters'} ·{' '}
                            {linkedCount} {linkedCount === 1 ? 'link' : 'links'}
                          </span>
                        </div>

                        <h3 className="conn-entity-card__title">{world.name}</h3>
                        {world.summary && <p className="conn-entity-card__body">{world.summary}</p>}
                        {world.rules && (
                          <p className="conn-entity-card__rules">
                            <strong>Lore &amp; Rules:</strong> {world.rules}
                          </p>
                        )}

                        <div className="conn-entity-card__actions">
                          <button
                            type="button"
                            className="btn-secondary conn-sm-btn"
                            onClick={() => openEditWorldForm(world)}
                          >
                            Edit
                          </button>

                          {!isConfirming ? (
                            <button
                              type="button"
                              className="btn-danger-ghost conn-sm-btn"
                              onClick={() => setConfirmDeleteWorldId(world.id)}
                            >
                              Delete
                            </button>
                          ) : (
                            <div className="conn-confirm-row">
                              <button
                                type="button"
                                className="btn-danger conn-sm-btn"
                                onClick={async () => {
                                  setConfirmDeleteWorldId(null);
                                  await removeWorld(world.id);
                                }}
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                className="btn-secondary conn-sm-btn"
                                onClick={() => setConfirmDeleteWorldId(null)}
                              >
                                Keep
                              </button>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
