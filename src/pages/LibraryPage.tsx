import { useEffect, useMemo, useState } from 'react';
import { BookMarked, FileUp, Plus, Search, Tag, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';
import { useScanner } from '../context/ScannerContext';
import {
  CATEGORY_META_MAP,
  LIBRARY_CATEGORIES,
  type LibraryCategory,
  type LibraryEntry,
  type LibrarySortOption,
} from '../types/library';
import { CategoryIcon } from '../components/library/CategoryIcon';
import { EntryCard } from '../components/library/EntryCard';
import { EntryDetailModal } from '../components/library/EntryDetailModal';
import './LibraryPage.css';

type CategoryFilter = 'all' | LibraryCategory;

export function LibraryPage() {
  const {
    entries,
    loading,
    error,
    allTags,
    openQuickCapture,
    updateEntry,
    removeEntry,
    togglePinEntry,
    markEntryOpened,
    refreshFromDb,
  } = useLibrary();
  const { openScanner } = useScanner();

  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<LibrarySortOption>('updated');
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);

  // Support deep links like /library?entry=<id> or /library?category=quote
  useEffect(() => {
    const entryParam = searchParams.get('entry');
    const categoryParam = searchParams.get('category') as LibraryCategory | null;

    if (categoryParam && LIBRARY_CATEGORIES.some((c) => c.id === categoryParam)) {
      setActiveCategory(categoryParam);
    }

    if (entryParam && entries.some((item) => item.id === entryParam)) {
      setSelectedEntryId(entryParam);
      void markEntryOpened(entryParam);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('entry');
      setSearchParams(nextParams, { replace: true });
    }
  }, [searchParams, entries, markEntryOpened, setSearchParams]);

  const countsByCategory = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      all: entries.length,
      story: 0,
      storyline: 0,
      quote: 0,
      idea: 0,
      journal: 0,
    };
    for (const entry of entries) {
      const cat = entry.category in counts ? entry.category : 'idea';
      counts[cat] += 1;
    }
    return counts;
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = entries.filter((entry) => {
      const entryCat = entry.category in CATEGORY_META_MAP ? entry.category : 'idea';
      const entryTags = Array.isArray(entry.tags) ? entry.tags : [];
      if (activeCategory !== 'all' && entryCat !== activeCategory) return false;
      if (selectedTag && !entryTags.includes(selectedTag)) return false;
      if (!q) return true;

      return (
        (entry.title ?? '').toLowerCase().includes(q) ||
        (entry.excerpt ?? '').toLowerCase().includes(q) ||
        (entry.content ?? '').toLowerCase().includes(q) ||
        entryTags.some((t) => t.toLowerCase().includes(q))
      );
    });

    return matches.sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      switch (sortBy) {
        case 'opened':
          return (b.lastOpenedAt || '').localeCompare(a.lastOpenedAt || '');
        case 'created':
          return (b.createdAt || '').localeCompare(a.createdAt || '');
        case 'title':
          return (a.title || '').localeCompare(b.title || '');
        case 'updated':
        default:
          return (b.updatedAt || '').localeCompare(a.updatedAt || '');
      }
    });
  }, [entries, activeCategory, selectedTag, searchQuery, sortBy]);

  const selectedEntry = useMemo(
    () => entries.find((item) => item.id === selectedEntryId) ?? null,
    [entries, selectedEntryId]
  );

  const handleOpenEntry = (entry: LibraryEntry) => {
    setSelectedEntryId(entry.id);
    void markEntryOpened(entry.id);
  };

  const activeCategoryMeta =
    activeCategory === 'all' ? null : CATEGORY_META_MAP[activeCategory];

  return (
    <div className="library-page animate-enter">
      {/* Header */}
      <header className="library-header">
        <div>
          <p className="library-header__eyebrow">
            <BookMarked size={13} aria-hidden="true" />
            <span>Creative Library</span>
          </p>
          <h1 className="library-header__title">
            {activeCategoryMeta ? activeCategoryMeta.label : 'Your Creative Vault'}
          </h1>
          <p className="library-header__subtitle">
            {activeCategoryMeta
              ? activeCategoryMeta.description
              : 'Stories, storylines, quotes, fleeting ideas, and private memories — stored locally on your device.'}
          </p>
        </div>

        <div className="library-header__actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => openScanner(activeCategory === 'all' ? 'story' : activeCategory)}
          >
            <FileUp size={15} aria-hidden="true" />
            <span>Import PDF</span>
          </button>

          <button
            type="button"
            className="btn-primary library-header__cta"
            onClick={() => openQuickCapture(activeCategory === 'all' ? 'story' : activeCategory)}
          >
            <Plus size={16} aria-hidden="true" />
            <span>New Entry</span>
          </button>
        </div>
      </header>

      {/* Category Shelf Tabs */}
      <div className="library-tabs" role="tablist" aria-label="Library categories">
        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === 'all'}
          className={`library-tab ${activeCategory === 'all' ? 'library-tab--active' : ''}`}
          onClick={() => setActiveCategory('all')}
        >
          <span>All Works</span>
          <span className="library-tab__count">{countsByCategory.all}</span>
        </button>

        {LIBRARY_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={activeCategory === cat.id}
            className={`library-tab ${activeCategory === cat.id ? 'library-tab--active' : ''}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            <CategoryIcon category={cat.id} size={15} />
            <span>{cat.shortLabel}</span>
            <span className="library-tab__count">{countsByCategory[cat.id]}</span>
          </button>
        ))}
      </div>

      {/* Search & Sort Toolbar */}
      <div className="library-toolbar">
        <div className="library-search">
          <Search size={16} className="library-search__icon" aria-hidden="true" />
          <input
            type="search"
            className="library-search__input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search titles, lines, ideas, or tags…"
            aria-label="Search Creative Library"
          />
          {searchQuery && (
            <button
              type="button"
              className="library-search__clear"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>

        <label className="library-sort">
          <span className="library-sort__label">Sort</span>
          <select
            className="library-sort__select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as LibrarySortOption)}
            aria-label="Sort entries"
          >
            <option value="updated">Recently Updated</option>
            <option value="opened">Recently Opened</option>
            <option value="created">Newest First</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </label>
      </div>

      {/* Tag Filter Strip */}
      {allTags.length > 0 && (
        <div className="library-tags-bar" aria-label="Filter by tag">
          <span className="library-tags-bar__label">
            <Tag size={13} aria-hidden="true" />
            <span>Tags:</span>
          </span>

          <button
            type="button"
            className={`tag-filter-pill ${selectedTag === null ? 'tag-filter-pill--active' : ''}`}
            onClick={() => setSelectedTag(null)}
          >
            All
          </button>

          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              className={`tag-filter-pill ${selectedTag === tag ? 'tag-filter-pill--active' : ''}`}
              onClick={() => setSelectedTag((prev) => (prev === tag ? null : tag))}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="library-alert" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => void refreshFromDb()}
          >
            Retry
          </button>
        </div>
      )}

      {/* Content Grid / Empty States */}
      {loading ? (
        <div className="library-empty">
          <p className="library-empty__text">Opening your local vault…</p>
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="library-empty">
          <h2 className="library-empty__title">
            {entries.length === 0
              ? 'Your shelves are waiting for their first spark'
              : 'No entries match your current filter'}
          </h2>
          <p className="library-empty__text">
            {entries.length === 0
              ? 'Capture a story seed, a line of dialogue, a logline, or a quiet journal entry — everything stays private in your browser’s IndexedDB.'
              : 'Try clearing your search text, switching categories, or removing the active tag filter.'}
          </p>

          <div className="library-empty__actions">
            {entries.length === 0 ? (
              <button
                type="button"
                className="btn-primary"
                onClick={() => openQuickCapture(activeCategory === 'all' ? 'idea' : activeCategory)}
              >
                <Plus size={15} aria-hidden="true" />
                <span>Capture First Entry</span>
              </button>
            ) : (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                  setSelectedTag(null);
                }}
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      ) : (
        <section className="library-grid" aria-label="Library entries">
          {filteredEntries.map((entry) => (
            <EntryCard
              key={entry.id}
              entry={entry}
              onOpen={handleOpenEntry}
              onTogglePin={(id) => void togglePinEntry(id)}
              onSelectTag={(tag) => setSelectedTag((prev) => (prev === tag ? null : tag))}
            />
          ))}
        </section>
      )}

      {/* Entry Reader & Editor Modal */}
      <EntryDetailModal
        entry={selectedEntry}
        onClose={() => setSelectedEntryId(null)}
        onSave={async (id, patch) => {
          await updateEntry(id, patch);
        }}
        onDelete={async (id) => {
          await removeEntry(id);
        }}
      />
    </div>
  );
}
