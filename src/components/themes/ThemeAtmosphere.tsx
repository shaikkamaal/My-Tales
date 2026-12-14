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
 * - Adapts automatically to the active theme so background illustrations shift
 *   with every theme and softly glow through frosted glass cards.
 * - Always pointer-events: none so writing, selection, and navigation are never obstructed.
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
          {isWorkspace && (
            <>
              <DarkCinematicQuillFlameSvg className="atmo-mark atmo-mark--tl-soft" />
              <ClassicOpenBookSvg className="atmo-mark atmo-mark--bl-wide" />
              <DarkCinematicDragonSvg className="atmo-mark atmo-mark--mid-left" />
            </>
          )}
        </>
      )}

      {themeId === 'medieval-chronicles' && (
        <>
          <MedievalCornerSvg className="atmo-corner atmo-corner--tl" />
          <MedievalCornerSvg className="atmo-corner atmo-corner--tr" />
          <MedievalCornerSvg className="atmo-corner atmo-corner--bl" />
          <MedievalCornerSvg className="atmo-corner atmo-corner--br" />
          <MedievalCrestSvg className="atmo-mark atmo-mark--tr" />
          <MedievalCastleSvg className="atmo-mark atmo-mark--br-wide" />
          {isWorkspace && (
            <>
              <MedievalCrestSvg className="atmo-mark atmo-mark--tl-soft" />
              <MedievalCastleSvg className="atmo-mark atmo-mark--bl-wide" />
            </>
          )}
        </>
      )}

      {themeId === 'love-memories' && (
        <>
          <LoveFloralBranchSvg className="atmo-mark atmo-mark--bl-floral" />
          <LoveFloralBranchSvg className="atmo-mark atmo-mark--tr-floral" />
          <LoveButterflySvg className="atmo-mark atmo-mark--tl-butterfly" />
          <LoveButterflySvg className="atmo-mark atmo-mark--br-butterfly" />
          {isWorkspace && <LoveButterflySvg className="atmo-mark atmo-mark--mid-right" />}
        </>
      )}

      {themeId === 'dark-fantasy' && (
        <>
          <MedievalCornerSvg className="atmo-corner atmo-corner--tl" />
          <MedievalCornerSvg className="atmo-corner atmo-corner--tr" />
          <DarkFantasyMoonRuneSvg className="atmo-mark atmo-mark--tr" />
          <DarkFantasyDragonSvg className="atmo-mark atmo-mark--br-wide" />
          {isWorkspace && (
            <>
              <DarkFantasyMoonRuneSvg className="atmo-mark atmo-mark--tl-soft" />
              <DarkFantasyDragonSvg className="atmo-mark atmo-mark--bl-wide" />
            </>
          )}
        </>
      )}

      {themeId === 'vintage-cinema' && (
        <>
          <span className="atmo-filmstrip atmo-filmstrip--left" />
          <span className="atmo-filmstrip atmo-filmstrip--right" />
          <VintageFilmReelSvg className="atmo-mark atmo-mark--tr" />
          <VintageCameraSvg className="atmo-mark atmo-mark--br-wide" />
          {isWorkspace && (
            <>
              <VintageFilmReelSvg className="atmo-mark atmo-mark--tl-soft" />
              <VintageCameraSvg className="atmo-mark atmo-mark--bl-wide" />
            </>
          )}
        </>
      )}

      {themeId === 'classic-writer' && (
        <>
          <ClassicFountainPenSvg className="atmo-mark atmo-mark--tr" />
          <ClassicOpenBookSvg className="atmo-mark atmo-mark--br-wide" />
          {isWorkspace && (
            <>
              <ClassicFountainPenSvg className="atmo-mark atmo-mark--tl-soft" />
              <ClassicOpenBookSvg className="atmo-mark atmo-mark--bl-wide" />
            </>
          )}
        </>
      )}
    </div>
  );
}
