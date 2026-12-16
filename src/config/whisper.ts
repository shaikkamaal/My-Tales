export type WhisperModelId =
  | 'onnx-community/whisper-tiny.en'
  | 'onnx-community/whisper-tiny'
  | 'onnx-community/whisper-base'
  | 'onnx-community/whisper-small';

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
    approxDownloadMb: 55,
    englishOnly: false,
    recommendedFor: 'Lightweight multilingual dictation for phones and low-RAM devices.',
    memoryNote: 'Moderate RAM (~350 MB). For stronger non-English accuracy, prefer Base or Small.',
  },
  {
    id: 'onnx-community/whisper-base',
    name: 'Whisper Base (Multilingual)',
    shortName: 'Base · Multi',
    approxDownloadMb: 95,
    englishOnly: false,
    recommendedFor: 'Balanced multilingual accuracy for Indian, European, and Arabic scripts.',
    memoryNote: 'Best on laptops/desktops (~650 MB+ free RAM recommended).',
  },
  {
    id: 'onnx-community/whisper-small',
    name: 'Whisper Small (Multilingual · High Accuracy)',
    shortName: 'Small · Multi',
    approxDownloadMb: 240,
    englishOnly: false,
    recommendedFor: 'Strongest on-device accuracy for regional languages, accents, and literary prose.',
    memoryNote: 'Desktop/laptop with 8 GB+ RAM recommended (larger first-time download).',
  },
];

export const DEFAULT_WHISPER_MODEL: WhisperModelId = 'onnx-community/whisper-tiny.en';
export const DEFAULT_MULTILINGUAL_MODEL: WhisperModelId = 'onnx-community/whisper-base';

export interface WhisperLanguageOption {
  code: string;
  label: string;
  testedNote: string;
}

/**
 * Languages supported by Whisper multilingual models.
 * Selecting a non-English language automatically switches from English-only Tiny
 * to a multilingual model (Base recommended, or Small for highest accuracy).
 */
export const WHISPER_LANGUAGES: WhisperLanguageOption[] = [
  { code: 'english', label: 'English', testedNote: 'Primary tested' },
  { code: 'auto', label: 'Auto-detect (Multilingual)', testedNote: 'Multilingual model' },
  { code: 'hindi', label: 'Hindi (हिन्दी)', testedNote: 'Multilingual model' },
  { code: 'telugu', label: 'Telugu (తెలుగు)', testedNote: 'Multilingual model' },
  { code: 'tamil', label: 'Tamil (தமிழ்)', testedNote: 'Multilingual model' },
  { code: 'urdu', label: 'Urdu (اردو)', testedNote: 'Multilingual model' },
  { code: 'spanish', label: 'Spanish (Español)', testedNote: 'Multilingual model' },
  { code: 'french', label: 'French (Français)', testedNote: 'Multilingual model' },
  { code: 'german', label: 'German (Deutsch)', testedNote: 'Multilingual model' },
  { code: 'arabic', label: 'Arabic (العربية)', testedNote: 'Multilingual model' },
];

export function getWhisperModelMeta(id: WhisperModelId): WhisperModelOption {
  return WHISPER_MODELS.find((m) => m.id === id) ?? WHISPER_MODELS[0];
}
