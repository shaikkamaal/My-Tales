import { CATEGORY_META_MAP, normalizeTags, type LibraryCategory } from '../types/library';
import {
  createBlockId,
  SCREENPLAY_ELEMENTS,
  type ScreenplayBlock,
  type ScreenplayElementType,
} from '../types/screenplay';

const GEMINI_KEY_STORAGE = 'my-tales:gemini-api-key';
const GEMINI_MODEL_STORAGE = 'my-tales:gemini-model';
const GEMINI_DISCOVERED_STORAGE = 'my-tales:gemini-discovered-models';

export interface DiscoveredGeminiModel {
  id: string;
  label: string;
}

export const FALLBACK_GEMINI_MODELS: DiscoveredGeminiModel[] = [
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Recommended)' },
  { id: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash-Lite' },
  { id: 'gemini-flash-latest', label: 'Gemini Flash Latest' },
];

export const DEFAULT_GEMINI_MODEL = FALLBACK_GEMINI_MODELS[0].id;

export function getGeminiApiKey(): string {
  try {
    return window.localStorage.getItem(GEMINI_KEY_STORAGE)?.trim() ?? '';
  } catch {
    return '';
  }
}

export function setGeminiApiKey(key: string): void {
  try {
    const clean = key.trim();
    if (!clean) {
      window.localStorage.removeItem(GEMINI_KEY_STORAGE);
    } else {
      window.localStorage.setItem(GEMINI_KEY_STORAGE, clean);
    }
  } catch {
    // Ignore restricted storage errors.
  }
}

export function clearGeminiApiKey(): void {
  try {
    window.localStorage.removeItem(GEMINI_KEY_STORAGE);
  } catch {
    // Ignore restricted storage errors.
  }
}

export function getAvailableGeminiModels(): DiscoveredGeminiModel[] {
  try {
    const raw = window.localStorage.getItem(GEMINI_DISCOVERED_STORAGE);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed) && parsed.length > 0) {
        const valid = parsed.filter(
          (m): m is DiscoveredGeminiModel =>
            typeof m === 'object' &&
            m !== null &&
            typeof (m as DiscoveredGeminiModel).id === 'string' &&
            typeof (m as DiscoveredGeminiModel).label === 'string'
        );
        if (valid.length > 0) return valid;
      }
    }
  } catch {
    // Ignore parse errors.
  }
  return FALLBACK_GEMINI_MODELS;
}

export function getGeminiModel(): string {
  try {
    const saved = window.localStorage.getItem(GEMINI_MODEL_STORAGE)?.trim();
    // Avoid stale retired 1.5 names
    if (saved && !saved.startsWith('gemini-1.5-')) {
      return saved;
    }
  } catch {
    // Ignore restricted storage errors.
  }
  return DEFAULT_GEMINI_MODEL;
}

export function setGeminiModel(model: string): void {
  try {
    window.localStorage.setItem(GEMINI_MODEL_STORAGE, model);
  } catch {
    // Ignore restricted storage errors.
  }
}

function scoreModelForVision(id: string): number {
  const lower = id.toLowerCase();
  let score = 0;

  if (lower.includes('flash')) score += 1000;
  else if (lower.includes('pro')) score += 500;

  // Prefer stable releases over preview/experimental/latest aliases
  if (!lower.includes('preview') && !lower.includes('exp')) score += 150;
  if (lower.includes('lite')) score -= 25;

  // Prefer newer numeric generations (e.g., 3.0 / 2.5 > 2.0)
  const versionMatch = lower.match(/gemini-(\d+(?:\.\d+)?)/);
  if (versionMatch) {
    score += Math.round(parseFloat(versionMatch[1]) * 40);
  }
  if (lower === 'gemini-flash-latest') score += 70;

  return score;
}

function formatModelLabel(id: string, displayName?: string): string {
  const cleanDisplay = displayName?.trim();
  if (cleanDisplay && cleanDisplay.toLowerCase() !== id.toLowerCase()) {
    return cleanDisplay;
  }
  return id;
}

