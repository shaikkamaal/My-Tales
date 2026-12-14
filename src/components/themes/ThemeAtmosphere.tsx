import type { StoryThemeId } from '../../config/themes';
import {
  ClassicFountainPenSvg,
  ClassicInkwellSvg,
  ClassicOpenBookSvg,
  ClassicTypewriterSvg,
  DarkCinematicDragonSvg,
  DarkCinematicLanternSvg,
  DarkCinematicQuillFlameSvg,
  DarkCinematicScrollSvg,
  DarkFantasyCrystalTowerSvg,
  DarkFantasyDragonSvg,
  DarkFantasyMoonRuneSvg,
  DarkFantasyRavenSvg,
  LoveBlossomWreathSvg,
  LoveButterflySvg,
  LoveFloralBranchSvg,
  LoveSealedLetterSvg,
  MedievalCastleSvg,
  MedievalCornerSvg,
  MedievalCrestSvg,
  MedievalSwordBannerSvg,
  MedievalWaxScrollSvg,
  VintageCameraSvg,
  VintageCinemaTicketSvg,
  VintageClapperboardSvg,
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
 * - Every corner displays its own unique custom SVG illustration (zero mirrored repeats).
 * - Automatically changes artwork whenever the writer switches themes.
 */
export function ThemeAtmosphere({ themeId, surface, disabled = false }: ThemeAtmosphereProps) {
  if (disabled) return null;

  const showFullQuad = surface !== 'preview';

  return (
    <div
      className={`theme-atmo theme-atmo--${themeId} theme-atmo--${surface}`}
      aria-hidden="true"
    >
      {themeId === 'dark-cinematic' && (
        <>
          <DarkCinematicQuillFlameSvg className="atmo-mark atmo-mark--tr" />
          <DarkCinematicDragonSvg className="atmo-mark atmo-mark--br-wide" />
          {showFullQuad && (
            <>
              <DarkCinematicLanternSvg className="atmo-mark atmo-mark--tl-soft" />
              <DarkCinematicScrollSvg className="atmo-mark atmo-mark--bl-wide" />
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
          {showFullQuad && (
            <>
              <MedievalSwordBannerSvg className="atmo-mark atmo-mark--tl-soft" />
              <MedievalWaxScrollSvg className="atmo-mark atmo-mark--bl-wide" />
            </>
          )}
        </>
      )}

      {themeId === 'love-memories' && (
        <>
          <LoveFloralBranchSvg className="atmo-mark atmo-mark--bl-floral" />
          <LoveBlossomWreathSvg className="atmo-mark atmo-mark--tr-floral" />
          <LoveSealedLetterSvg className="atmo-mark atmo-mark--tl-butterfly" />
          <LoveButterflySvg className="atmo-mark atmo-mark--br-butterfly" />
        </>
      )}

      {themeId === 'dark-fantasy' && (
        <>
          <MedievalCornerSvg className="atmo-corner atmo-corner--tl" />
          <MedievalCornerSvg className="atmo-corner atmo-corner--tr" />
          <DarkFantasyMoonRuneSvg className="atmo-mark atmo-mark--tr" />
          <DarkFantasyDragonSvg className="atmo-mark atmo-mark--br-wide" />
          {showFullQuad && (
            <>
              <DarkFantasyRavenSvg className="atmo-mark atmo-mark--tl-soft" />
              <DarkFantasyCrystalTowerSvg className="atmo-mark atmo-mark--bl-wide" />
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
          {showFullQuad && (
            <>
              <VintageClapperboardSvg className="atmo-mark atmo-mark--tl-soft" />
              <VintageCinemaTicketSvg className="atmo-mark atmo-mark--bl-wide" />
            </>
          )}
        </>
      )}

      {themeId === 'classic-writer' && (
        <>
          <ClassicFountainPenSvg className="atmo-mark atmo-mark--tr" />
          <ClassicOpenBookSvg className="atmo-mark atmo-mark--br-wide" />
          {showFullQuad && (
            <>
              <ClassicInkwellSvg className="atmo-mark atmo-mark--tl-soft" />
              <ClassicTypewriterSvg className="atmo-mark atmo-mark--bl-wide" />
            </>
          )}
        </>
      )}
    </div>
  );
}
