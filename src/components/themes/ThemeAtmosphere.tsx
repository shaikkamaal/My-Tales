import type { StoryThemeId } from '../../config/themes';
import {
  ClassicFountainPenSvg,
  ClassicOpenBookSvg,
  DarkFantasyDragonSvg,
  DarkFantasyMoonRuneSvg,
  LoveButterflySvg,
  LoveFloralBranchSvg,
  MedievalCastleSvg,
  MedievalCornerSvg,
  MedievalCrestSvg,
  VintageCameraSvg,
  VintageFilmReelSvg,
} from './ThemeWatermarks';
import './ThemeAtmosphere.css';

export type AtmosphereSurface = 'workspace' | 'paper' | 'preview';

interface ThemeAtmosphereProps {
  themeId: StoryThemeId;
  surface: AtmosphereSurface;
  disabled?: boolean;
}

/**
 * Reusable, pointer-events-none decorative watermark & border ornament layer.
 * Gives every My Tales theme its own unmistakable visual world without ever
 * interfering with text readability, cursor placement, or editor interactions.
 */
export function ThemeAtmosphere({ themeId, surface, disabled = false }: ThemeAtmosphereProps) {
  if (disabled || themeId === 'dark-cinematic') return null;

  return (
    <div
      className={`theme-atmo theme-atmo--${themeId} theme-atmo--${surface}`}
      aria-hidden="true"
    >
      {themeId === 'medieval-chronicles' && (
        <>
          <MedievalCornerSvg className="atmo-corner atmo-corner--tl" />
          <MedievalCornerSvg className="atmo-corner atmo-corner--tr" />
          <MedievalCornerSvg className="atmo-corner atmo-corner--bl" />
          <MedievalCornerSvg className="atmo-corner atmo-corner--br" />
          <MedievalCrestSvg className="atmo-mark atmo-mark--tr" />
          <MedievalCastleSvg className="atmo-mark atmo-mark--br-wide" />
        </>
      )}

      {themeId === 'love-memories' && (
        <>
          <LoveFloralBranchSvg className="atmo-mark atmo-mark--bl-floral" />
          <LoveFloralBranchSvg className="atmo-mark atmo-mark--tr-floral" />
          <LoveButterflySvg className="atmo-mark atmo-mark--tl-butterfly" />
          <LoveButterflySvg className="atmo-mark atmo-mark--br-butterfly" />
        </>
      )}

      {themeId === 'dark-fantasy' && (
        <>
          <MedievalCornerSvg className="atmo-corner atmo-corner--tl" />
          <MedievalCornerSvg className="atmo-corner atmo-corner--tr" />
          <DarkFantasyMoonRuneSvg className="atmo-mark atmo-mark--tr" />
          <DarkFantasyDragonSvg className="atmo-mark atmo-mark--br-wide" />
        </>
      )}

      {themeId === 'vintage-cinema' && (
        <>
          <span className="atmo-filmstrip atmo-filmstrip--left" />
          <span className="atmo-filmstrip atmo-filmstrip--right" />
          <VintageFilmReelSvg className="atmo-mark atmo-mark--tr" />
          <VintageCameraSvg className="atmo-mark atmo-mark--br-wide" />
        </>
      )}

      {themeId === 'classic-writer' && (
        <>
          <ClassicFountainPenSvg className="atmo-mark atmo-mark--tr" />
          <ClassicOpenBookSvg className="atmo-mark atmo-mark--br-wide" />
        </>
      )}
    </div>
  );
}
