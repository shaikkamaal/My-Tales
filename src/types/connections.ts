export type ConnectionEntityKind = 'world' | 'character' | 'entry' | 'screenplay';

export interface WorldRecord {
  id: string;
  name: string;
  genre: string;
  summary: string;
  rules: string;
  createdAt: string;
  updatedAt: string;
}

export interface CharacterRecord {
  id: string;
  name: string;
  role: string;
  archetype: string;
  traits: string[];
  bio: string;
  worldId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConnectionLink {
  id: string;
  fromKind: ConnectionEntityKind;
  fromId: string;
  toKind: ConnectionEntityKind;
  toId: string;
  relationLabel: string;
  note: string;
  createdAt: string;
}

export const RELATION_PRESETS: string[] = [
  'Appears in',
  'Belongs to world',
  'Spoken by',
  'Inspired by',
  'Connected to',
  'Scene of',
  'Rival of',
  'Ally of',
  'Spin-off of',
];

export const ENTITY_KIND_LABELS: Record<ConnectionEntityKind, string> = {
  world: 'Fictional World',
  character: 'Character',
  entry: 'Library Work',
  screenplay: 'Screenplay',
};
