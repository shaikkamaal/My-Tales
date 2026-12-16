export interface AudioRecordingSupport {
  supported: boolean;
  canPauseResume: boolean;
  preferredMimeType: string | undefined;
  reason?: string;
}

const MIME_CANDIDATES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4',
  'audio/ogg;codecs=opus',
];

export function getAudioRecordingSupport(): AudioRecordingSupport {
  if (typeof window === 'undefined') {
    return { supported: false, canPauseResume: false, preferredMimeType: undefined, reason: 'Browser environment unavailable.' };
  }

  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
    return {
      supported: false,
      canPauseResume: false,
      preferredMimeType: undefined,
      reason: 'This browser does not expose microphone recording (requires HTTPS or localhost).',
    };
  }

  if (typeof MediaRecorder === 'undefined') {
    return {
      supported: false,
      canPauseResume: false,
      preferredMimeType: undefined,
      reason: 'MediaRecorder is not supported in this browser. You can still upload a recorded audio file.',
    };
  }

  const preferredMimeType = MIME_CANDIDATES.find(
    (mime) => typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(mime)
  );

  const canPauseResume = typeof MediaRecorder.prototype.pause === 'function';

  return {
    supported: true,
    canPauseResume,
    preferredMimeType,
  };
}

export interface DecodedWhisperAudio {
  pcm: Float32Array;
  durationSec: number;
  rmsLevel: number;
}

/**
 * Decodes any browser-supported audio Blob (WebM, MP4, WAV, MP3, OGG) into
 * 16 kHz mono Float32Array PCM expected by Whisper — 100% locally in memory.
 */
export async function decodeAudioBlobToMono16k(blob: Blob): Promise<DecodedWhisperAudio> {
  if (!blob || blob.size === 0) {
    throw new Error('The audio recording is empty. Please record again or choose another audio file.');
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioCtx) {
    throw new Error('Web Audio API is unavailable in this browser, so audio cannot be decoded locally.');
  }

  const arrayBuffer = await blob.arrayBuffer();
  const decodeCtx = new AudioCtx();
  let decoded: AudioBuffer;

  try {
    decoded = await decodeCtx.decodeAudioData(arrayBuffer.slice(0));
  } catch {
    throw new Error(
      'Unsupported or corrupted audio format. Try recording again or uploading a standard WAV, MP3, WebM, or M4A file.'
    );
  } finally {
    await decodeCtx.close().catch(() => {});
  }

  if (decoded.duration < 0.3) {
    throw new Error('Recording is too short (under 0.3 seconds). Speak a bit longer and try again.');
  }

  const targetSampleRate = 16000;
  const targetLength = Math.max(1, Math.ceil(decoded.duration * targetSampleRate));

  const offlineCtx = new OfflineAudioContext(1, targetLength, targetSampleRate);
  const source = offlineCtx.createBufferSource();
  source.buffer = decoded;
  source.connect(offlineCtx.destination);
  source.start(0);

  const resampled = await offlineCtx.startRendering();
  const pcm = resampled.getChannelData(0);

  // Measure RMS loudness to warn on silent recordings
  let sumSq = 0;
  for (let i = 0; i < pcm.length; i++) {
    sumSq += pcm[i] * pcm[i];
  }
  const rmsLevel = Math.sqrt(sumSq / Math.max(1, pcm.length));

  if (rmsLevel < 0.0005) {
    throw new Error(
      'No audible speech was detected (the recording appears silent). Check your microphone input and try again.'
    );
  }

  return {
    pcm: new Float32Array(pcm),
    durationSec: decoded.duration,
    rmsLevel,
  };
}

export function formatRecordingDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
