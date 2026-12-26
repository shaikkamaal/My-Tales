import { useRef, useState, type ChangeEvent } from 'react';
import {
  BookMarked,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Flame,
  HardDriveDownload,
  History,
  KeyRound,
  Keyboard,
  Moon,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sun,
  Trash2,
  Upload,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { useLibrary } from '../context/LibraryContext';
import { useScreenplays } from '../context/ScreenplayContext';
import { useConnections } from '../context/ConnectionsContext';
import { useOfflineAndInstall } from '../hooks/useOfflineAndInstall';
import {
  downloadBackupJson,
  formatBytes,
  getLastBackupTimestamp,
  getRecoverySnapshotInfo,
  restoreBackupSnapshot,
  restoreRecoverySnapshot,
  validateBackupJson,
  type BackupSummary,
  type MyTalesBackupPayload,
} from '../utils/backup';
import {
  clearGeminiApiKey,
  getAvailableGeminiModels,
  getGeminiApiKey,
  getGeminiModel,
  setGeminiApiKey,
  setGeminiModel,
  testGeminiApiKey,
  type DiscoveredGeminiModel,
} from '../utils/pageScanner';
import { WhisperModelManager } from '../components/settings/WhisperModelManager';
import './SettingsPage.css';

function formatTimestamp(iso: string | null): string {
  if (!iso) return 'No backup exported yet';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Unknown';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function SettingsPage() {
  const {
    preferences,
    prefersReducedMotion,
    setAppearance,
    setShowOpeningReveal,
    setBioscopeSoundEnabled,
    setBioscopeSkipIntro,
    triggerIntroReplay,
  } = useSettings();
  const { entries, refreshFromDb: refreshLibrary } = useLibrary();
  const { screenplays, refreshFromDb: refreshScreenplays } = useScreenplays();
  const { worlds, characters, connections, refreshFromDb: refreshConnections } = useConnections();

  const {
    isOnline,
    canInstall,
    isInstalled,
    serviceWorkerSupported,
    storageEstimate,
    promptInstall,
    refreshStorageEstimate,
  } = useOfflineAndInstall();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [lastBackupAt, setLastBackupAt] = useState<string | null>(getLastBackupTimestamp);
  const [recoveryInfo, setRecoveryInfo] = useState(getRecoverySnapshotInfo);
  const [exportBusy, setExportBusy] = useState(false);

  const [pendingRestore, setPendingRestore] = useState<{
    filename: string;
    payload: MyTalesBackupPayload;
    summary: BackupSummary;
  } | null>(null);
  const [restoreMode, setRestoreMode] = useState<'merge' | 'replace'>('merge');
  const [restoreBusy, setRestoreBusy] = useState(false);
  const [backupMessage, setBackupMessage] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  // Page Scanner (Gemini Vision BYOK) state
  const [apiKeyInput, setApiKeyInput] = useState<string>(getGeminiApiKey);
  const [savedKeyExists, setSavedKeyExists] = useState<boolean>(() => Boolean(getGeminiApiKey()));
  const [showApiKey, setShowApiKey] = useState(false);
  const [geminiModel, setGeminiModelState] = useState<string>(getGeminiModel);
  const [availableModels, setAvailableModels] =
    useState<DiscoveredGeminiModel[]>(getAvailableGeminiModels);
  const [testingApiKey, setTestingApiKey] = useState(false);
  const [apiKeyMessage, setApiKeyMessage] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  const refreshAllContexts = async () => {
    await Promise.all([
      refreshLibrary(),
      refreshScreenplays(),
      refreshConnections(),
      refreshStorageEstimate(),
    ]);
    setRecoveryInfo(getRecoverySnapshotInfo());
  };

  const handleExportBackup = async () => {
    setExportBusy(true);
    setBackupMessage(null);
    try {
      const snapshot = await downloadBackupJson();
      setLastBackupAt(snapshot.exportedAt);
      setBackupMessage({
        kind: 'success',
        text: `Exported backup (${snapshot.data.entries.length} library works, ${snapshot.data.screenplays.length} scripts, ${snapshot.data.worlds.length} worlds, ${snapshot.data.characters.length} characters, ${snapshot.data.connections.length} links).`,
      });
    } catch (err: unknown) {
      setBackupMessage({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to export backup JSON.',
      });
    } finally {
      setExportBusy(false);
    }
  };

  const handleBackupFileSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    setBackupMessage(null);
    if (!file) return;

    try {
      const text = await file.text();
      const validation = validateBackupJson(text);
      if (!validation.ok) {
        setPendingRestore(null);
        setBackupMessage({ kind: 'error', text: validation.error });
        return;
      }
      setPendingRestore({
        filename: file.name,
        payload: validation.payload,
        summary: validation.summary,
      });
      setRestoreMode('merge');
    } catch {
      setPendingRestore(null);
      setBackupMessage({ kind: 'error', text: 'Unable to read the selected backup file.' });
    }
  };

  const handleConfirmRestore = async () => {
    if (!pendingRestore) return;
    setRestoreBusy(true);
    setBackupMessage(null);
    try {
      const summary = await restoreBackupSnapshot(pendingRestore.payload, restoreMode);
      await refreshAllContexts();
      setPendingRestore(null);
      setBackupMessage({
        kind: 'success',
        text: `Restored (${restoreMode === 'merge' ? 'Merged' : 'Replaced'}) ${summary.entries} library works, ${summary.screenplays} scripts, ${summary.worlds} worlds, ${summary.characters} characters, and ${summary.connections} links.`,
      });
    } catch (err: unknown) {
      setBackupMessage({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Restore failed. Your existing data is safe.',
      });
    } finally {
      setRestoreBusy(false);
    }
  };

  const handleSaveApiKey = () => {
    const trimmed = apiKeyInput.trim();
    if (!trimmed) {
      clearGeminiApiKey();
      setSavedKeyExists(false);
      setApiKeyMessage({ kind: 'success', text: 'API key cleared from this device.' });
      return;
    }
    setGeminiApiKey(trimmed);
    setGeminiModel(geminiModel);
    setSavedKeyExists(true);
    setApiKeyMessage({ kind: 'success', text: 'Gemini API key saved locally on this device.' });
  };

  const handleTestApiKey = async () => {
    setTestingApiKey(true);
    setApiKeyMessage(null);
    const result = await testGeminiApiKey(apiKeyInput);
    if (result.ok) {
      const trimmed = apiKeyInput.trim();
      if (trimmed) {
        setGeminiApiKey(trimmed);
        setSavedKeyExists(true);
      }
      if (result.models && result.models.length > 0) {
        setAvailableModels(result.models);
      }
      if (result.recommendedModel) {
        setGeminiModelState(result.recommendedModel);
      }
      setApiKeyMessage({ kind: 'success', text: result.message });
    } else {
      setApiKeyMessage({ kind: 'error', text: result.message });
    }
    setTestingApiKey(false);
  };

  const handleClearApiKey = () => {
    clearGeminiApiKey();
    setApiKeyInput('');
    setSavedKeyExists(false);
    setApiKeyMessage({ kind: 'success', text: 'API key removed from this device.' });
  };

  const handleRestoreRecoverySnapshot = async () => {
    setRestoreBusy(true);
    setBackupMessage(null);
    try {
      const summary = await restoreRecoverySnapshot();
      if (!summary) {
        setBackupMessage({ kind: 'error', text: 'No recovery snapshot was available.' });
        return;
      }
      await refreshAllContexts();
      setBackupMessage({
        kind: 'success',
        text: `Recovered previous snapshot (${summary.entries} library works, ${summary.screenplays} scripts).`,
      });
    } catch (err: unknown) {
      setBackupMessage({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to restore recovery snapshot.',
      });
    } finally {
      setRestoreBusy(false);
    }
  };

  return (
    <div className="settings-page animate-enter">
      <header className="settings-page__header">
        <h1 className="settings-page__title">Sanctuary Settings</h1>
        <p className="settings-page__subtitle">
          Personalize your opening experience, manage offline backups, and protect your creative
          archive.
        </p>
      </header>

      {/* 0. Application Appearance (Independent of Individual Document Themes) */}
      <section className="settings-card" aria-labelledby="appearance-heading">
        <div className="settings-card__header">
          <span className="settings-card__icon" aria-hidden="true">
            {preferences.appearance === 'light' ? <Sun size={18} /> : <Moon size={18} />}
          </span>
          <div>
            <h2 id="appearance-heading" className="settings-card__title">
              Application Appearance
            </h2>
            <p className="settings-card__desc">
              Choose a clean, distraction-free Light Mode or Dark Mode for the standard My Tales
              workspace.
            </p>
          </div>
        </div>

        <div className="appearance-toggle-group" role="group" aria-label="Application appearance">
          <button
            type="button"
            className={`appearance-option ${
              preferences.appearance === 'light' ? 'appearance-option--active' : ''
            }`}
            aria-pressed={preferences.appearance === 'light'}
            onClick={() => setAppearance('light')}
          >
            <Sun size={15} aria-hidden="true" />
            <span>Light Mode (Neutral Default)</span>
          </button>
          <button
            type="button"
            className={`appearance-option ${
              preferences.appearance === 'dark' ? 'appearance-option--active' : ''
            }`}
            aria-pressed={preferences.appearance === 'dark'}
            onClick={() => setAppearance('dark')}
          >
            <Moon size={15} aria-hidden="true" />
            <span>Dark Mode</span>
          </button>
        </div>
      </section>

      {/* 0.5. Offline Whisper Models & Voice Engine (Version 3.3) */}
      <WhisperModelManager isOnline={isOnline} />

      {/* 1. Opening Brand Reveal */}
      <section className="settings-card" aria-labelledby="opening-exp-heading">
        <div className="settings-card__header">
          <span className="settings-card__icon" aria-hidden="true">
            <Flame size={18} />
          </span>
          <div>
            <h2 id="opening-exp-heading" className="settings-card__title">
              Opening Brand Reveal
            </h2>
            <p className="settings-card__desc">
              Control the lightweight Fire-Dragon “MY TALES” brand reveal when opening a new
              session.
            </p>
          </div>
        </div>

        <div className="settings-row">
          <div className="settings-row__info">
            <span id="toggle-opening-reveal-label" className="settings-row__label">
              Play Fire-Dragon reveal on launch
            </span>
            <p className="settings-row__hint">
              Plays once per session on initial startup and never interrupts in-app navigation.
            </p>
          </div>

          <button
            id="toggle-opening-reveal"
            type="button"
            role="switch"
            aria-checked={preferences.showOpeningReveal}
            aria-labelledby="toggle-opening-reveal-label"
            className={`toggle-switch ${
              preferences.showOpeningReveal ? 'toggle-switch--on' : ''
            }`}
            onClick={() => setShowOpeningReveal(!preferences.showOpeningReveal)}
          >
            <span className="toggle-switch__thumb" />
          </button>
        </div>

        <div className="settings-row settings-row--divider">
          <div className="settings-row__info">
            <span className="settings-row__label">Preview Opening Reveal</span>
            <p className="settings-row__hint">
              Watch the Fire-Dragon “MY TALES” reveal at any time (press Escape or click Skip to
              exit).
            </p>
          </div>

          <button type="button" className="settings-action-btn" onClick={triggerIntroReplay}>
            <Flame size={15} aria-hidden="true" />
            <span>Replay Reveal</span>
          </button>
        </div>
      </section>

      {/* 2. Bioscope Edition Preferences */}
      <section className="settings-card" aria-labelledby="bioscope-pref-heading">
        <div className="settings-card__header">
          <span className="settings-card__icon" aria-hidden="true">
            <BookMarked size={18} />
          </span>
          <div>
            <h2 id="bioscope-pref-heading" className="settings-card__title">
              Bioscope Edition &amp; Motion
            </h2>
            <p className="settings-card__desc">
              Customize the optional vintage-book Bioscope experience and motion accessibility.
            </p>
          </div>
        </div>

        <div className="settings-row">
          <div className="settings-row__info">
            <span id="toggle-bioscope-sound-label" className="settings-row__label">
              Subtle page-turning audio
            </span>
            <p className="settings-row__hint">
              Plays a soft paper-turn sound when opening the Bioscope book or flipping sticky-note
              tabs.
            </p>
          </div>

          <button
            id="toggle-bioscope-sound"
            type="button"
            role="switch"
            aria-checked={preferences.bioscopeSoundEnabled}
            aria-labelledby="toggle-bioscope-sound-label"
            className={`toggle-switch ${
              preferences.bioscopeSoundEnabled ? 'toggle-switch--on' : ''
            }`}
            onClick={() => setBioscopeSoundEnabled(!preferences.bioscopeSoundEnabled)}
          >
            <span className="toggle-switch__thumb" />
          </button>
        </div>

        <div className="settings-row settings-row--divider">
          <div className="settings-row__info">
            <span id="toggle-bioscope-skip-label" className="settings-row__label">
              Skip Bioscope cover-opening animation
            </span>
            <p className="settings-row__hint">
              Opens directly to the open-book dashboard when entering Bioscope Edition. Always
              skipped automatically if system Reduced Motion is active.
            </p>
          </div>

          <button
            id="toggle-bioscope-skip"
            type="button"
            role="switch"
            aria-checked={preferences.bioscopeSkipIntro}
            aria-labelledby="toggle-bioscope-skip-label"
            className={`toggle-switch ${preferences.bioscopeSkipIntro ? 'toggle-switch--on' : ''}`}
            onClick={() => setBioscopeSkipIntro(!preferences.bioscopeSkipIntro)}
          >
            <span className="toggle-switch__thumb" />
          </button>
        </div>

        <div className="settings-row settings-row--divider">
          <div className="settings-row__info">
            <span className="settings-row__label">Launch Bioscope Edition</span>
            <p className="settings-row__hint">
              Enter the vintage orange book desk experience using your existing saved stories and
              screenplays.
            </p>
          </div>

          <Link to="/bioscope" className="settings-action-btn">
            <BookMarked size={15} aria-hidden="true" />
            <span>Open Bioscope</span>
          </Link>
        </div>

        <dl className="settings-dl">
          <div className="settings-dl__item">
            <dt>System Reduced Motion</dt>
            <dd>{prefersReducedMotion ? 'Enabled (animations minimized)' : 'Standard motion'}</dd>
          </div>
        </dl>
      </section>

      {/* 3. Backup, Restore & Data Recovery (Version 1.6) */}
      <section className="settings-card" aria-labelledby="backup-heading">
        <div className="settings-card__header">
          <span className="settings-card__icon" aria-hidden="true">
            <HardDriveDownload size={18} />
          </span>
          <div>
            <h2 id="backup-heading" className="settings-card__title">
              Backup, Restore &amp; Data Recovery
            </h2>
            <p className="settings-card__desc">
              Export your complete My Tales universe as a portable JSON archive or restore from a
              saved backup.
            </p>
          </div>
        </div>

        <div className="backup-stats-grid" aria-label="Local IndexedDB record counts">
          <div className="backup-stat">
            <span className="backup-stat__val">{entries.length}</span>
            <span className="backup-stat__lbl">Library Works</span>
          </div>
          <div className="backup-stat">
            <span className="backup-stat__val">{screenplays.length}</span>
            <span className="backup-stat__lbl">Screenplays</span>
          </div>
          <div className="backup-stat">
            <span className="backup-stat__val">{worlds.length}</span>
            <span className="backup-stat__lbl">Worlds</span>
          </div>
          <div className="backup-stat">
            <span className="backup-stat__val">{characters.length}</span>
            <span className="backup-stat__lbl">Characters</span>
          </div>
          <div className="backup-stat">
            <span className="backup-stat__val">{connections.length}</span>
            <span className="backup-stat__lbl">Links</span>
          </div>
        </div>

        <div className="settings-row settings-row--divider">
          <div className="settings-row__info">
            <span className="settings-row__label">Full JSON Backup</span>
            <p className="settings-row__hint">
              Last backup: {formatTimestamp(lastBackupAt)} · Estimated local usage:{' '}
              {formatBytes(storageEstimate.usageBytes)}
            </p>
          </div>

          <div className="backup-actions">
            <button
              type="button"
              className="settings-action-btn"
              disabled={exportBusy}
              onClick={() => void handleExportBackup()}
            >
              <Download size={15} aria-hidden="true" />
              <span>{exportBusy ? 'Exporting…' : 'Export Full Backup (.json)'}</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="sr-only"
              aria-label="Choose backup JSON file to restore"
              onChange={(e) => void handleBackupFileSelected(e)}
            />
            <button
              type="button"
              className="settings-secondary-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={15} aria-hidden="true" />
              <span>Restore from Backup (.json)</span>
            </button>
          </div>
        </div>

        {/* Restore Preview & Mode Selector */}
        {pendingRestore && (
          <div className="restore-preview" role="region" aria-label="Backup restore preview">
            <div className="restore-preview__head">
              <strong>Ready to restore: {pendingRestore.filename}</strong>
              <span>Exported {formatTimestamp(pendingRestore.summary.exportedAt)}</span>
            </div>
            <p className="restore-preview__counts">
              Contains {pendingRestore.summary.entries} library works,{' '}
              {pendingRestore.summary.screenplays} screenplays, {pendingRestore.summary.worlds}{' '}
              worlds, {pendingRestore.summary.characters} characters, and{' '}
              {pendingRestore.summary.connections} links.
            </p>

            <div className="restore-mode-group" role="radiogroup" aria-label="Restore mode">
              <label className="restore-mode-option">
                <input
                  type="radio"
                  name="restore-mode"
                  value="merge"
                  checked={restoreMode === 'merge'}
                  onChange={() => setRestoreMode('merge')}
                />
                <span>
                  <strong>Merge with existing data (Recommended)</strong> — Keeps your current works
                  and adds or updates items from the backup.
                </span>
              </label>

              <label className="restore-mode-option">
                <input
                  type="radio"
                  name="restore-mode"
                  value="replace"
                  checked={restoreMode === 'replace'}
                  onChange={() => setRestoreMode('replace')}
                />
                <span>
                  <strong>Replace all local data</strong> — Automatically saves a recovery snapshot
                  first, then restores strictly from this file.
                </span>
              </label>
            </div>

            <div className="restore-preview__actions">
              <button
                type="button"
                className="settings-secondary-btn"
                disabled={restoreBusy}
                onClick={() => setPendingRestore(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="settings-action-btn"
                disabled={restoreBusy}
                onClick={() => void handleConfirmRestore()}
              >
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>{restoreBusy ? 'Restoring…' : 'Confirm Restore'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Automatic Pre-Replace Recovery Snapshot */}
        {recoveryInfo && (
          <div className="settings-row settings-row--divider">
            <div className="settings-row__info">
              <span className="settings-row__label">
                <History size={14} className="inline-icon" aria-hidden="true" /> Automatic Recovery
                Snapshot Available
              </span>
              <p className="settings-row__hint">
                Saved {formatTimestamp(recoveryInfo.savedAt)} before your last replace restore (
                {recoveryInfo.summary.entries} works, {recoveryInfo.summary.screenplays} scripts).
              </p>
            </div>

            <button
              type="button"
              className="settings-secondary-btn"
              disabled={restoreBusy}
              onClick={() => void handleRestoreRecoverySnapshot()}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Restore Previous Snapshot</span>
            </button>
          </div>
        )}

        {backupMessage && (
          <p
            className={`backup-feedback ${
              backupMessage.kind === 'error'
                ? 'backup-feedback--error'
                : 'backup-feedback--success'
            }`}
            role="status"
          >
            {backupMessage.text}
          </p>
        )}
      </section>

      {/* 4. Offline & Mobile App (PWA) */}
      <section className="settings-card" aria-labelledby="pwa-heading">
        <div className="settings-card__header">
          <span className="settings-card__icon" aria-hidden="true">
            <Smartphone size={18} />
          </span>
          <div>
            <h2 id="pwa-heading" className="settings-card__title">
              Offline &amp; Mobile App (PWA)
            </h2>
            <p className="settings-card__desc">
              Install My Tales on your phone or desktop and keep writing without an internet
              connection.
            </p>
          </div>
        </div>

        <div className="settings-row">
          <div className="settings-row__info">
            <span className="settings-row__label">
              {isOnline ? (
                <>
                  <Wifi size={14} className="inline-icon" aria-hidden="true" /> Connection: Online
                </>
              ) : (
                <>
                  <WifiOff size={14} className="inline-icon" aria-hidden="true" /> Connection: Offline
                </>
              )}
            </span>
            <p className="settings-row__hint">
              {isOnline
                ? 'All writing continues saving directly to your device’s IndexedDB.'
                : 'Offline mode active — all edits, themes, and local backups continue working normally.'}
            </p>
          </div>

          {isInstalled ? (
            <span className="pwa-pill pwa-pill--installed">Installed as App</span>
          ) : canInstall ? (
            <button
              type="button"
              className="settings-action-btn"
              onClick={() => void promptInstall()}
            >
              <Smartphone size={15} aria-hidden="true" />
              <span>Install My Tales</span>
            </button>
          ) : (
            <span className="pwa-pill">
              {serviceWorkerSupported ? 'PWA Ready' : 'Standard Browser'}
            </span>
          )}
        </div>

        {!isInstalled && (
          <p className="pwa-install-guide">
            To add to your phone home screen: on <strong>Android Chrome</strong> tap{' '}
            <code>⋮ → Install app</code>; on <strong>iPhone Safari</strong> tap{' '}
            <code>Share → Add to Home Screen</code>.
          </p>
        )}
      </section>

      {/* 5. Optional Handwriting Vision API (Gemini — Not Required for PDF/OCR Import) */}
      <section className="settings-card" aria-labelledby="scanner-api-heading">
        <div className="settings-card__header">
          <span className="settings-card__icon" aria-hidden="true">
            <KeyRound size={18} />
          </span>
          <div>
            <h2 id="scanner-api-heading" className="settings-card__title">
              Optional Handwriting Vision API (Not Required)
            </h2>
            <p className="settings-card__desc">
              PDF importing and browser-local OCR (Tesseract.js) work 100% locally with no API key.
              Optionally add a personal Google Gemini key here only if you want cloud vision for
              difficult handwritten notebook photos.
            </p>
          </div>
        </div>

        <div className="scanner-api-status-row">
          <span className={`pwa-pill ${savedKeyExists ? 'pwa-pill--installed' : ''}`}>
            {savedKeyExists ? 'API Key Configured' : 'Not Configured'}
          </span>
          <span className="settings-row__hint">
            Stored strictly on this device. Never uploaded to GitHub or included in JSON backups.
          </span>
        </div>

        <div className="scanner-api-form">
          <div className="scanner-api-field">
            <label htmlFor="gemini-api-key-input" className="settings-row__label">
              Google Gemini API Key
            </label>
            <div className="scanner-api-input-wrap">
              <input
                id="gemini-api-key-input"
                type={showApiKey ? 'text' : 'password'}
                className="scanner-api-input"
                value={apiKeyInput}
                onChange={(e) => {
                  setApiKeyInput(e.target.value);
                  setApiKeyMessage(null);
                }}
                placeholder="AIzaSy…"
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="button"
                className="scanner-api-eye"
                onClick={() => setShowApiKey((v) => !v)}
                aria-label={showApiKey ? 'Hide API key' : 'Show API key'}
                title={showApiKey ? 'Hide API key' : 'Show API key'}
              >
                {showApiKey ? (
                  <EyeOff size={15} aria-hidden="true" />
                ) : (
                  <Eye size={15} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div className="scanner-api-model">
            <label htmlFor="gemini-model-select" className="settings-row__label">
              Vision Model
            </label>
            <select
              id="gemini-model-select"
              className="scanner-api-select"
              value={geminiModel}
              onChange={(e) => {
                setGeminiModelState(e.target.value);
                setGeminiModel(e.target.value);
              }}
            >
              {availableModels.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="scanner-api-actions">
          <button type="button" className="settings-action-btn" onClick={handleSaveApiKey}>
            <KeyRound size={14} aria-hidden="true" />
            <span>Save API Key</span>
          </button>

          <button
            type="button"
            className="settings-secondary-btn"
            disabled={testingApiKey || !apiKeyInput.trim()}
            onClick={() => void handleTestApiKey()}
          >
            <CheckCircle2 size={14} aria-hidden="true" />
            <span>{testingApiKey ? 'Testing…' : 'Test Connection'}</span>
          </button>

          {savedKeyExists && (
            <button type="button" className="settings-secondary-btn" onClick={handleClearApiKey}>
              <Trash2 size={14} aria-hidden="true" />
              <span>Clear Key</span>
            </button>
          )}
        </div>

        {apiKeyMessage && (
          <p
            className={`backup-feedback ${
              apiKeyMessage.kind === 'error'
                ? 'backup-feedback--error'
                : 'backup-feedback--success'
            }`}
            role="status"
          >
            {apiKeyMessage.text}
          </p>
        )}
      </section>

      {/* 6. Keyboard Shortcuts Reference */}
      <section className="settings-card" aria-labelledby="shortcuts-heading">
        <div className="settings-card__header">
          <span className="settings-card__icon" aria-hidden="true">
            <Keyboard size={18} />
          </span>
          <div>
            <h2 id="shortcuts-heading" className="settings-card__title">
              Keyboard Shortcuts
            </h2>
            <p className="settings-card__desc">
              Navigate studios effortlessly without lifting your hands from the keyboard.
            </p>
          </div>
        </div>

        <dl className="settings-dl">
          <div className="settings-dl__item">
            <dt>Writing Studio</dt>
            <dd>
              <code>Ctrl+B</code> Bold · <code>Ctrl+I</code> Italic · <code>Ctrl+U</code> Underline
              · <code>Alt+Shift+V</code> Voice Dictation · <code>Ctrl+Z</code> /{' '}
              <code>Ctrl+Y</code> Undo &amp; Redo
            </dd>
          </div>
          <div className="settings-dl__item">
            <dt>Screenplay Studio</dt>
            <dd>
              <code>Enter</code> Next element · <code>Tab</code> Cycle element / accept character ·{' '}
              <code>Ctrl+1–7</code> Direct element switch (Scene → Shot)
            </dd>
          </div>
          <div className="settings-dl__item">
            <dt>Global Sanctuary</dt>
            <dd>
              <code>Esc</code> Close open modal, dismiss transition, or skip opening reveal
            </dd>
          </div>
        </dl>
      </section>

      {/* 6. Local-First Foundation */}
      <section className="settings-card" aria-labelledby="storage-heading">
        <div className="settings-card__header">
          <span className="settings-card__icon" aria-hidden="true">
            <ShieldCheck size={18} />
          </span>
          <div>
            <h2 id="storage-heading" className="settings-card__title">
              Local-First Foundation
            </h2>
            <p className="settings-card__desc">
              My Tales is private and personal by design — no accounts or external tracking.
            </p>
          </div>
        </div>

        <dl className="settings-dl">
          <div className="settings-dl__item">
            <dt>Application Version</dt>
            <dd>4.0.0 (Standard &amp; Bioscope Edition)</dd>
          </div>
          <div className="settings-dl__item">
            <dt>Creative Works Storage</dt>
            <dd>
              Stored privately on your device in browser <code>IndexedDB</code> (
              <code>my-tales-db</code> v3: <code>entries</code>, <code>screenplays</code>,{' '}
              <code>worlds</code>, <code>characters</code>, and <code>connections</code> stores).
            </dd>
          </div>
          <div className="settings-dl__item">
            <dt>Preferences Storage</dt>
            <dd>
              Browser <code>localStorage</code> is used only for lightweight UI preferences, last
              backup timestamp, and pre-replace recovery snapshots.
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
