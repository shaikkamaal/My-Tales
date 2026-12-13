export type InspirationKind = 'quote' | 'prompt';

export interface InspirationItem {
  id: string;
  kind: InspirationKind;
  text: string;
  attribution: string;
  mood: string;
}

/**
 * Curated original reflections and creative writing prompts written specifically
 * for My Tales. Every entry is clearly labeled as original content — no invented
 * third-party author attributions.
 */
export const INSPIRATION_ITEMS: InspirationItem[] = [
  {
    id: 'q-1',
    kind: 'quote',
    text: 'Every vast world begins as a single sentence whispered in the quiet before anyone else is listening.',
    attribution: 'My Tales — Original Reflection',
    mood: 'Beginnings',
  },
  {
    id: 'q-2',
    kind: 'quote',
    text: 'Do not wait for a finished chapter to open the page. Even one honest line of dialogue can hold an entire character.',
    attribution: 'My Tales — Original Reflection',
    mood: 'Craft',
  },
  {
    id: 'q-3',
    kind: 'quote',
    text: 'Memory is the first ink; imagination is the flame that turns what happened into what could have been.',
    attribution: 'My Tales — Original Reflection',
    mood: 'Memory & Myth',
  },
  {
    id: 'q-4',
    kind: 'quote',
    text: 'A story does not ask you to be fearless — only to stay curious long enough to see who opens the door.',
    attribution: 'My Tales — Original Reflection',
    mood: 'Courage',
  },
  {
    id: 'q-5',
    kind: 'quote',
    text: 'Keep the fragments. The stray line you save at midnight often becomes the turning point of a story months later.',
    attribution: 'My Tales — Original Reflection',
    mood: 'Fragments',
  },
  {
    id: 'p-1',
    kind: 'prompt',
    text: 'An archivist discovers a locked ledger whose ink only appears during storms — and tonight, the newest entry bears their own name.',
    attribution: 'My Tales — Story Prompt',
    mood: 'Dark Fantasy',
  },
  {
    id: 'p-2',
    kind: 'prompt',
    text: 'Write a two-minute scene in a late-night train compartment where two strangers realize they remember the same goodbye differently.',
    attribution: 'My Tales — Screenplay Spark',
    mood: 'Cinema',
  },
  {
    id: 'p-3',
    kind: 'prompt',
    text: 'A letter arrives twenty years late, folded around a dried flower that has never lost its color. Begin with the first line spoken aloud.',
    attribution: 'My Tales — Story Prompt',
    mood: 'Love & Memories',
  },
  {
    id: 'p-4',
    kind: 'prompt',
    text: 'In a kingdom where firelight reveals spoken lies, a royal messenger must deliver a truth no one in the court can afford to hear.',
    attribution: 'My Tales — Story Prompt',
    mood: 'Chronicles',
  },
  {
    id: 'p-5',
    kind: 'prompt',
    text: 'Capture one memory from this past year using only five sensory details — a sound, a texture, a shadow, a scent, and one spoken phrase.',
    attribution: 'My Tales — Journal Prompt',
    mood: 'Reflection',
  },
];
