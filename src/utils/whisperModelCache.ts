import {
  DEFAULT_WHISPER_MODEL,
  getWhisperModelMeta,
  WHISPER_MODELS,
  type WhisperModelId,
} from '../config/whisper';
import { unloadWhisperModel } from './whisperClient';

const PREFERRED_MODEL_KEY = 'my-tales:whisper-preferred-model';
const MODEL_META_KEY = 'my-tales:whisper-model-meta:v1';
const TRANSFORMERS_CACHE_NAME = 'transformers-cache';

export interface WhisperModelCacheStatus {
  modelId: WhisperModelId;
  isCached: boolean;
  isPartial: boolean;
  cachedFiles: number;
  cachedBytes: number;
  downloadedAt: string | null;
}

export interface WhisperDeviceCapabilities {
  hasWebGpu: boolean;
  hasWasm: boolean;
  hasCacheApi: boolean;
  deviceMemoryGb: number | null;
  cpuCores: number | null;
  storageUsageBytes: number | null;
  storageQuotaBytes: number | null;
  storageAvailableBytes: number | null;
}

interface StoredModelMetaMap {
  [modelId: string]: {
    downloadedAt: string;
    backend?: 'webgpu' | 'wasm';
  };
}

function readModelMetaMap(): StoredModelMetaMap {
  try {
    const raw = window.localStorage.getItem(MODEL_META_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object') {
      return parsed as StoredModelMetaMap;
    }
  } catch {
    // Ignore storage read errors
  }
  return {};
}

