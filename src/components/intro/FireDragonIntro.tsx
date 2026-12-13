import { useCallback, useEffect, useRef, useState } from 'react';
import { Flame, X } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import './FireDragonIntro.css';

const SESSION_SEEN_KEY = 'my-tales:intro-seen';
const TITLE_LETTERS = ['M', 'Y', ' ', 'T', 'A', 'L', 'E', 'S'];
const INTRO_DURATION_MS = 3200;
const FADEOUT_MS = 520;

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  hue: number;
}

/**
 * Lightweight, cinematic Fire-Dragon "MY TALES" brand reveal.
 * - Plays once per browser session when enabled in Settings.
 * - Never interrupts route navigation.
 * - Immediately skippable via button or Escape key.
 * - Respects prefers-reduced-motion.
 */
export function FireDragonIntro() {
  const { preferences, prefersReducedMotion, replayIntroNonce } = useSettings();
  const [visible, setVisible] = useState<boolean>(() => {
    if (!preferences.showOpeningReveal || prefersReducedMotion) return false;
    try {
      return window.sessionStorage.getItem(SESSION_SEEN_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [exiting, setExiting] = useState(false);
  const [revealedCount, setRevealedCount] = useState(0);
  const [showTagline, setShowTagline] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastReplayRef = useRef(replayIntroNonce);

  const dismiss = useCallback(() => {
    setExiting(true);
    try {
      window.sessionStorage.setItem(SESSION_SEEN_KEY, '1');
    } catch {
      // Ignore sessionStorage restrictions.
    }
    window.setTimeout(() => {
      setVisible(false);
      setExiting(false);
    }, prefersReducedMotion ? 120 : FADEOUT_MS);
  }, [prefersReducedMotion]);

  // Allow explicit replay from Settings
  useEffect(() => {
    if (replayIntroNonce !== lastReplayRef.current) {
      lastReplayRef.current = replayIntroNonce;
      setExiting(false);
      setRevealedCount(prefersReducedMotion ? TITLE_LETTERS.length : 0);
      setShowTagline(prefersReducedMotion);
      setVisible(true);
    }
  }, [replayIntroNonce, prefersReducedMotion]);

  // Keyboard skip handler (Escape)
  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, dismiss]);

  // Fire-dragon ribbon & ember canvas animation + staggered letter reveal
  useEffect(() => {
    if (!visible) return;

    try {
      window.sessionStorage.setItem(SESSION_SEEN_KEY, '1');
    } catch {
      // Ignore sessionStorage restrictions.
    }

    // Calm static brand card if explicitly replayed under reduced motion
    if (prefersReducedMotion) {
      setRevealedCount(TITLE_LETTERS.length);
      setShowTagline(true);
      const timer = window.setTimeout(dismiss, 1600);
      return () => window.clearTimeout(timer);
    }

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      setRevealedCount(TITLE_LETTERS.length);
      setShowTagline(true);
      const fallbackTimer = window.setTimeout(dismiss, 1800);
      return () => window.clearTimeout(fallbackTimer);
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: EmberParticle[] = [];
    const trail: Array<{ x: number; y: number; r: number }> = [];
    const startTime = performance.now();
    let rafId = 0;
    let dismissed = false;

    const spawnEmbers = (x: number, y: number, count: number) => {
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.35 + Math.random() * 1.9;
        particles.push({
          x: x + (Math.random() - 0.5) * 16,
          y: y + (Math.random() - 0.5) * 16,
          vx: Math.cos(angle) * speed - 0.4,
          vy: Math.sin(angle) * speed - (0.6 + Math.random() * 1.1),
          size: 1.2 + Math.random() * 2.8,
          alpha: 0.75 + Math.random() * 0.25,
          decay: 0.012 + Math.random() * 0.016,
          hue: 20 + Math.random() * 28,
        });
      }
    };

    const render = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / INTRO_DURATION_MS, 1);

      // Clear with deep obsidian veil
      ctx.clearRect(0, 0, width, height);

      // Dragon flight curve: graceful S-arc sweeping through the title band and rising into a crest
      const flightT = Math.min(elapsed / 2150, 1);
      const eased = 1 - Math.pow(1 - flightT, 2.2);

      if (flightT < 1) {
        const startX = -width * 0.08;
        const endX = width * 1.06;
        const headX = startX + (endX - startX) * eased;
        const centerY = height * 0.48;
        const waveAmplitude = Math.min(height * 0.13, 96);
        const headY =
          centerY -
          Math.sin(eased * Math.PI * 1.85) * waveAmplitude -
          Math.pow(eased, 3) * (height * 0.09);

        trail.push({ x: headX, y: headY, r: 22 * (1 - eased * 0.35) });
        if (trail.length > 34) trail.shift();

        spawnEmbers(headX, headY, 3);

        // Draw luminous sinuous dragon body + fiery wing wisps
        for (let i = 1; i < trail.length; i += 1) {
          const prev = trail[i - 1];
          const curr = trail[i];
          const ratio = i / trail.length;

          // Outer ember aura
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = `rgba(235, 108, 38, ${ratio * 0.36})`;
          ctx.lineWidth = curr.r * ratio * 1.65;
          ctx.lineCap = 'round';
          ctx.stroke();

          // Inner molten gold spine
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = `rgba(255, 214, 132, ${ratio * 0.72})`;
          ctx.lineWidth = Math.max(1.5, curr.r * ratio * 0.42);
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        // Stylized flame crest / dragon head glow
        const headGlow = ctx.createRadialGradient(headX, headY, 2, headX, headY, 44);
        headGlow.addColorStop(0, 'rgba(255, 244, 212, 0.95)');
        headGlow.addColorStop(0.32, 'rgba(255, 152, 62, 0.65)');
        headGlow.addColorStop(1, 'rgba(226, 109, 45, 0)');
        ctx.fillStyle = headGlow;
        ctx.beginPath();
        ctx.arc(headX, headY, 44, 0, Math.PI * 2);
        ctx.fill();

        // Swept flame-wing arcs near the dragon's shoulders
        const wingBeat = Math.sin(elapsed * 0.014) * 18;
        ctx.save();
        ctx.translate(headX - 18, headY);
        ctx.strokeStyle = 'rgba(255, 168, 76, 0.45)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-26, -34 + wingBeat, -56, -18 + wingBeat * 1.3);
        ctx.moveTo(0, 4);
        ctx.quadraticCurveTo(-22, 28 - wingBeat * 0.7, -48, 16 - wingBeat);
        ctx.stroke();
        ctx.restore();
      } else if (trail.length > 0) {
        trail.shift();
      }

      // Update & draw rising ember particles
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `hsla(${p.hue}, 96%, 64%, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Reveal letters sequentially as the fire-dragon crosses the center band
      const letterProgress = Math.max(0, Math.min(1, (elapsed - 320) / 1380));
      const nextCount = Math.floor(letterProgress * TITLE_LETTERS.length);
      setRevealedCount((prev) => (nextCount > prev ? nextCount : prev));

      if (elapsed > 1750) {
        setShowTagline(true);
      }

      if (progress < 1) {
        rafId = window.requestAnimationFrame(render);
      } else if (!dismissed) {
        dismissed = true;
        dismiss();
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [visible, prefersReducedMotion, dismiss]);

  if (!visible) return null;

  return (
    <div
      className={`fire-intro ${exiting ? 'fire-intro--exiting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="My Tales opening brand reveal"
    >
      <canvas ref={canvasRef} className="fire-intro__canvas" aria-hidden="true" />

      <div className="fire-intro__stage">
        <div className="fire-intro__emblem" aria-hidden="true">
          <Flame size={22} strokeWidth={1.6} />
        </div>

        <h1 className="fire-intro__title" aria-label="MY TALES">
          {TITLE_LETTERS.map((char, index) =>
            char === ' ' ? (
              <span key={`space-${index}`} className="fire-intro__space" aria-hidden="true" />
            ) : (
              <span
                key={`${char}-${index}`}
                className={`fire-intro__letter ${
                  index < revealedCount ? 'fire-intro__letter--visible' : ''
                }`}
              >
                {char}
              </span>
            )
          )}
        </h1>

        <p
          className={`fire-intro__tagline ${
            showTagline ? 'fire-intro__tagline--visible' : ''
          }`}
        >
          Every thought deserves a place.
        </p>
      </div>

      <button
        type="button"
        className="fire-intro__skip"
        onClick={dismiss}
        aria-label="Skip opening reveal"
      >
        <span>Skip Reveal</span>
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  );
}
