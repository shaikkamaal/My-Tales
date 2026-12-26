export type ScreenplayElementType =
  | 'scene_heading'
  | 'action'
  | 'character'
  | 'parenthetical'
  | 'dialogue'
  | 'transition'
  | 'shot';

export interface ScreenplayElementMeta {
  type: ScreenplayElementType;
  label: string;
  shortLabel: string;
  shortcut: string;
  placeholder: string;
  uppercase: boolean;
}

export const SCREENPLAY_ELEMENTS: ScreenplayElementMeta[] = [
  {
    type: 'scene_heading',
    label: 'Scene Heading',
    shortLabel: 'Scene',
    shortcut: '1',
    placeholder: 'INT. LOCATION - DAY',
    uppercase: true,
  },
  {
    type: 'action',
    label: 'Action',
    shortLabel: 'Action',
    shortcut: '2',
    placeholder: 'Describe the visual action happening on screen…',
    uppercase: false,
  },
  {
    type: 'character',
    label: 'Character',
    shortLabel: 'Character',
    shortcut: '3',
    placeholder: 'CHARACTER NAME',
    uppercase: true,
  },
  {
    type: 'parenthetical',
    label: 'Parenthetical',
    shortLabel: 'Paren',
    shortcut: '4',
    placeholder: '(quietly)',
    uppercase: false,
  },
  {
    type: 'dialogue',
    label: 'Dialogue',
    shortLabel: 'Dialogue',
    shortcut: '5',
    placeholder: 'Spoken dialogue…',
    uppercase: false,
  },
  {
    type: 'transition',
    label: 'Transition',
    shortLabel: 'Transition',
    shortcut: '6',
    placeholder: 'CUT TO:',
    uppercase: true,
  },
  {
    type: 'shot',
    label: 'Shot',
    shortLabel: 'Shot',
    shortcut: '7',
    placeholder: 'CLOSE ON THE LANTERN',
    uppercase: true,
  },
];

export const SCREENPLAY_ELEMENT_MAP: Record<ScreenplayElementType, ScreenplayElementMeta> =
  SCREENPLAY_ELEMENTS.reduce(
    (acc, item) => {
      acc[item.type] = item;
      return acc;
    },
    {} as Record<ScreenplayElementType, ScreenplayElementMeta>
  );

/**
 * Automatic element transition when pressing Enter in the Screenplay Studio:
 * - Scene Heading -> Action
 * - Action -> Character
 * - Character -> Dialogue
 * - Parenthetical -> Dialogue
 * - Dialogue -> Action
 * - Transition -> Scene Heading
 * - Shot -> Action
 */
export function getNextElementOnEnter(current: ScreenplayElementType): ScreenplayElementType {
  switch (current) {
    case 'scene_heading':
      return 'action';
    case 'action':
      return 'character';
    case 'character':
      return 'dialogue';
    case 'parenthetical':
      return 'dialogue';
    case 'dialogue':
      return 'action';
    case 'transition':
      return 'scene_heading';
    case 'shot':
      return 'action';
  }
}

export function getNextElementOnTab(
  current: ScreenplayElementType,
  reverse = false
): ScreenplayElementType {
  const order: ScreenplayElementType[] = [
    'scene_heading',
    'action',
    'character',
    'parenthetical',
    'dialogue',
    'transition',
    'shot',
  ];
  const idx = order.indexOf(current);
  const delta = reverse ? -1 : 1;
  return order[(idx + delta + order.length) % order.length];
}

export interface ScreenplayBlock {
  id: string;
  type: ScreenplayElementType;
  text: string;
}

export interface ScreenplayDocument {
  id: string;
  title: string;
  author: string;
  logline: string;
  blocks: ScreenplayBlock[];
  /** Optional page-only paper style (never affects surrounding app UI or script text). */
  themeId?: string;
  createdAt: string;
  updatedAt: string;
  lastOpenedAt: string;
}

export interface ScreenplaySceneSummary {
  blockId: string;
  blockIndex: number;
  endBlockIndex: number;
  sceneNumber: number;
  heading: string;
}

export function createBlockId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `blk-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createDefaultBlocks(): ScreenplayBlock[] {
  return [
    { id: createBlockId(), type: 'scene_heading', text: 'INT. ' },
    { id: createBlockId(), type: 'action', text: '' },
  ];
}

export function extractScenes(blocks: ScreenplayBlock[]): ScreenplaySceneSummary[] {
  const scenes: ScreenplaySceneSummary[] = [];
  for (let i = 0; i < blocks.length; i += 1) {
    if (blocks[i].type === 'scene_heading') {
      scenes.push({
        blockId: blocks[i].id,
        blockIndex: i,
        endBlockIndex: blocks.length - 1,
        sceneNumber: scenes.length + 1,
        heading: blocks[i].text.trim() || `UNTITLED SCENE ${scenes.length + 1}`,
      });
    }
  }
  for (let s = 0; s < scenes.length - 1; s += 1) {
    scenes[s].endBlockIndex = scenes[s + 1].blockIndex - 1;
  }
  return scenes;
}

export function extractCharacterNames(blocks: ScreenplayBlock[]): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const block of blocks) {
    if (block.type !== 'character') continue;
    const raw = block.text.trim().toUpperCase();
    if (!raw) continue;
    // Strip trailing extensions like (V.O.), (O.S.), (CONT'D) for clean suggestions
    const clean = raw.replace(/\s*\([^)]*\)\s*$/, '').trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      names.push(clean);
    }
  }
  return names.sort((a, b) => a.localeCompare(b));
}

export function countScreenplayWords(blocks: ScreenplayBlock[]): number {
  let total = 0;
  for (const block of blocks) {
    const trimmed = block.text.trim();
    if (trimmed) {
      total += trimmed.split(/\s+/).length;
    }
  }
  return total;
}

/**
 * Industry heuristic: ~55 lines per standard screenplay page (~1 minute of screen time).
 */
export function estimateScreenplayPages(blocks: ScreenplayBlock[]): number {
  if (blocks.length === 0) return 0;
  let estimatedLines = 0;
  for (const block of blocks) {
    const len = block.text.trim().length;
    const charsPerLine =
      block.type === 'dialogue' ? 35 : block.type === 'parenthetical' ? 24 : 58;
    const textLines = Math.max(1, Math.ceil(len / charsPerLine));
    const spacingBefore =
      block.type === 'scene_heading' || block.type === 'character' || block.type === 'transition'
        ? 1.5
        : 0.7;
    estimatedLines += textLines + spacingBefore;
  }
  return Math.max(1, Math.round((estimatedLines / 52) * 10) / 10);
}
