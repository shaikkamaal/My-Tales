/// <reference lib="webworker" />
import { env, pipeline, type AutomaticSpeechRecognitionPipeline } from '@huggingface/transformers';
import type { WhisperModelId } from '../config/whisper';

// Cache downloaded model weights in browser Cache API for offline reuse
env.allowLocalModels = false;
env.useBrowserCache = true;

export type WhisperDeviceBackend = 'webgpu' | 'wasm';

export type WhisperWorkerRequest =
  | {
      type: 'load';
      requestId: number;
      modelId: WhisperModelId;
      preferWebGpu?: boolean;
    }
  | {
      type: 'transcribe';
      requestId: number;
      modelId: WhisperModelId;
      audio: Float32Array;
      language: string;
      preferWebGpu?: boolean;
    }
  | {
      type: 'unload';
      requestId: number;
    };

export type WhisperWorkerResponse =
  | {
      type: 'progress';
      requestId: number;
      status: string;
      file?: string;
      progress?: number;
      loaded?: number;
      total?: number;
    }
  | {
      type: 'loaded';
      requestId: number;
      modelId: WhisperModelId;
      backend: WhisperDeviceBackend;
    }
  | {
      type: 'result';
      requestId: number;
      text: string;
      modelId: WhisperModelId;
      backend: WhisperDeviceBackend;
      elapsedMs: number;
    }
  | {
      type: 'unloaded';
      requestId: number;
    }
  | {
      type: 'error';
      requestId: number;
      message: string;
    };

let activePipeline: AutomaticSpeechRecognitionPipeline | null = null;
let activeModelId: WhisperModelId | null = null;
let activeBackend: WhisperDeviceBackend = 'wasm';

async function detectWebGpuAvailable(): Promise<boolean> {
  try {
    const nav = self.navigator as Navigator & {
      gpu?: { requestAdapter?: () => Promise<unknown | null> };
    };
    if (!nav?.gpu || typeof nav.gpu.requestAdapter !== 'function') return false;
    const adapter = await nav.gpu.requestAdapter();
    return Boolean(adapter);
  } catch {
    return false;
  }
}

function formatFriendlyError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? 'Unknown error');
  const lower = raw.toLowerCase();

  if (lower.includes('failed to fetch') || lower.includes('networkerror') || lower.includes('load failed')) {
    return 'Unable to download model files (you appear offline or the download was interrupted). Connect to the internet once to cache the Whisper model, then it will work offline.';
  }
  if (lower.includes('out of memory') || lower.includes('oom') || lower.includes('memory')) {
    return 'Not enough browser memory to run this Whisper model. Try switching to Whisper Tiny (English), closing other tabs, and retrying.';
  }
  return raw;
}

async function ensureModelLoaded(
  modelId: WhisperModelId,
  requestId: number,
  preferWebGpu = true
): Promise<{ pipe: AutomaticSpeechRecognitionPipeline; backend: WhisperDeviceBackend }> {
  if (activePipeline && activeModelId === modelId) {
    return { pipe: activePipeline, backend: activeBackend };
  }

  if (activePipeline) {
    try {
      await activePipeline.dispose();
    } catch {
      // Ignore disposal errors
    }
    activePipeline = null;
    activeModelId = null;
  }

  const canUseWebGpu = preferWebGpu && (await detectWebGpuAvailable());
  const deviceOrder: WhisperDeviceBackend[] = canUseWebGpu ? ['webgpu', 'wasm'] : ['wasm'];

  let lastError: unknown = null;

  for (const device of deviceOrder) {
    try {
      const progress_callback = (info: {
        status?: string;
        file?: string;
        progress?: number;
        loaded?: number;
        total?: number;
      }) => {
        const msg: WhisperWorkerResponse = {
          type: 'progress',
          requestId,
          status: info.status ?? 'loading',
          file: info.file,
          progress: typeof info.progress === 'number' ? info.progress : undefined,
          loaded: typeof info.loaded === 'number' ? info.loaded : undefined,
          total: typeof info.total === 'number' ? info.total : undefined,
        };
        self.postMessage(msg);
      };

      // Keep audio encoder at higher precision (fp32 on WASM, fp16 on WebGPU) for
      // stronger multilingual phoneme recognition while keeping decoder quantized (q4/q8).
      const isMultilingual = !modelId.endsWith('.en');
      const dtypeConfig = isMultilingual
        ? {
            encoder_model: device === 'webgpu' ? ('fp16' as const) : ('fp32' as const),
            decoder_model_merged: 'q4' as const,
          }
        : ('q8' as const);

      const pipe = (await pipeline('automatic-speech-recognition', modelId, {
        device,
        dtype: dtypeConfig,
        progress_callback,
      })) as unknown as AutomaticSpeechRecognitionPipeline;

      activePipeline = pipe;
      activeModelId = modelId;
      activeBackend = device;
      return { pipe, backend: device };
    } catch (err) {
      lastError = err;
      // If WebGPU failed, fall back cleanly to WASM
      if (device === 'webgpu') {
        self.postMessage({
          type: 'progress',
          requestId,
          status: 'WebGPU unavailable — falling back to WebAssembly…',
        } satisfies WhisperWorkerResponse);
        continue;
      }
    }
  }

  throw lastError ?? new Error('Failed to load Whisper model.');
}

self.addEventListener('message', async (event: MessageEvent<WhisperWorkerRequest>) => {
  const req = event.data;

  if (req.type === 'unload') {
    if (activePipeline) {
      try {
        await activePipeline.dispose();
      } catch {
        // Ignore disposal errors
      }
      activePipeline = null;
      activeModelId = null;
    }
    self.postMessage({ type: 'unloaded', requestId: req.requestId } satisfies WhisperWorkerResponse);
    return;
  }

  if (req.type === 'load') {
    try {
      const { backend } = await ensureModelLoaded(req.modelId, req.requestId, req.preferWebGpu);
      self.postMessage({
        type: 'loaded',
        requestId: req.requestId,
        modelId: req.modelId,
        backend,
      } satisfies WhisperWorkerResponse);
    } catch (err) {
      self.postMessage({
        type: 'error',
        requestId: req.requestId,
        message: formatFriendlyError(err),
      } satisfies WhisperWorkerResponse);
    }
    return;
  }

  if (req.type === 'transcribe') {
    const start = performance.now();
    try {
      const { pipe, backend } = await ensureModelLoaded(
        req.modelId,
        req.requestId,
        req.preferWebGpu
      );

      self.postMessage({
        type: 'progress',
        requestId: req.requestId,
        status: 'Transcribing speech locally…',
      } satisfies WhisperWorkerResponse);

      const isEnglishOnly = req.modelId.endsWith('.en');
      const options: Record<string, unknown> = {
        chunk_length_s: 30,
        stride_length_s: 5,
        return_timestamps: false,
      };

      if (!isEnglishOnly) {
        // Explicitly transcribe in native language/script rather than translating to English
        options.task = 'transcribe';
        if (req.language && req.language !== 'auto') {
          options.language = req.language;
        }
      }

      const output = await pipe(req.audio, options);
      const text = Array.isArray(output)
        ? output.map((chunk) => chunk.text ?? '').join(' ').trim()
        : (output?.text ?? '').trim();

      self.postMessage({
        type: 'result',
        requestId: req.requestId,
        text,
        modelId: req.modelId,
        backend,
        elapsedMs: Math.round(performance.now() - start),
      } satisfies WhisperWorkerResponse);
    } catch (err) {
      self.postMessage({
        type: 'error',
        requestId: req.requestId,
        message: formatFriendlyError(err),
      } satisfies WhisperWorkerResponse);
    }
  }
});