const EXCLUDED_MODEL_KEYWORDS = [
  'embedding',
  'tts',
  'audio',
  'imagen',
  'veo',
  'robotics',
  'computer-use',
  'aqa',
  'bisociative',
  'thinking',
  'learnlm',
  'gemma',
];

export async function discoverAvailableModels(apiKey: string): Promise<DiscoveredGeminiModel[]> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
  );

  if (!response.ok) {
    const detail = await readGoogleErrorDetail(response);
    throw new Error(`Error (${response.status}): ${detail}`);
  }

  const data = (await response.json()) as {
    models?: Array<{
      name?: string;
      displayName?: string;
      supportedGenerationMethods?: string[];
    }>;
  };

  const candidates = (data.models ?? [])
    .filter((m) => m.supportedGenerationMethods?.includes('generateContent'))
    .map((m) => ({
      id: (m.name ?? '').replace(/^models\//, '').trim(),
      displayName: m.displayName,
    }))
    .filter((m) => m.id.startsWith('gemini-'))
    .filter((m) => {
      const lower = m.id.toLowerCase();
      return !EXCLUDED_MODEL_KEYWORDS.some((kw) => lower.includes(kw));
    })
    .sort((a, b) => scoreModelForVision(b.id) - scoreModelForVision(a.id));

  const seen = new Set<string>();
  const unique: DiscoveredGeminiModel[] = [];
  for (const item of candidates) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      unique.push({
        id: item.id,
        label: formatModelLabel(item.id, item.displayName),
      });
    }
  }

  if (unique.length > 0) {
    try {
      window.localStorage.setItem(GEMINI_DISCOVERED_STORAGE, JSON.stringify(unique.slice(0, 12)));
    } catch {
      // Ignore storage limits.
    }
  }

  return unique.length > 0 ? unique : FALLBACK_GEMINI_MODELS;
}

function fileToBase64Direct(file: File): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      if (commaIdx === -1) {
        reject(new Error('Unable to read image data.'));
        return;
      }
      resolve({
        base64: result.slice(commaIdx + 1),
        mimeType: file.type || 'image/jpeg',
      });
    };
    reader.onerror = () => reject(new Error('Failed to read the selected image file.'));
    reader.readAsDataURL(file);
  });
}

export async function compressImageToBase64(
  file: File
): Promise<{ base64: string; mimeType: string }> {
  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    return fileToBase64Direct(file);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Unable to decode the selected image.'));
      image.src = objectUrl;
    });

    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    const targetW = Math.max(1, Math.round(img.width * scale));
    const targetH = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return fileToBase64Direct(file);

    ctx.drawImage(img, 0, 0, targetW, targetH);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx === -1) return fileToBase64Direct(file);

    return {
      base64: dataUrl.slice(commaIdx + 1),
      mimeType: 'image/jpeg',
    };
  } catch {
    return fileToBase64Direct(file);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function readGoogleErrorDetail(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as {
      error?: { message?: string; status?: string };
    };
    const msg = data?.error?.message?.trim();
    if (msg) return msg;
  } catch {
    // Ignore non-JSON error body.
  }
  return response.statusText || `HTTP ${response.status}`;
}

export interface ApiKeyTestResult {
  ok: boolean;
  message: string;
  recommendedModel?: string;
  models?: DiscoveredGeminiModel[];
}

/**
 * Free, zero-token metadata check against Google's models endpoint to verify
 * the API key and auto-select the best live Flash vision model enabled on it.
 */
export async function testGeminiApiKey(explicitKey?: string): Promise<ApiKeyTestResult> {
  const apiKey = (explicitKey ?? getGeminiApiKey()).trim();
  if (!apiKey) {
    return { ok: false, message: 'Please enter your Gemini API key first.' };
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { ok: false, message: 'You are currently offline. Connect to test the API key.' };
  }

  try {
    const discovered = await discoverAvailableModels(apiKey);
    const currentModel = getGeminiModel();
    const stillValid = discovered.find((m) => m.id === currentModel);
    const best = stillValid ?? discovered[0];

    setGeminiModel(best.id);

    return {
      ok: true,
      message: `API key verified! Ready with ${best.label} (${best.id}).`,
      recommendedModel: best.id,
      models: discovered,
    };
  } catch (err: unknown) {
    const message =
      err instanceof Error
        ? err.message
        : 'Network error while reaching generativelanguage.googleapis.com.';
    return { ok: false, message };
  }
}

