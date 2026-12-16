import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Download,
  FileAudio,
  HardDrive,
  Loader2,
  Mic,
  Pause,
  Play,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  DEFAULT_MULTILINGUAL_MODEL,
  getWhisperModelMeta,
  WHISPER_LANGUAGES,
  WHISPER_MODELS,
  type WhisperModelId,
} from '../../config/whisper';
import {
  decodeAudioBlobToMono16k,
  formatRecordingDuration,
  getAudioRecordingSupport,
} from '../../utils/audioProcessor';
import {
  formatCleanedTranscription,
  formatRawTranscription,
} from '../../utils/transcriptionFormatter';
import { transcribeAudioWithWhisper } from '../../utils/whisperClient';
import {
  formatModelBytes,
  getPreferredWhisperModel,
  inspectAllWhisperModelCaches,
  recordWhisperModelDownloaded,
  setPreferredWhisperModel,
  type WhisperModelCacheStatus,
} from '../../utils/whisperModelCache';
import './WhisperDictationPanel.css';

export type TranscriptionMode = 'raw' | 'cleaned';
export type InsertionPlacement = 'cursor' | 'end';

interface WhisperDictationPanelProps {
  open: boolean;
  documentTitle?: string;
  documentCategoryLabel?: string;
  onClose: () => void;
  onInsertText: (text: string, mode: TranscriptionMode, placement: InsertionPlacement) => void;
}

type RecordingState = 'idle' | 'recording' | 'paused';

