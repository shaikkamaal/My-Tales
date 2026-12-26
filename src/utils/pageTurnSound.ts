/**
 * Lightweight, 100% offline Web Audio synthesizer for subtle paper/page-turning sounds.
 * Uses short filtered noise bursts — zero external audio assets or network requests.
 */

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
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
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playPageTurnSound(kind: 'cover' | 'page' = 'page'): void {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') return;

  try {
    const duration = kind === 'cover' ? 0.36 : 0.21;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Soft smoothed noise envelope reminiscent of thick ivory book paper
    let prev = 0;
    for (let i = 0; i < sampleCount; i++) {
      const progress = i / sampleCount;
      const white = Math.random() * 2 - 1;
      prev = (prev + 0.08 * white) / 1.08;
      const envelope =
        Math.sin(progress * Math.PI) * Math.pow(1 - progress, kind === 'cover' ? 0.85 : 1.15);
      data[i] = prev * envelope * 2.2;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(kind === 'cover' ? 920 : 1480, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(
      kind === 'cover' ? 540 : 880,
      ctx.currentTime + duration
    );
    filter.Q.value = 1.1;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(kind === 'cover' ? 0.14 : 0.09, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  } catch {
    // Never interrupt navigation if audio playback is restricted.
  }
}
