import type { StoryThemeId } from '../config/themes';

export type LibraryCategory = 'story' | 'storyline' | 'quote' | 'idea' | 'journal';

export interface LibraryCategoryMeta {
  id: LibraryCategory;
  label: string;
  shortLabel: string;
  description: string;
  titlePlaceholder: string;
  excerptLabel: string;
  excerptPlaceholder: string;
  contentPlaceholder: string;
}

export const LIBRARY_CATEGORIES: LibraryCategoryMeta[] = [
  {
    id: 'story',
    label: 'Stories',
    shortLabel: 'Stories',
    description: 'Short stories, scenes, and long-form narrative drafts.',
    titlePlaceholder: 'e.g., The Lantern Keeper of Ashmere',
    excerptLabel: 'Premise or Chapter Note (optional)',
    excerptPlaceholder: 'A brief summary or atmosphere note for this story…',
    contentPlaceholder: 'Begin your story or draft your opening passage here…',
  },
  {
    id: 'storyline',
    label: 'Storylines & Loglines',
    shortLabel: 'Storylines',
    description: 'Story foundations, core concepts, loglines, and plot arcs.',
    titlePlaceholder: 'e.g., The Clockmaker’s Debt',
    excerptLabel: 'One-Sentence Logline (optional)',
    excerptPlaceholder: 'When an apprentice steals an hour from a dying king…',
    contentPlaceholder: 'Outline the premise, stakes, turning points, or three-act arc…',
  },
  {
    id: 'quote',
    label: 'Quotes & Dialogues',
    shortLabel: 'Quotes',
    description: 'Original quotes, memorable one-liners, and character exchanges.',
    titlePlaceholder: 'e.g., Vow at the Harbor Gate',
    excerptLabel: 'Character / Context (optional)',
    excerptPlaceholder: 'e.g., Spoken by Elena in Act II, or Original One-Liner',
    contentPlaceholder: 'Write the quote, one-liner, or dialogue exchange…',
  },
  {
    id: 'idea',
    label: 'Ideas',
    shortLabel: 'Ideas',
    description: 'Fleeting thoughts, world-building sparks, and incomplete concepts.',
    titlePlaceholder: 'e.g., City built inside a petrified forest',
    excerptLabel: 'Spark / Inspiration Source (optional)',
    excerptPlaceholder: 'Where this spark came from or what genre it might belong to…',
    contentPlaceholder: 'Capture the raw idea freely before it fades…',
  },
  {
    id: 'journal',
    label: 'Personal Journal',
    shortLabel: 'Journal',
    description: 'Private personal writing, reflections, and preserved memories.',
    titlePlaceholder: 'e.g., Rain on the veranda, late December',
    excerptLabel: 'Mood or Place (optional)',
    excerptPlaceholder: 'e.g., Quiet evening, nostalgic',
    contentPlaceholder: 'Write freely for yourself — private and stored locally…',
  },
];

export const CATEGORY_META_MAP: Record<LibraryCategory, LibraryCategoryMeta> =
  LIBRARY_CATEGORIES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<LibraryCategory, LibraryCategoryMeta>
  );

export interface LibraryEntry {
  id: string;
  category: LibraryCategory;
  title: string;
  excerpt: string;
  content: string;
  /** Optional sanitized HTML produced by the Version 1.2 Writing Studio rich-text editor. */
  richContent?: string;
  /** Optional individual story theme (Version 1.4). Never alters story content. */
  themeId?: StoryThemeId;
  tags: string[];
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
  lastOpenedAt: string;
}

export interface LibraryEntryInput {
  category: LibraryCategory;
  title: string;
  excerpt?: string;
  content: string;
  richContent?: string;
  themeId?: StoryThemeId;
  tags?: string[];
  pinned?: boolean;
}

export type LibrarySortOption = 'updated' | 'opened' | 'created' | 'title';

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function countCharacters(text: string): number {
  return text.replace(/\r?\n/g, '').length;
}

export function countParagraphs(text: string): number {
  const blocks = text
    .split(/\n\s*\n|\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  return blocks.length;
}

export function estimateReadingMinutes(wordCount: number): number {
  if (wordCount <= 0) return 0;
  return Math.max(1, Math.ceil(wordCount / 220));
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Converts plain-text V1.1 entries into semantic HTML paragraphs for the V1.2
 * Writing Studio without altering the original plain-text record until edited.
 */
export function plainTextToHtml(text: string): string {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (!normalized) return '<p></p>';
  return normalized
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, '<br />')}</p>`)
    .join('');
}

export function normalizeTags(rawTags: string[]): string[] {
  const seen = new Set<string>();
  const normalized: string[] = [];
  for (const tag of rawTags) {
    const clean = tag.trim().toLowerCase().replace(/^#+/, '');
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      normalized.push(clean);
    }
  }
  return normalized;
}

export function parseTagsInput(input: string): string[] {
  return normalizeTags(input.split(','));
}