function writeModelMetaMap(map: StoredModelMetaMap): void {
  try {
    window.localStorage.setItem(MODEL_META_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage write errors
  }
}

export function recordWhisperModelDownloaded(
  modelId: WhisperModelId,
  backend?: 'webgpu' | 'wasm'
): void {
  const map = readModelMetaMap();
  map[modelId] = {
    downloadedAt: new Date().toISOString(),
    backend,
  };
  writeModelMetaMap(map);
}

export function getPreferredWhisperModel(): WhisperModelId {
  try {
    const saved = window.localStorage.getItem(PREFERRED_MODEL_KEY);
    if (saved && WHISPER_MODELS.some((m) => m.id === saved)) {
      return saved as WhisperModelId;
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_WHISPER_MODEL;
}

export function setPreferredWhisperModel(modelId: WhisperModelId): void {
  try {
    window.localStorage.setItem(PREFERRED_MODEL_KEY, modelId);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Inspects browser Cache API (`transformers-cache`) to determine which Whisper
 * models are cached locally on this device and how much storage they occupy.
 */
export async function inspectAllWhisperModelCaches(): Promise<
  Record<WhisperModelId, WhisperModelCacheStatus>
> {
  const metaMap = readModelMetaMap();
  const result = {} as Record<WhisperModelId, WhisperModelCacheStatus>;

  for (const model of WHISPER_MODELS) {
    result[model.id] = {
      modelId: model.id,
      isCached: false,
      isPartial: false,
      cachedFiles: 0,
      cachedBytes: 0,
      downloadedAt: metaMap[model.id]?.downloadedAt ?? null,
    };
  }

  if (typeof window === 'undefined' || !('caches' in window)) {
    return result;
  }

  try {
    const cacheNames = await caches.keys();
    const targetCaches = cacheNames.filter(
      (name) => name === TRANSFORMERS_CACHE_NAME || name.includes('transformers')
    );

    for (const cacheName of targetCaches) {
      const cache = await caches.open(cacheName);
      const requests = await cache.keys();

      for (const req of requests) {
        const url = req.url;
        const matchedModel = WHISPER_MODELS.find((m) => url.includes(m.id));
        if (!matchedModel) continue;

        const entry = result[matchedModel.id];
        entry.cachedFiles += 1;

        try {
          const response = await cache.match(req);
          if (response) {
            const lenHeader = response.headers.get('content-length');
            if (lenHeader && !Number.isNaN(Number(lenHeader))) {
              entry.cachedBytes += Number(lenHeader);
            } else {
              const blob = await response.clone().blob();
              entry.cachedBytes += blob.size;
            }
          }
        } catch {
          // Ignore opaque or unreadable cache entries
        }
      }
    }

    // A Whisper ONNX model is considered fully cached when at least 3 core assets
    // (config/tokenizer + encoder + decoder ONNX weights) totaling >= 10 MB are present.
    for (const model of WHISPER_MODELS) {
      const entry = result[model.id];
      const minExpectedBytes = 10 * 1024 * 1024;
      if (entry.cachedFiles >= 3 && entry.cachedBytes >= minExpectedBytes) {
        entry.isCached = true;
        entry.isPartial = false;
      } else if (entry.cachedFiles > 0) {
        entry.isCached = false;
        entry.isPartial = true;
      }
    }
  } catch {
    // Return safe defaults if Cache API is blocked in private mode
  }

  return result;
}

/**
 * Deletes cached files for a single Whisper model from browser Cache API
 * without touching any other models, app caches, or user stories.
 */
export async function deleteCachedWhisperModel(modelId: WhisperModelId): Promise<number> {
  try {
    await unloadWhisperModel();
  } catch {
    // Ignore if worker was not active
  }

  let deletedCount = 0;

  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const cacheNames = await caches.keys();
      const targetCaches = cacheNames.filter(
        (name) => name === TRANSFORMERS_CACHE_NAME || name.includes('transformers')
      );

      for (const cacheName of targetCaches) {
        const cache = await caches.open(cacheName);
        const requests = await cache.keys();
        for (const req of requests) {
          if (req.url.includes(modelId)) {
            const ok = await cache.delete(req);
            if (ok) deletedCount += 1;
          }
        }
      }
    } catch {
      // Ignore cache deletion errors
    }
  }

  const map = readModelMetaMap();
  delete map[modelId];
  writeModelMetaMap(map);

  return deletedCount;
}

export async function detectWhisperDeviceCapabilities(): Promise<WhisperDeviceCapabilities> {
  let hasWebGpu = false;
  try {
    const nav = navigator as Navigator & {
      gpu?: { requestAdapter?: () => Promise<unknown | null> };
    };
    if (nav?.gpu && typeof nav.gpu.requestAdapter === 'function') {
      const adapter = await nav.gpu.requestAdapter();
      hasWebGpu = Boolean(adapter);
    }
  } catch {
    hasWebGpu = false;
  }

  const hasWasm = typeof WebAssembly === 'object';
  const hasCacheApi = typeof window !== 'undefined' && 'caches' in window;
  const navExtra = navigator as Navigator & { deviceMemory?: number };
  const deviceMemoryGb =
    typeof navExtra.deviceMemory === 'number' ? navExtra.deviceMemory : null;
  const cpuCores =
    typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : null;

  let storageUsageBytes: number | null = null;
  let storageQuotaBytes: number | null = null;
  let storageAvailableBytes: number | null = null;

  try {
    if (navigator.storage && typeof navigator.storage.estimate === 'function') {
      const est = await navigator.storage.estimate();
      if (typeof est.usage === 'number') storageUsageBytes = est.usage;
      if (typeof est.quota === 'number') storageQuotaBytes = est.quota;
      if (storageQuotaBytes !== null && storageUsageBytes !== null) {
        storageAvailableBytes = Math.max(0, storageQuotaBytes - storageUsageBytes);
      }
    }
  } catch {
    // Ignore estimate errors
  }

  return {
    hasWebGpu,
    hasWasm,
    hasCacheApi,
    deviceMemoryGb,
    cpuCores,
    storageUsageBytes,
    storageQuotaBytes,
    storageAvailableBytes,
  };
}

export function checkStorageAndDeviceForModel(
  modelId: WhisperModelId,
  caps: WhisperDeviceCapabilities
): { ok: boolean; warning?: string } {
  const model = getWhisperModelMeta(modelId);
  const requiredBytes = model.approxDownloadMb * 1.6 * 1024 * 1024;

  if (!caps.hasWasm && !caps.hasWebGpu) {
    return {
      ok: false,
      warning: 'This browser supports neither WebGPU nor WebAssembly, so local Whisper cannot run here.',
    };
  }

  if (caps.storageAvailableBytes !== null && caps.storageAvailableBytes < requiredBytes) {
    const availMb = Math.round(caps.storageAvailableBytes / (1024 * 1024));
    return {
      ok: false,
      warning: `Low browser storage (${availMb} MB available; ~${Math.round(model.approxDownloadMb * 1.6)} MB recommended for ${model.shortName}). Free space or delete an unused model first.`,
    };
  }

  if (modelId === 'onnx-community/whisper-small' && caps.deviceMemoryGb !== null && caps.deviceMemoryGb <= 4) {
    return {
      ok: true,
      warning: `This device reports ~${caps.deviceMemoryGb} GB RAM. Whisper Small (~240 MB) may run slowly or run out of memory — Whisper Tiny or Base is safer here.`,
    };
  }

  return { ok: true };
}

export function formatModelBytes(bytes: number): string {
  if (bytes <= 0) return '0 MB';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`;
  if (mb >= 10) return `${mb.toFixed(1)} MB`;
  return `${mb.toFixed(2)} MB`;
}
