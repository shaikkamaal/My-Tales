import type { WhisperModelId } from '../config/whisper';
import type {
  WhisperDeviceBackend,
  WhisperWorkerRequest,
  WhisperWorkerResponse,
} from '../workers/whisperWorker';

export interface WhisperProgressEvent {
  status: string;
  file?: string;
  progress?: number;
  loaded?: number;
  total?: number;
}

export interface WhisperTranscribeResult {
  text: string;
  modelId: WhisperModelId;
  backend: WhisperDeviceBackend;
  elapsedMs: number;
}

type PendingHandler = {
  resolve: (value: unknown) => void;
  reject: (reason: Error) => void;
  onProgress?: (event: WhisperProgressEvent) => void;
};

let workerInstance: Worker | null = null;
let nextRequestId = 1;
const pending = new Map<number, PendingHandler>();

function getWorker(): Worker {
  if (workerInstance) return workerInstance;

  const worker = new Worker(new URL('../workers/whisperWorker.ts', import.meta.url), {
    type: 'module',
  });

  worker.addEventListener('message', (event: MessageEvent<WhisperWorkerResponse>) => {
    const msg = event.data;
    const handler = pending.get(msg.requestId);
    if (!handler) return;

    if (msg.type === 'progress') {
      handler.onProgress?.({
        status: msg.status,
        file: msg.file,
        progress: msg.progress,
        loaded: msg.loaded,
        total: msg.total,
      });
      return;
    }

    pending.delete(msg.requestId);

    if (msg.type === 'error') {
      handler.reject(new Error(msg.message));
      return;
    }

    handler.resolve(msg);
  });

  worker.addEventListener('error', (err) => {
    const errorObj = new Error(err.message || 'Whisper Web Worker encountered an unexpected error.');
    for (const [id, handler] of pending.entries()) {
      pending.delete(id);
      handler.reject(errorObj);
    }
    worker.terminate();
    workerInstance = null;
  });

  workerInstance = worker;
  return worker;
}

export async function loadWhisperModel(
  modelId: WhisperModelId,
  onProgress?: (event: WhisperProgressEvent) => void
): Promise<{ modelId: WhisperModelId; backend: WhisperDeviceBackend }> {
  const worker = getWorker();
  const requestId = nextRequestId++;

  return new Promise((resolve, reject) => {
    pending.set(requestId, {
      resolve: (res) => {
        const loaded = res as Extract<WhisperWorkerResponse, { type: 'loaded' }>;
        resolve({ modelId: loaded.modelId, backend: loaded.backend });
      },
      reject,
      onProgress,
    });

    const req: WhisperWorkerRequest = {
      type: 'load',
      requestId,
      modelId,
      preferWebGpu: true,
    };
    worker.postMessage(req);
  });
}

export async function transcribeAudioWithWhisper(params: {
  modelId: WhisperModelId;
  audio: Float32Array;
  language: string;
  onProgress?: (event: WhisperProgressEvent) => void;
}): Promise<WhisperTranscribeResult> {
  const worker = getWorker();
  const requestId = nextRequestId++;

  return new Promise((resolve, reject) => {
    pending.set(requestId, {
      resolve: (res) => {
        const result = res as Extract<WhisperWorkerResponse, { type: 'result' }>;
        resolve({
          text: result.text,
          modelId: result.modelId,
          backend: result.backend,
          elapsedMs: result.elapsedMs,
        });
      },
      reject,
      onProgress: params.onProgress,
    });

    // Copy Float32Array so we can safely transfer the buffer without detaching caller state
    const transferable = new Float32Array(params.audio);
    const req: WhisperWorkerRequest = {
      type: 'transcribe',
      requestId,
      modelId: params.modelId,
      audio: transferable,
      language: params.language,
      preferWebGpu: true,
    };
    worker.postMessage(req, [transferable.buffer]);
  });
}

export async function unloadWhisperModel(): Promise<void> {
  if (!workerInstance) return;
  const worker = workerInstance;
  const requestId = nextRequestId++;

  return new Promise((resolve, reject) => {
    pending.set(requestId, {
      resolve: () => resolve(),
      reject,
    });
    const req: WhisperWorkerRequest = { type: 'unload', requestId };
    worker.postMessage(req);
  });
}
