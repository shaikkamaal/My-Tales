/**
 * Reliable, 100% offline HTML5 Audio player for Bioscope Edition book-opening
 * and page-turning sound effects using pre-baked studio PCM WAV assets in
 * `public/bioscope/` (`book-open.wav` and `page-turn.wav`).
 */

type SoundKind = 'cover' | 'page';

const preloaded: Partial<Record<SoundKind, HTMLAudioElement>> = {};

function getSoundUrl(kind: SoundKind): string {
  const base = import.meta.env.BASE_URL || '/';
  const filename = kind === 'cover' ? 'book-open.wav' : 'page-turn.wav';
  return `${base}bioscope/${filename}`;
}

function getBaseAudio(kind: SoundKind): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!preloaded[kind]) {
    const el = new Audio(getSoundUrl(kind));
    el.preload = 'auto';
    el.volume = kind === 'cover' ? 0.95 : 0.9;
    preloaded[kind] = el;
  }
  return preloaded[kind] ?? null;
}

/**
 * Call inside any click/tap handler to preload HTML5 audio immediately.
 */
export function unlockPageTurnAudio(): void {
  if (typeof window === 'undefined') return;
  getBaseAudio('page');
  getBaseAudio('cover');
}

/**
 * Plays a crisp, audible paper-turn or book-cover opening sound directly
 * from the preloaded HTMLAudioElement (100% offline, instant on click).
 */
export function playPageTurnSound(kind: SoundKind = 'page'): void {
  if (typeof window === 'undefined') return;

  try {
    const el = getBaseAudio(kind);
    if (!el) return;
    el.pause();
    el.currentTime = 0;
    el.volume = kind === 'cover' ? 0.95 : 0.9;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      void playPromise.catch(() => {
        // Fallback: try a fresh Audio element once if the shared element was blocked
        try {
          const fresh = new Audio(getSoundUrl(kind));
          fresh.volume = kind === 'cover' ? 0.95 : 0.9;
          void fresh.play().catch(() => {});
        } catch {
          // Ignore browser autoplay blocks prior to first user click.
        }
      });
    }
  } catch {
    // Never interrupt navigation if audio playback is restricted by the browser.
  }
}
