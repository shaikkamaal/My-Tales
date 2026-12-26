/**
 * Audible, realistic, 100% offline Web Audio page-turn & book-cover sound synthesizer.
 * Automatically unlocks AudioContext on the first user interaction so sounds are
 * never silently swallowed by browser autoplay policies.
 */

let sharedAudioCtx: AudioContext | null = null;
let unlockListenersAttached = false;

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;

  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new Ctx();
    } catch {
      return null;
    }
  }

  if (!unlockListenersAttached) {
    unlockListenersAttached = true;
    const unlock = () => {
      if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
        void sharedAudioCtx.resume().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  return sharedAudioCtx;
}

/** Call inside any click/tap handler to guarantee AudioContext is unlocked immediately. */
export function unlockPageTurnAudio(): void {
  const ctx = ensureAudioContext();
  if (ctx && ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }
}

function scheduleSound(ctx: AudioContext, kind: 'cover' | 'page'): void {
  const now = ctx.currentTime;
  const duration = kind === 'cover' ? 0.58 : 0.34;
  const sampleCount = Math.floor(ctx.sampleRate * duration);

  // Layer 1: Crisp parchment-slide swoosh (filtered noise with natural velocity curve)
  const swooshBuffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const swooshData = swooshBuffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < sampleCount; i++) {
    const t = i / sampleCount;
    const white = Math.random() * 2 - 1;
    // Slight pinking without muting high crispness of paper fibers
    last = last * 0.55 + white * 0.45;
    // Fast-rise, natural mid-arc, gentle settle envelope
    const attack = Math.min(1, t / 0.14);
    const decay = Math.pow(1 - t, kind === 'cover' ? 0.85 : 1.15);
    const rustle = 0.85 + 0.15 * Math.sin(t * Math.PI * (kind === 'cover' ? 7 : 5));
    swooshData[i] = last * attack * decay * rustle;
  }

  const swooshSrc = ctx.createBufferSource();
  swooshSrc.buffer = swooshBuffer;

  const swooshFilter = ctx.createBiquadFilter();
  swooshFilter.type = 'bandpass';
  swooshFilter.frequency.setValueAtTime(kind === 'cover' ? 1100 : 2100, now);
  swooshFilter.frequency.exponentialRampToValueAtTime(
    kind === 'cover' ? 520 : 920,
    now + duration
  );
  swooshFilter.Q.value = 0.72;

  const highShelf = ctx.createBiquadFilter();
  highShelf.type = 'highshelf';
  highShelf.frequency.value = 2600;
  highShelf.gain.value = kind === 'cover' ? 2 : 5;

  const swooshGain = ctx.createGain();
  swooshGain.gain.setValueAtTime(0.001, now);
  swooshGain.gain.linearRampToValueAtTime(kind === 'cover' ? 0.55 : 0.46, now + 0.045);
  swooshGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  swooshSrc.connect(swooshFilter);
  swooshFilter.connect(highShelf);
  highShelf.connect(swooshGain);
  swooshGain.connect(ctx.destination);
  swooshSrc.start(now);

  // Layer 2: Soft tactile paper-settle pat when the page lands
  const patStart = now + duration * 0.62;
  const patDuration = kind === 'cover' ? 0.14 : 0.09;
  const patSamples = Math.floor(ctx.sampleRate * patDuration);
  const patBuffer = ctx.createBuffer(1, patSamples, ctx.sampleRate);
  const patData = patBuffer.getChannelData(0);
  for (let i = 0; i < patSamples; i++) {
    const t = i / patSamples;
    patData[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * (1 - t);
  }

  const patSrc = ctx.createBufferSource();
  patSrc.buffer = patBuffer;

  const patFilter = ctx.createBiquadFilter();
  patFilter.type = 'lowpass';
  patFilter.frequency.value = kind === 'cover' ? 320 : 480;

  const patGain = ctx.createGain();
  patGain.gain.setValueAtTime(kind === 'cover' ? 0.36 : 0.22, patStart);
  patGain.gain.exponentialRampToValueAtTime(0.001, patStart + patDuration);

  patSrc.connect(patFilter);
  patFilter.connect(patGain);
  patGain.connect(ctx.destination);
  patSrc.start(patStart);
}

export function playPageTurnSound(kind: 'cover' | 'page' = 'page'): void {
  const ctx = ensureAudioContext();
  if (!ctx) return;

  try {
    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          if (ctx.state === 'running') {
            scheduleSound(ctx, kind);
          }
        })
        .catch(() => {});
      return;
    }
    scheduleSound(ctx, kind);
  } catch {
    // Never interrupt user navigation if audio playback fails.
  }
}