export function WhisperDictationPanel({
  open,
  documentTitle,
  documentCategoryLabel,
  onClose,
  onInsertText,
}: WhisperDictationPanelProps) {
  const support = useMemo(() => getAudioRecordingSupport(), []);

  const [modelId, setModelId] = useState<WhisperModelId>(getPreferredWhisperModel);
  const [language, setLanguage] = useState<string>('english');
  const [autoSwitchNotice, setAutoSwitchNotice] = useState<string | null>(null);
  const [cacheMap, setCacheMap] = useState<Record<WhisperModelId, WhisperModelCacheStatus> | null>(
    null
  );
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const [recordingState, setRecordingState] = useState<RecordingState>('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioLabel, setAudioLabel] = useState<string>('');

  const [processing, setProcessing] = useState(false);
  const [progressText, setProgressText] = useState<string>('');
  const [progressPercent, setProgressPercent] = useState<number | null>(null);
  const [activeBackend, setActiveBackend] = useState<string | null>(null);
  const [lastElapsedMs, setLastElapsedMs] = useState<number | null>(null);

  const [activeMode, setActiveMode] = useState<TranscriptionMode>('raw');
  const [placement, setPlacement] = useState<InsertionPlacement>('cursor');
  const [rawDraft, setRawDraft] = useState('');
  const [cleanedDraft, setCleanedDraft] = useState('');
  const [insertedNotice, setInsertedNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedModel = useMemo(() => getWhisperModelMeta(modelId), [modelId]);
  const selectedCache = cacheMap?.[modelId];

  useEffect(() => {
    if (!open) return;
    setModelId(getPreferredWhisperModel());
    void inspectAllWhisperModelCaches().then(setCacheMap);
  }, [open]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const handleModelChange = (nextModel: WhisperModelId) => {
    setModelId(nextModel);
    setPreferredWhisperModel(nextModel);
    setAutoSwitchNotice(null);
    const meta = getWhisperModelMeta(nextModel);
    if (meta.englishOnly && language !== 'english') {
      setLanguage('english');
      setAutoSwitchNotice('Switched language to English because Whisper Tiny (English) is English-only.');
    }
  };

  const handleLanguageChange = (nextLang: string) => {
    setLanguage(nextLang);
    setAutoSwitchNotice(null);
    if (nextLang !== 'english' && selectedModel.englishOnly) {
      setModelId(DEFAULT_MULTILINGUAL_MODEL);
      setPreferredWhisperModel(DEFAULT_MULTILINGUAL_MODEL);
      setAutoSwitchNotice(
        'Switched to Whisper Base (Multilingual) for accurate native-script transcription. You can also choose Whisper Small for highest multilingual accuracy.'
      );
    }
  };

  // Clean up object URLs on replacement/unmount
  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  // Clean up active recording tracks on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const currentTranscript = activeMode === 'raw' ? rawDraft : cleanedDraft;
  const draftWordCount = useMemo(() => {
    const trimmed = currentTranscript.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [currentTranscript]);

  if (!open) return null;

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startTimer = () => {
    stopTimer();
    timerRef.current = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
  };

  const stopStreamTracks = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  };

  const saveRecordedBlob = (blob: Blob, label: string) => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioBlob(blob);
    setAudioUrl(URL.createObjectURL(blob));
    setAudioLabel(label);
    setInsertedNotice(null);
  };

  const handleStartRecording = async () => {
    if (!support.supported) {
      setError(support.reason ?? 'Microphone recording is not supported in this browser.');
      return;
    }

    setError(null);
    setInsertedNotice(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      chunksRef.current = [];

      const recorder = support.preferredMimeType
        ? new MediaRecorder(stream, { mimeType: support.preferredMimeType })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onerror = () => {
        stopTimer();
        stopStreamTracks();
        setRecordingState('idle');
        if (chunksRef.current.length > 0) {
          const salvaged = new Blob(chunksRef.current, {
            type: recorder.mimeType || 'audio/webm',
          });
          saveRecordedBlob(salvaged, 'Recovered recording');
          setError(
            'Recording was interrupted, but your recorded audio so far was preserved below.'
          );
        } else {
          setError('Recording encountered an error before audio was captured. Please try again.');
        }
      };

      recorder.onstop = () => {
        stopTimer();
        stopStreamTracks();
        setRecordingState('idle');

        if (chunksRef.current.length > 0) {
          const blob = new Blob(chunksRef.current, {
            type: recorder.mimeType || 'audio/webm',
          });
          saveRecordedBlob(blob, 'Voice recording');
        } else {
          setError('No audio data was captured. Please check your microphone and try again.');
        }
      };

      // Salvage recording if OS/device disconnects the mic unexpectedly
      stream.getAudioTracks().forEach((track) => {
        track.onended = () => {
          if (recorder.state !== 'inactive') {
            recorder.stop();
          }
        };
      });

      mediaRecorderRef.current = recorder;
      setElapsedSec(0);
      recorder.start(250);
      setRecordingState('recording');
      startTimer();
    } catch (err: unknown) {
      stopTimer();
      stopStreamTracks();
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setError(
          'Microphone permission was denied. Allow microphone access in your browser address bar, or upload an existing audio file below.'
        );
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setError(
          'No microphone was detected on this device. Connect a microphone or upload an audio file instead.'
        );
      } else {
        setError(
          err instanceof Error
            ? `Could not start recording: ${err.message}`
            : 'Unable to access the microphone.'
        );
      }
    }
  };

  const handlePauseResume = () => {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return;

    try {
      if (recorder.state === 'recording') {
        recorder.pause();
        stopTimer();
        setRecordingState('paused');
      } else if (recorder.state === 'paused') {
        recorder.resume();
        startTimer();
        setRecordingState('recording');
      }
    } catch {
      setError('Pause/resume is not supported by this browser’s audio recorder.');
    }
  };

  const handleStopRecording = () => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
  };

  const handleUploadAudio = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError(null);
    saveRecordedBlob(file, file.name);
  };

  const handleDownloadAudio = () => {
    if (!audioUrl || !audioBlob) return;
    const ext = audioBlob.type.includes('mp4')
      ? 'm4a'
      : audioBlob.type.includes('wav')
        ? 'wav'
        : audioBlob.type.includes('mpeg')
          ? 'mp3'
          : 'webm';
    const link = document.createElement('a');
    link.href = audioUrl;
    link.download = `my-tales-recording-${new Date().toISOString().slice(0, 10)}.${ext}`;
    link.click();
  };

  const handleDiscardRecording = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioBlob(null);
    setAudioUrl(null);
    setAudioLabel('');
    setElapsedSec(0);
    setError(null);
  };

  const handleTranscribe = async () => {
    if (!audioBlob) {
      setError('Record your voice or upload an audio file first.');
      return;
    }

    if (!isOnline && selectedCache && !selectedCache.isCached) {
      const cachedAlt = cacheMap
        ? WHISPER_MODELS.find((m) => cacheMap[m.id]?.isCached)
        : undefined;
      setError(
        cachedAlt
          ? `${selectedModel.name} is not downloaded yet and you are offline. Switch to your cached model (${cachedAlt.name}) or connect once to download.`
          : `${selectedModel.name} is not cached yet and you are currently offline. Connect to the internet once to download it, then it will work offline.`
      );
      return;
    }

    setProcessing(true);
    setError(null);
    setInsertedNotice(null);
    setProgressPercent(null);
    setProgressText('Decoding & resampling audio to 16 kHz locally…');

    try {
      const { pcm } = await decodeAudioBlobToMono16k(audioBlob);

      setProgressText(
        selectedCache?.isCached
          ? `Loading cached ${selectedModel.shortName} offline…`
          : `Downloading & loading ${selectedModel.shortName} (~${selectedModel.approxDownloadMb} MB)…`
      );
      const result = await transcribeAudioWithWhisper({
        modelId,
        audio: pcm,
        language,
        onProgress: (ev) => {
          if (typeof ev.progress === 'number') {
            setProgressPercent(Math.round(ev.progress));
          }
          if (ev.file) {
            setProgressText(`${ev.status}: ${ev.file}`);
          } else if (ev.status) {
            setProgressText(ev.status);
          }
        },
      });

      recordWhisperModelDownloaded(modelId, result.backend);
      void inspectAllWhisperModelCaches().then(setCacheMap);

      setActiveBackend(result.backend === 'webgpu' ? 'WebGPU' : 'WebAssembly');
      setLastElapsedMs(result.elapsedMs);

      const raw = formatRawTranscription(result.text);
      const cleaned = formatCleanedTranscription(result.text, language);

      if (!raw) {
        setError(
          'Whisper did not detect clear speech in this clip. Your audio recording is preserved above so you can replay or retry.'
        );
      } else {
        setRawDraft(raw);
        setCleanedDraft(cleaned);
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Transcription failed. Your recording is preserved above so you can retry or download it.'
      );
    } finally {
      setProcessing(false);
      setProgressText('');
      setProgressPercent(null);
    }
  };

  const handleRecleanFromRaw = () => {
    if (!rawDraft.trim()) return;
    setCleanedDraft(formatCleanedTranscription(rawDraft, language));
    setInsertedNotice(null);
  };

  const handleInsert = () => {
    const text = currentTranscript.trim();
    if (!text) return;
    onInsertText(text, activeMode, placement);
    const targetName = documentTitle?.trim() || 'your document';
    setInsertedNotice(
      `Inserted ${placement === 'cursor' ? 'at cursor' : 'at end'} into “${targetName}” — autosaving locally`
    );
  };

  return (
    <section
      className="whisper-panel"
      aria-label="On-device Whisper Voice Dictation"
    >
      <header className="whisper-panel__header">
        <div className="whisper-panel__title-group">
          <span className="whisper-panel__icon" aria-hidden="true">
            <Mic size={16} />
          </span>
          <div>
            <div className="whisper-panel__title-row">
              <h2 className="whisper-panel__title">Voice Dictation (On-Device Whisper)</h2>
              {documentCategoryLabel && (
                <span className="whisper-doc-badge" title="Target document in Writing Studio">
                  {documentCategoryLabel}
                  {documentTitle?.trim() ? ` · ${documentTitle.trim()}` : ''}
                </span>
              )}
            </div>
            <p className="whisper-panel__sub">
              Speak naturally — audio is transcribed locally on your device and never uploaded.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="whisper-panel__close"
          onClick={onClose}
          aria-label="Close voice dictation panel"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </header>

      {/* Model & Language Controls */}
      <div className="whisper-panel__config">
        <div className="whisper-field">
          <label htmlFor="whisper-model-select" className="whisper-field__label">
            Whisper Model
          </label>
          <select
            id="whisper-model-select"
            className="whisper-field__select"
            value={modelId}
            disabled={processing}
            onChange={(e) => handleModelChange(e.target.value as WhisperModelId)}
          >
            {WHISPER_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} (~{m.approxDownloadMb} MB)
              </option>
            ))}
          </select>
        </div>

        <div className="whisper-field">
          <label htmlFor="whisper-lang-select" className="whisper-field__label">
            Language
          </label>
          <select
            id="whisper-lang-select"
            className="whisper-field__select"
            value={language}
            disabled={processing}
            onChange={(e) => handleLanguageChange(e.target.value)}
          >
            {WHISPER_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {autoSwitchNotice && (
        <p className="whisper-panel__hint" role="status">
          <ShieldCheck size={13} aria-hidden="true" />
          <span>{autoSwitchNotice}</span>
        </p>
      )}

      <div className="whisper-cache-row">
        {selectedCache?.isCached ? (
          <span className="whisper-cache-pill whisper-cache-pill--ready">
            <CheckCircle2 size={12} aria-hidden="true" />
            <span>Cached · Ready Offline ({formatModelBytes(selectedCache.cachedBytes)})</span>
          </span>
        ) : (
          <span className="whisper-cache-pill">
            <HardDrive size={12} aria-hidden="true" />
            <span>One-time ~{selectedModel.approxDownloadMb} MB download on first use</span>
          </span>
        )}
        <Link to="/settings#whisper-models" className="whisper-manage-link">
          Manage Offline Models
        </Link>
      </div>

      <p className="whisper-panel__hint">
        <ShieldCheck size={13} aria-hidden="true" />
        <span>
          {selectedModel.recommendedFor} {selectedModel.memoryNote} Model files download only when
          you click <strong>Transcribe Locally</strong> and are cached for offline use.
        </span>
      </p>

      {/* Recorder Controls */}
      <div className="whisper-recorder">
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          className="sr-only"
          aria-label="Upload local audio file to transcribe"
          onChange={handleUploadAudio}
        />

        <div className="whisper-recorder__controls">
          {recordingState === 'idle' ? (
            <>
              <button
                type="button"
                className="whisper-btn whisper-btn--record"
                disabled={processing || !support.supported}
                onClick={() => void handleStartRecording()}
              >
                <Mic size={15} aria-hidden="true" />
                <span>Start Recording</span>
              </button>

              <button
                type="button"
                className="whisper-btn whisper-btn--secondary"
                disabled={processing}
                onClick={() => fileInputRef.current?.click()}
              >
                <FileAudio size={15} aria-hidden="true" />
                <span>Upload Audio</span>
              </button>
            </>
          ) : (
            <>
              <span
                className={`whisper-timer ${
                  recordingState === 'recording' ? 'whisper-timer--live' : ''
                }`}
                role="status"
                aria-live="off"
              >
                <span className="whisper-timer__dot" aria-hidden="true" />
                <span>
                  {recordingState === 'paused' ? 'Paused' : 'Recording'} ·{' '}
                  {formatRecordingDuration(elapsedSec)}
                </span>
              </span>

              {support.canPauseResume && (
                <button
                  type="button"
                  className="whisper-btn whisper-btn--secondary"
                  onClick={handlePauseResume}
                >
                  {recordingState === 'paused' ? (
                    <>
                      <Play size={14} aria-hidden="true" />
                      <span>Resume</span>
                    </>
                  ) : (
                    <>
                      <Pause size={14} aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                className="whisper-btn whisper-btn--stop"
                onClick={handleStopRecording}
              >
                <Square size={13} aria-hidden="true" />
                <span>Stop</span>
              </button>
            </>
          )}
        </div>

        {/* Preserved Recording Playback + Transcribe Action */}
        {audioUrl && audioBlob && recordingState === 'idle' && (
          <div className="whisper-clip-bar">
            <div className="whisper-clip-bar__top">
              <span className="whisper-clip-bar__label">{audioLabel}</span>
              <div className="whisper-clip-bar__actions">
                <button
                  type="button"
                  className="whisper-mini-btn"
                  onClick={handleDownloadAudio}
                  title="Download audio recording as a backup"
                >
                  <Download size={13} aria-hidden="true" />
                  <span>Save Audio</span>
                </button>
                <button
                  type="button"
                  className="whisper-mini-btn whisper-mini-btn--danger"
                  disabled={processing}
                  onClick={handleDiscardRecording}
                  title="Clear recording"
                >
                  <Trash2 size={13} aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            <audio controls src={audioUrl} className="whisper-audio-player" />

            <button
              type="button"
              className="whisper-btn whisper-btn--primary"
              disabled={processing}
              onClick={() => void handleTranscribe()}
            >
              {processing ? (
                <>
                  <Loader2 size={15} className="spin" aria-hidden="true" />
                  <span>Transcribing locally…</span>
                </>
              ) : (
                <span>Transcribe Locally with Whisper</span>
              )}
            </button>
          </div>
        )}

        {processing && (
          <div className="whisper-progress" role="status" aria-live="polite">
            <div className="whisper-progress__row">
              <span>{progressText || 'Preparing Whisper…'}</span>
              {progressPercent !== null && <span>{progressPercent}%</span>}
            </div>
            {progressPercent !== null && (
              <div className="whisper-progress__track">
                <div
                  className="whisper-progress__fill"
                  style={{ width: `${Math.min(100, Math.max(2, progressPercent))}%` }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {error && (
        <div className="whisper-error" role="alert">
          <AlertCircle size={15} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Dual-Mode Editable Transcription Output (Raw vs. Cleaned) */}
      {(rawDraft || cleanedDraft) && (
        <div className="whisper-output">
          <div className="whisper-output__bar">
            <div className="whisper-mode-tabs" role="tablist" aria-label="Transcription mode">
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === 'raw'}
                className={`whisper-mode-tab ${
                  activeMode === 'raw' ? 'whisper-mode-tab--active' : ''
                }`}
                onClick={() => setActiveMode('raw')}
              >
                Raw Transcription
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === 'cleaned'}
                className={`whisper-mode-tab ${
                  activeMode === 'cleaned' ? 'whisper-mode-tab--active' : ''
                }`}
                onClick={() => setActiveMode('cleaned')}
              >
                Cleaned Transcription
              </button>
            </div>

            <div className="whisper-output__meta">
              {draftWordCount > 0 && (
                <span className="whisper-word-badge">
                  {draftWordCount} {draftWordCount === 1 ? 'word' : 'words'}
                </span>
              )}
              {activeMode === 'cleaned' && rawDraft.trim() && (
                <button
                  type="button"
                  className="whisper-mini-btn"
                  onClick={handleRecleanFromRaw}
                  title="Re-generate cleaned punctuation and spacing from your edited Raw text"
                >
                  <RefreshCw size={12} aria-hidden="true" />
                  <span>Re-clean from Raw</span>
                </button>
              )}
              {activeBackend && lastElapsedMs !== null && (
                <span className="whisper-engine-badge">
                  {activeBackend} · {(lastElapsedMs / 1000).toFixed(1)}s
                </span>
              )}
            </div>
          </div>

          <p className="whisper-output__note">
            {activeMode === 'raw'
              ? 'Raw mode preserves your exact spoken words and repetitions without rewriting. Edit freely before inserting.'
              : 'Cleaned mode improves punctuation, capitalization, and spacing while keeping your original words and literary repetitions intact.'}
          </p>

          <textarea
            rows={5}
            className="whisper-output__textarea"
            aria-label={
              activeMode === 'raw'
                ? 'Editable raw transcription'
                : 'Editable cleaned transcription'
            }
            value={currentTranscript}
            onChange={(e) => {
              setInsertedNotice(null);
              if (activeMode === 'raw') {
                setRawDraft(e.target.value);
              } else {
                setCleanedDraft(e.target.value);
              }
            }}
          />

          <div className="whisper-output__footer">
            {insertedNotice ? (
              <span className="whisper-inserted-ok" role="status">
                <Check size={14} aria-hidden="true" />
                <span>{insertedNotice}</span>
              </span>
            ) : (
              <span className="whisper-output__tip">
                Accuracy depends on microphone clarity, accent, and model size.
              </span>
            )}

            <div className="whisper-insert-controls">
              <label className="whisper-placement-select" title="Choose where to insert dictated text">
                <span className="sr-only">Insertion position</span>
                <select
                  aria-label="Insertion position"
                  value={placement}
                  onChange={(e) => setPlacement(e.target.value as InsertionPlacement)}
                >
                  <option value="cursor">At Cursor</option>
                  <option value="end">At End</option>
                </select>
              </label>

              <button
                type="button"
                className="whisper-btn whisper-btn--primary"
                disabled={!currentTranscript.trim()}
                onClick={handleInsert}
              >
                <PlusCircle size={15} aria-hidden="true" />
                <span>Insert into Document</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
