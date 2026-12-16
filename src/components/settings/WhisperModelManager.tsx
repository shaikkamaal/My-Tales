import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Download,
  HardDrive,
  Loader2,
  Mic,
  RefreshCw,
  Trash2,
  WifiOff,
} from 'lucide-react';
import { WHISPER_MODELS, type WhisperModelId } from '../../config/whisper';
import { loadWhisperModel } from '../../utils/whisperClient';
import {
  checkStorageAndDeviceForModel,
  deleteCachedWhisperModel,
  detectWhisperDeviceCapabilities,
  formatModelBytes,
  getPreferredWhisperModel,
  inspectAllWhisperModelCaches,
  recordWhisperModelDownloaded,
  setPreferredWhisperModel,
  type WhisperDeviceCapabilities,
  type WhisperModelCacheStatus,
} from '../../utils/whisperModelCache';
import './WhisperModelManager.css';

interface WhisperModelManagerProps {
  isOnline: boolean;
}

export function WhisperModelManager({ isOnline }: WhisperModelManagerProps) {
  const [preferredModel, setPreferredModel] = useState<WhisperModelId>(getPreferredWhisperModel);
  const [cachesMap, setCachesMap] = useState<Record<WhisperModelId, WhisperModelCacheStatus> | null>(
    null
  );
  const [caps, setCaps] = useState<WhisperDeviceCapabilities | null>(null);

  const [downloadingModel, setDownloadingModel] = useState<WhisperModelId | null>(null);
  const [downloadProgressText, setDownloadProgressText] = useState<string>('');
  const [downloadPercent, setDownloadPercent] = useState<number | null>(null);
  const [deletingModel, setDeletingModel] = useState<WhisperModelId | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const refreshStatus = useCallback(async () => {
    const [cacheInfo, deviceCaps] = await Promise.all([
      inspectAllWhisperModelCaches(),
      detectWhisperDeviceCapabilities(),
    ]);
    setCachesMap(cacheInfo);
    setCaps(deviceCaps);
  }, []);

  useEffect(() => {
    void refreshStatus();
  }, [refreshStatus]);

  const handleSelectDefault = (modelId: WhisperModelId) => {
    setPreferredWhisperModel(modelId);
    setPreferredModel(modelId);
    setFeedback({
      kind: 'success',
      text: 'Default Whisper model updated for Writing Studio.',
    });
  };

  const handleDownloadModel = async (modelId: WhisperModelId) => {
    if (!isOnline) {
      setFeedback({
        kind: 'error',
        text: 'You are currently offline. Connect to the internet once to download this Whisper model for offline use.',
      });
      return;
    }

    if (caps) {
      const check = checkStorageAndDeviceForModel(modelId, caps);
      if (!check.ok && check.warning) {
        setFeedback({ kind: 'error', text: check.warning });
        return;
      }
    }

    setDownloadingModel(modelId);
    setDownloadProgressText('Connecting to model host…');
    setDownloadPercent(0);
    setFeedback(null);

    try {
      const loaded = await loadWhisperModel(modelId, (ev) => {
        if (typeof ev.progress === 'number') {
          setDownloadPercent(Math.round(ev.progress));
        }
        if (ev.file) {
          setDownloadProgressText(`${ev.status}: ${ev.file}`);
        } else if (ev.status) {
          setDownloadProgressText(ev.status);
        }
      });

      recordWhisperModelDownloaded(modelId, loaded.backend);
      setPreferredWhisperModel(modelId);
      setPreferredModel(modelId);
      await refreshStatus();

      setFeedback({
        kind: 'success',
        text: `Model cached locally and ready for offline transcription (${
          loaded.backend === 'webgpu' ? 'WebGPU' : 'WebAssembly'
        }).`,
      });
    } catch (err: unknown) {
      await refreshStatus();
      setFeedback({
        kind: 'error',
        text:
          err instanceof Error
            ? `Download or load failed: ${err.message}`
            : 'Model download was interrupted. You can retry or clear partial files below.',
      });
    } finally {
      setDownloadingModel(null);
      setDownloadProgressText('');
      setDownloadPercent(null);
    }
  };

  const handleDeleteModel = async (modelId: WhisperModelId) => {
    setDeletingModel(modelId);
    setFeedback(null);
    try {
      await deleteCachedWhisperModel(modelId);
      await refreshStatus();
      setFeedback({
        kind: 'success',
        text: 'Cached model files removed from this device.',
      });
    } catch {
      setFeedback({
        kind: 'error',
        text: 'Unable to delete cached model files.',
      });
    } finally {
      setDeletingModel(null);
    }
  };

  const totalCachedBytes = cachesMap
    ? Object.values(cachesMap).reduce((sum, item) => sum + item.cachedBytes, 0)
    : 0;
  const cachedCount = cachesMap
    ? Object.values(cachesMap).filter((item) => item.isCached).length
    : 0;

  return (
    <section
      id="whisper-models"
      className="settings-card"
      aria-labelledby="whisper-manager-heading"
    >
      <div className="settings-card__header">
        <span className="settings-card__icon" aria-hidden="true">
          <Mic size={18} />
        </span>
        <div>
          <h2 id="whisper-manager-heading" className="settings-card__title">
            Offline Whisper Models &amp; Voice Engine
          </h2>
          <p className="settings-card__desc">
            Download an on-device Whisper model once while online so voice dictation in Writing
            Studio works completely offline. Model files are never downloaded automatically without
            your permission and are preserved across app updates.
          </p>
        </div>
      </div>

      {/* Device & Storage Capabilities Strip */}
      <div className="wm-status-strip">
        <span className={`pwa-pill ${caps?.hasWebGpu ? 'pwa-pill--installed' : ''}`}>
          <Cpu size={13} aria-hidden="true" />
          <span>
            {caps
              ? caps.hasWebGpu
                ? 'WebGPU Accelerated (with WASM fallback)'
                : caps.hasWasm
                  ? 'WebAssembly (CPU) Engine'
                  : 'Unsupported Browser'
              : 'Checking device…'}
          </span>
        </span>

        <span className={`pwa-pill ${cachedCount > 0 ? 'pwa-pill--installed' : ''}`}>
          <HardDrive size={13} aria-hidden="true" />
          <span>
            {cachedCount > 0
              ? `${cachedCount} ${cachedCount === 1 ? 'model' : 'models'} cached (${formatModelBytes(
                  totalCachedBytes
                )})`
              : 'No models cached yet'}
          </span>
        </span>

        {caps?.storageAvailableBytes !== null && caps?.storageAvailableBytes !== undefined && (
          <span className="pwa-pill">
            <span>{formatModelBytes(caps.storageAvailableBytes)} free browser storage</span>
          </span>
        )}

        <button
          type="button"
          className="wm-refresh-btn"
          onClick={() => void refreshStatus()}
          title="Refresh cached model status"
        >
          <RefreshCw size={13} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      {!isOnline && (
        <div className="wm-offline-note" role="status">
          <WifiOff size={14} aria-hidden="true" />
          <span>
            You are offline. Any model marked <strong>Cached Offline</strong> below is ready for
            local transcription right now; uncached models require a one-time internet connection.
          </span>
        </div>
      )}

      {/* Model List */}
      <div className="wm-model-list">
        {WHISPER_MODELS.map((model) => {
          const status = cachesMap?.[model.id];
          const isCached = Boolean(status?.isCached);
          const isPartial = Boolean(status?.isPartial);
          const isPreferred = preferredModel === model.id;
          const isBusy = downloadingModel === model.id;
          const isDeleting = deletingModel === model.id;
          const deviceCheck = caps ? checkStorageAndDeviceForModel(model.id, caps) : { ok: true };

          return (
            <div
              key={model.id}
              className={`wm-model-card ${isPreferred ? 'wm-model-card--default' : ''}`}
            >
              <div className="wm-model-card__top">
                <div>
                  <div className="wm-model-card__title-row">
                    <h3 className="wm-model-card__name">{model.name}</h3>
                    {isPreferred && <span className="wm-badge wm-badge--gold">Default</span>}
                    {isCached && (
                      <span className="wm-badge wm-badge--ok">
                        <CheckCircle2 size={11} aria-hidden="true" />
                        <span>Cached Offline · {formatModelBytes(status?.cachedBytes ?? 0)}</span>
                      </span>
                    )}
                    {isPartial && (
                      <span className="wm-badge wm-badge--warn">
                        <AlertTriangle size={11} aria-hidden="true" />
                        <span>Incomplete Download</span>
                      </span>
                    )}
                    {!isCached && !isPartial && (
                      <span className="wm-badge">Not Downloaded · ~{model.approxDownloadMb} MB</span>
                    )}
                  </div>
                  <p className="wm-model-card__desc">{model.recommendedFor}</p>
                  <p className="wm-model-card__meta">{model.memoryNote}</p>
                </div>
              </div>

              {deviceCheck.warning && (
                <p className="wm-model-warning">
                  <AlertTriangle size={13} aria-hidden="true" />
                  <span>{deviceCheck.warning}</span>
                </p>
              )}

              {isBusy && (
                <div className="wm-progress" role="status" aria-live="polite">
                  <div className="wm-progress__row">
                    <span>{downloadProgressText || 'Downloading model…'}</span>
                    {downloadPercent !== null && <span>{downloadPercent}%</span>}
                  </div>
                  {downloadPercent !== null && (
                    <div className="wm-progress__track">
                      <div
                        className="wm-progress__fill"
                        style={{ width: `${Math.min(100, Math.max(2, downloadPercent))}%` }}
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="wm-model-card__actions">
                {!isCached ? (
                  <button
                    type="button"
                    className="settings-action-btn"
                    disabled={Boolean(downloadingModel) || !isOnline || !deviceCheck.ok}
                    onClick={() => void handleDownloadModel(model.id)}
                  >
                    {isBusy ? (
                      <>
                        <Loader2 size={14} className="spin" aria-hidden="true" />
                        <span>Downloading…</span>
                      </>
                    ) : (
                      <>
                        <Download size={14} aria-hidden="true" />
                        <span>
                          {isPartial
                            ? `Retry Download (~${model.approxDownloadMb} MB)`
                            : `Download (~${model.approxDownloadMb} MB)`}
                        </span>
                      </>
                    )}
                  </button>
                ) : (
                  !isPreferred && (
                    <button
                      type="button"
                      className="settings-action-btn"
                      onClick={() => handleSelectDefault(model.id)}
                    >
                      <span>Set as Default</span>
                    </button>
                  )
                )}

                {!isCached && !isPreferred && (
                  <button
                    type="button"
                    className="settings-secondary-btn"
                    disabled={Boolean(downloadingModel)}
                    onClick={() => handleSelectDefault(model.id)}
                  >
                    <span>Select as Default</span>
                  </button>
                )}

                {(isCached || isPartial) && (
                  <button
                    type="button"
                    className="settings-secondary-btn"
                    disabled={Boolean(downloadingModel) || isDeleting}
                    onClick={() => void handleDeleteModel(model.id)}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    <span>
                      {isDeleting
                        ? 'Removing…'
                        : isPartial
                          ? 'Clear Partial Files'
                          : 'Delete Cached Model'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {feedback && (
        <p
          className={`backup-feedback ${
            feedback.kind === 'error' ? 'backup-feedback--error' : 'backup-feedback--success'
          }`}
          role="status"
        >
          {feedback.text}
        </p>
      )}
    </section>
  );
}