async function requestModelGenerate(
  apiKey: string,
  model: string,
  prompt: string,
  base64: string,
  mimeType: string,
  useJsonMimeType: boolean
): Promise<Response> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const generationConfig: Record<string, unknown> = { temperature: 0.2 };
  if (useJsonMimeType) {
    generationConfig.responseMimeType = 'application/json';
  }

  return fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType,
                data: base64,
              },
            },
          ],
        },
      ],
      generationConfig,
    }),
  });
}

function parseJsonFromGeminiText<T>(rawText: string): T {
  try {
    return JSON.parse(rawText) as T;
  } catch {
    const cleaned = rawText
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    try {
      return JSON.parse(cleaned) as T;
    } catch {
      const start = cleaned.indexOf('{');
      const end = cleaned.lastIndexOf('}');
      if (start !== -1 && end > start) {
        return JSON.parse(cleaned.slice(start, end + 1)) as T;
      }
      throw new Error('Gemini returned text that could not be parsed cleanly. Please try again.');
    }
  }
}

async function callGeminiVisionJson<T>(file: File, prompt: string): Promise<T> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('No Gemini API key configured. Please add your API key in Settings first.');
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new Error('You appear to be offline. Scanning a page requires an internet connection.');
  }

  const primaryModel = getGeminiModel();
  const { base64, mimeType } = await compressImageToBase64(file);

  const tryModel = async (model: string): Promise<{ ok: true; response: Response } | { ok: false; status: number; detail: string }> => {
    let response: Response;
    try {
      response = await requestModelGenerate(apiKey, model, prompt, base64, mimeType, true);
    } catch {
      throw new Error(
        'Network error while contacting Gemini API. Check your internet connection or VPN/ad-blocker.'
      );
    }

    if (response.ok) return { ok: true, response };

    const detail = await readGoogleErrorDetail(response);

    if (response.status === 400 && detail.toLowerCase().includes('responsemimetype')) {
      const plainResp = await requestModelGenerate(apiKey, model, prompt, base64, mimeType, false);
      if (plainResp.ok) return { ok: true, response: plainResp };
    }

    return { ok: false, status: response.status, detail };
  };

  let successfulResponse: Response | null = null;
  let lastErrorMessage = '';

  const primaryAttempt = await tryModel(primaryModel);
  if (primaryAttempt.ok) {
    successfulResponse = primaryAttempt.response;
  } else if (primaryAttempt.status === 404 || primaryAttempt.status === 503) {
    // Live-discover working models on this API key and try up to 4 candidates
    lastErrorMessage = `Gemini API error (${primaryAttempt.status}): ${primaryAttempt.detail}`;
    const discovered = await discoverAvailableModels(apiKey).catch(() => FALLBACK_GEMINI_MODELS);
    const fallbacks = discovered
      .map((m) => m.id)
      .filter((id) => id !== primaryModel)
      .slice(0, 4);

    for (const model of fallbacks) {
      const attempt = await tryModel(model);
      if (attempt.ok) {
        successfulResponse = attempt.response;
        setGeminiModel(model);
        break;
      }
      lastErrorMessage = `Gemini API error (${attempt.status}): ${attempt.detail}`;
      if (attempt.status !== 404 && attempt.status !== 503) {
        throw new Error(lastErrorMessage);
      }
    }
  } else {
    throw new Error(`Gemini API error (${primaryAttempt.status}): ${primaryAttempt.detail}`);
  }

  if (!successfulResponse) {
    throw new Error(lastErrorMessage || 'Gemini API request failed across available models.');
  }

  const payload = (await successfulResponse.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
      finishReason?: string;
    }>;
  };

  const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  if (!rawText.trim()) {
    const reason = payload.candidates?.[0]?.finishReason;
    throw new Error(
      reason
        ? `Gemini returned no text (finish reason: ${reason}). Try a clearer photo.`
        : 'Gemini did not return any readable text from this image.'
    );
  }

  return parseJsonFromGeminiText<T>(rawText);
}

