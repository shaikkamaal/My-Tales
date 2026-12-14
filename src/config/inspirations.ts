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
    attribution: 'My Tales — Daily Reflection',
    mood: 'Beginnings',
  },
  {
    id: 'q-2',
    kind: 'quote',
    text: 'Do not wait for a finished chapter to open the page. Even one honest line of dialogue can hold an entire character.',
    attribution: 'My Tales — Daily Reflection',
    mood: 'Craft',
  },
  {
    id: 'q-3',
    kind: 'quote',
    text: 'Memory is the first ink; imagination is the flame that turns what happened into what could have been.',
    attribution: 'My Tales — Daily Reflection',
    mood: 'Memory & Myth',
  },
  {
    id: 'q-4',
    kind: 'quote',
    text: 'A story does not ask you to be fearless — only to stay curious long enough to see who opens the door.',
    attribution: 'My Tales — Daily Reflection',
    mood: 'Courage',
  },
  {
    id: 'q-5',
    kind: 'quote',
    text: 'Keep the fragments. The stray line you save at midnight often becomes the turning point of a story months later.',
    attribution: 'My Tales — Daily Reflection',
    mood: 'Fragments',
  },
  {
    id: 'q-6',
    kind: 'quote',
    text: 'First drafts are meant to be alive, not polished. Give the scene breath before you ask it to stand straight.',
    attribution: 'My Tales — Daily Reflection',
    mood: 'First Drafts',
  },
  {
    id: 'q-7',
    kind: 'quote',
    text: 'The strongest characters are rarely the ones who know what to say; they are the ones who cannot hide what they want.',
    attribution: 'My Tales — Daily Reflection',
    mood: 'Character',
  },
  {
    id: 'q-8',
    kind: 'quote',
    text: 'Listen to the silence between two lines of dialogue — that is where half of every scene truly takes place.',
    attribution: 'My Tales — Daily Reflection',
    mood: 'Dialogue',
  },
  {
    id: 'q-9',
    kind: 'quote',
    text: 'Show up to the desk on ordinary days. Inspiration visits most often when it knows where to find you.',
    attribution: 'My Tales — Daily Reflection',
    mood: 'Discipline',
  },
  {
    id: 'q-10',
    kind: 'quote',
    text: 'A screenplay is architecture made of light, sound, and choice — every slugline opens a room the audience steps inside.',
    attribution: 'My Tales — Daily Reflection',
    mood: 'Cinema',
  },
  {
    id: 'q-11',
    kind: 'quote',
    text: 'Revision is not erasing what you wrote; it is clearing away the mist so the true shape of the story can be seen.',
    attribution: 'My Tales — Daily Reflection',
    mood: 'Revision',
  },
  {
    id: 'q-12',
    kind: 'quote',
    text: 'Write the detail only you noticed — the cracked teacup, the pause before a name, the weather on an ordinary Tuesday.',
    attribution: 'My Tales — Daily Reflection',
    mood: 'Observation',
  },
  {
    id: 'q-13',
    kind: 'quote',
    text: 'Your voice does not need to sound like anyone else on the shelf. Readers return for the way only you see the dark and the light.',
    attribution: 'My Tales — Daily Reflection',
    mood: 'Voice',
  },
  {
    id: 'q-14',
    kind: 'quote',
    text: 'Even ten quiet minutes of writing moves a story farther than a week of waiting for the perfect hour.',
    attribution: 'My Tales — Daily Reflection',
    mood: 'Momentum',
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
  {
    id: 'p-6',
    kind: 'prompt',
    text: 'Two siblings divide their late grandmother’s house and find a single key labeled with a city neither of them knew she visited.',
    attribution: 'My Tales — Story Prompt',
    mood: 'Family & Mystery',
  },
  {
    id: 'p-7',
    kind: 'prompt',
    text: 'Open a scene in a silent cinema projection booth ten minutes before the final screening of a film nobody admits to having directed.',
    attribution: 'My Tales — Screenplay Spark',
    mood: 'Vintage Cinema',
  },
  {
    id: 'p-8',
    kind: 'prompt',
    text: 'Write a conversation between two rivals who must share shelter from a sudden downpour — without either of them mentioning why they became enemies.',
    attribution: 'My Tales — Dialogue Exercise',
    mood: 'Subtext',
  },
  {
    id: 'p-9',
    kind: 'prompt',
    text: 'A mapmaker is hired to chart an island that only appears at low tide, and the sailors insist the ruins change shape every season.',
    attribution: 'My Tales — Story Prompt',
    mood: 'World-Building',
  },
  {
    id: 'p-10',
    kind: 'prompt',
    text: 'Describe a small promise a character made as a child that quietly shaped every decision they made as an adult.',
    attribution: 'My Tales — Character Study',
    mood: 'Character',
  },
];

/**
 * Deterministic daily index seeded by local calendar date so each day opens
 * with a fresh writer reflection and prompt without requiring any network call.
 */
export function getDailyInspirationIndex(
  kind: InspirationKind,
  total: number,
  date: Date = new Date()
): number {
  if (total <= 0) return 0;
  const dayNumber = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000
  );
  const offset = kind === 'quote' ? 0 : 3;
  return (((dayNumber + offset) % total) + total) % total;
}
