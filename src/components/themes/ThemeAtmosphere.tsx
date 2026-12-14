import type { StoryThemeId } from '../../config/themes';
import {
  ClassicFountainPenSvg,
  ClassicOpenBookSvg,
  DarkCinematicDragonSvg,
  DarkCinematicQuillFlameSvg,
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
 * - Adapts automatically to the active theme so background pictures shift as you switch themes.
 * - Keeps workspace backgrounds restrained (at most 2 quiet creative illustrations)
 *   so writing and navigation stay clean, calm, and unobstructed.
 */
export function ThemeAtmosphere({ themeId, surface, disabled = false }: ThemeAtmosphereProps) {
  if (disabled) return null;

  const isWorkspace = surface === 'workspace';

  return (
    <div
      className={`theme-atmo theme-atmo--${themeId} theme-atmo--${surface}`}
      aria-hidden="true"
    >
      {themeId === 'dark-cinematic' && (
        <>
          <DarkCinematicQuillFlameSvg className="atmo-mark atmo-mark--tr" />
          <DarkCinematicDragonSvg className="atmo-mark atmo-mark--br-wide" />
        </>
      )}

      {themeId === 'medieval-chronicles' && (
        <>
          {!isWorkspace && (
            <>
              <MedievalCornerSvg className="atmo-corner atmo-corner--tl" />
              <MedievalCornerSvg className="atmo-corner atmo-corner--tr" />
              <MedievalCornerSvg className="atmo-corner atmo-corner--bl" />
              <MedievalCornerSvg className="atmo-corner atmo-corner--br" />
            </>
          )}
          <MedievalCrestSvg className="atmo-mark atmo-mark--tr" />
          <MedievalCastleSvg className="atmo-mark atmo-mark--br-wide" />
        </>
      )}

      {themeId === 'love-memories' && (
        <>
          <LoveFloralBranchSvg className="atmo-mark atmo-mark--bl-floral" />
          {!isWorkspace && <LoveFloralBranchSvg className="atmo-mark atmo-mark--tr-floral" />}
          {!isWorkspace && <LoveButterflySvg className="atmo-mark atmo-mark--tl-butterfly" />}
          <LoveButterflySvg className="atmo-mark atmo-mark--br-butterfly" />
        </>
      )}

      {themeId === 'dark-fantasy' && (
        <>
          {!isWorkspace && (
            <>
              <MedievalCornerSvg className="atmo-corner atmo-corner--tl" />
              <MedievalCornerSvg className="atmo-corner atmo-corner--tr" />
            </>
          )}
          <DarkFantasyMoonRuneSvg className="atmo-mark atmo-mark--tr" />
          <DarkFantasyDragonSvg className="atmo-mark atmo-mark--br-wide" />
        </>
      )}

      {themeId === 'vintage-cinema' && (
        <>
          {!isWorkspace && (
            <>
              <span className="atmo-filmstrip atmo-filmstrip--left" />
              <span className="atmo-filmstrip atmo-filmstrip--right" />
            </>
          )}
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
