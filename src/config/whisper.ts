export type WhisperModelId =
  | 'onnx-community/whisper-tiny.en'
  | 'onnx-community/whisper-tiny'
  | 'onnx-community/whisper-base';

export interface WhisperModelOption {
  id: WhisperModelId;
  name: string;
  shortName: string;
  approxDownloadMb: number;
  englishOnly: boolean;
  recommendedFor: string;
  memoryNote: string;
}

export const WHISPER_MODELS: WhisperModelOption[] = [
  {
    id: 'onnx-community/whisper-tiny.en',
    name: 'Whisper Tiny (English)',
    shortName: 'Tiny · EN',
    approxDownloadMb: 45,
    englishOnly: true,
    recommendedFor: 'Fastest on-device English dictation with lowest memory usage.',
    memoryNote: 'Works well on most laptops and modern phones (~300 MB RAM).',
  },
  {
    id: 'onnx-community/whisper-tiny',
    name: 'Whisper Tiny (Multilingual)',
    shortName: 'Tiny · Multi',
    approxDownloadMb: 50,
    englishOnly: false,
    recommendedFor: 'Lightweight multilingual dictation across supported languages.',
    memoryNote: 'Moderate RAM footprint (~350 MB RAM). Accuracy varies by language.',
  },
  {
    id: 'onnx-community/whisper-base',
    name: 'Whisper Base (Multilingual)',
    shortName: 'Base · Multi',
    approxDownloadMb: 85,
    englishOnly: false,
    recommendedFor: 'Better accuracy for longer stories and varied accents.',
    memoryNote: 'Best on desktop/laptops (~600 MB+ free RAM recommended).',
  },
];

export const DEFAULT_WHISPER_MODEL: WhisperModelId = 'onnx-community/whisper-tiny.en';

export interface WhisperLanguageOption {
  code: string;
  label: string;
  testedNote: string;
}

/**
 * Languages supported by Whisper multilingual models.
 * English is primary-tested; multilingual accuracy depends on model size,
 * microphone clarity, and accent.
 */
export const WHISPER_LANGUAGES: WhisperLanguageOption[] = [
  { code: 'english', label: 'English', testedNote: 'Primary tested' },
  { code: 'auto', label: 'Auto-detect (Multilingual)', testedNote: 'Requires multilingual model' },
  { code: 'hindi', label: 'Hindi', testedNote: 'Multilingual model' },
  { code: 'telugu', label: 'Telugu', testedNote: 'Multilingual model' },
  { code: 'tamil', label: 'Tamil', testedNote: 'Multilingual model' },
  { code: 'urdu', label: 'Urdu', testedNote: 'Multilingual model' },
  { code: 'spanish', label: 'Spanish', testedNote: 'Multilingual model' },
  { code: 'french', label: 'French', testedNote: 'Multilingual model' },
  { code: 'german', label: 'German', testedNote: 'Multilingual model' },
  { code: 'arabic', label: 'Arabic', testedNote: 'Multilingual model' },
];

export function getWhisperModelMeta(id: WhisperModelId): WhisperModelOption {
  return WHISPER_MODELS.find((m) => m.id === id) ?? WHISPER_MODELS[0];
}
