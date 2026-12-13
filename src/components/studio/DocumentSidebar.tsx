import { useMemo, useState } from 'react';
import { Pin, Plus, Search, X } from 'lucide-react';
import {
  CATEGORY_META_MAP,
  LIBRARY_CATEGORIES,
  countWords,
  type LibraryCategory,
  type LibraryEntry,
} from '../../types/library';
import { CategoryIcon } from '../library/CategoryIcon';

interface DocumentSidebarProps {
  entries: LibraryEntry[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onCreateNew: (category: LibraryCategory) => void;
}

export function DocumentSidebar({
  entries,
  activeId,
  onSelect,
  onCreateNew,
}: DocumentSidebarProps) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | LibraryCategory>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries
      .filter((entry) => {
        if (categoryFilter !== 'all' && entry.category !== categoryFilter) return false;
        if (!q) return true;
        return (
          entry.title.toLowerCase().includes(q) ||
          entry.content.toLowerCase().includes(q) ||
          entry.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [entries, query, categoryFilter]);

  return (
    <aside className="studio-sidebar" aria-label="Manuscripts list">
      <div className="studio-sidebar__top">
        <div className="studio-sidebar__heading-row">
          <h2 className="studio-sidebar__title">Documents</h2>
          <span className="studio-sidebar__count">{entries.length}</span>
        </div>

        <button
          type="button"
          className="studio-sidebar__new-btn"
          onClick={() => onCreateNew(categoryFilter === 'all' ? 'story' : categoryFilter)}
        >
          <Plus size={15} aria-hidden="true" />
          <span>New Document</span>
        </button>
      </div>

      <div className="studio-sidebar__search">
        <Search size={14} className="studio-sidebar__search-icon" aria-hidden="true" />
        <input
          type="search"
          className="studio-sidebar__search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter documents…"
          aria-label="Filter studio documents"
        />
        {query && (
          <button
            type="button"
            className="studio-sidebar__search-clear"
            onClick={() => setQuery('')}
            aria-label="Clear filter"
          >
            <X size={13} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="studio-sidebar__cats" role="tablist" aria-label="Filter by category">
        <button
          type="button"
          role="tab"
          aria-selected={categoryFilter === 'all'}
          className={`studio-cat-chip ${categoryFilter === 'all' ? 'studio-cat-chip--active' : ''}`}
          onClick={() => setCategoryFilter('all')}
        >
          All
        </button>
        {LIBRARY_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={categoryFilter === cat.id}
            className={`studio-cat-chip ${
              categoryFilter === cat.id ? 'studio-cat-chip--active' : ''
            }`}
            onClick={() => setCategoryFilter(cat.id)}
          >
            {cat.shortLabel}
          </button>
        ))}
      </div>

      <ul className="studio-doc-list">
        {filtered.length === 0 ? (
          <li className="studio-doc-list__empty">
            {entries.length === 0
              ? 'No documents yet. Create your first manuscript above.'
              : 'No documents match your filter.'}
          </li>
        ) : (
          filtered.map((doc) => {
            const meta = CATEGORY_META_MAP[doc.category];
            const words = countWords(doc.content);
            const isActive = doc.id === activeId;
            return (
              <li key={doc.id}>
                <button
                  type="button"
                  className={`studio-doc-item ${isActive ? 'studio-doc-item--active' : ''}`}
                  onClick={() => onSelect(doc.id)}
                  aria-current={isActive ? 'true' : undefined}
                >
                  <div className="studio-doc-item__top">
                    <span className="studio-doc-item__cat">
                      <CategoryIcon category={doc.category} size={12} />
                      <span>{meta.shortLabel}</span>
                    </span>
                    {doc.pinned && (
                      <Pin size={12} className="studio-doc-item__pin" aria-label="Pinned" />
                    )}
                  </div>
                  <span className="studio-doc-item__title">{doc.title}</span>
                  <span className="studio-doc-item__meta">
                    {words} {words === 1 ? 'word' : 'words'}
                  </span>
                </button>
              </li>
            );
          })
        )}
      </ul>
    </aside>
  );
}