export interface ScannedLibraryResult {
  title: string;
  excerpt: string;
  content: string;
  tags: string[];
}

export async function scanPageForLibrary(
  file: File,
  category: LibraryCategory
): Promise<ScannedLibraryResult> {
  const categoryMeta = CATEGORY_META_MAP[category];
  const prompt = [
    `Transcribe the handwritten or printed writing in this image faithfully into JSON for the "${categoryMeta.label}" section of a creative writing app.`,
    `Do not invent story content that is not in the image. Preserve line breaks and paragraph breaks naturally.`,
    `Return ONLY valid JSON with this exact shape:`,
    `{`,
    `  "title": "Short descriptive title (or inferred heading from the page)",`,
    `  "excerpt": "Optional brief subtitle, character/context note, or one-sentence logline (empty string if none)",`,
    `  "content": "Full faithful transcription of the written text",`,
    `  "tags": ["1 to 4 concise lowercase keyword tags"]`,
    `}`,
  ].join('\n');

  const result = await callGeminiVisionJson<Partial<ScannedLibraryResult>>(file, prompt);
  return {
    title:
      typeof result.title === 'string' && result.title.trim()
        ? result.title.trim()
        : 'Scanned Page',
    excerpt: typeof result.excerpt === 'string' ? result.excerpt.trim() : '',
    content: typeof result.content === 'string' ? result.content.trim() : '',
    tags: Array.isArray(result.tags)
      ? normalizeTags(result.tags.filter((t): t is string => typeof t === 'string'))
      : [],
  };
}

export interface ScannedScreenplayResult {
  title: string;
  author: string;
  logline: string;
  blocks: ScreenplayBlock[];
}

const VALID_ELEMENT_TYPES = new Set<ScreenplayElementType>(
  SCREENPLAY_ELEMENTS.map((el) => el.type)
);

export async function scanPageForScreenplay(file: File): Promise<ScannedScreenplayResult> {
  const prompt = [
    `Transcribe this photographed or handwritten script page into structured screenplay JSON.`,
    `Faithfully preserve the text and classify each line/block into one of these exact types:`,
    `"scene_heading", "action", "character", "parenthetical", "dialogue", "transition", "shot".`,
    `Return ONLY valid JSON with this exact shape:`,
    `{`,
    `  "title": "Script title (or 'Scanned Script' if none shown)",`,
    `  "author": "Author line if visible, otherwise empty string",`,
    `  "logline": "Optional short logline if visible, otherwise empty string",`,
    `  "blocks": [`,
    `    { "type": "scene_heading", "text": "INT. ROOM - NIGHT" },`,
    `    { "type": "action", "text": "..." }`,
    `  ]`,
    `}`,
  ].join('\n');

  const raw = await callGeminiVisionJson<{
    title?: string;
    author?: string;
    logline?: string;
    blocks?: Array<{ type?: string; text?: string }>;
  }>(file, prompt);

  const sanitizedBlocks: ScreenplayBlock[] = (Array.isArray(raw.blocks) ? raw.blocks : [])
    .filter((b) => typeof b?.text === 'string' && b.text.trim().length > 0)
    .map((b) => {
      const candidateType = b.type as ScreenplayElementType;
      const type: ScreenplayElementType = VALID_ELEMENT_TYPES.has(candidateType)
        ? candidateType
        : 'action';
      return {
        id: createBlockId(),
        type,
        text: b.text!.trim(),
      };
    });

  if (sanitizedBlocks.length === 0) {
    sanitizedBlocks.push({
      id: createBlockId(),
      type: 'action',
      text: '',
    });
  }

  return {
    title:
      typeof raw.title === 'string' && raw.title.trim()
        ? raw.title.trim()
        : 'Scanned Screenplay',
    author: typeof raw.author === 'string' ? raw.author.trim() : '',
    logline: typeof raw.logline === 'string' ? raw.logline.trim() : '',
    blocks: sanitizedBlocks,
  };
}
