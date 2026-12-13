import { Maximize2, Minimize2, Plus } from 'lucide-react';
import {
  SCREENPLAY_ELEMENTS,
  type ScreenplayElementType,
} from '../../types/screenplay';

interface ScreenplayToolbarProps {
  activeType: ScreenplayElementType;
  focusMode: boolean;
  onSelectType: (type: ScreenplayElementType) => void;
  onInsertSnippet: (text: string) => void;
  onAddScene: () => void;
  onToggleFocusMode: () => void;
}

const SLUGLINE_PREFIXES = ['INT. ', 'EXT. ', 'INT./EXT. '];
const TRANSITION_PRESETS = ['CUT TO:', 'SMASH CUT TO:', 'DISSOLVE TO:', 'FADE OUT.'];

export function ScreenplayToolbar({
  activeType,
  focusMode,
  onSelectType,
  onInsertSnippet,
  onAddScene,
  onToggleFocusMode,
}: ScreenplayToolbarProps) {
  return (
    <div className="sp-toolbar-wrap">
      <div className="sp-toolbar" role="toolbar" aria-label="Screenplay element selector">
        <div className="sp-toolbar__elements">
          {SCREENPLAY_ELEMENTS.map((el) => (
            <button
              key={el.type}
              type="button"
              className={`sp-el-btn ${activeType === el.type ? 'sp-el-btn--active' : ''}`}
              onClick={() => onSelectType(el.type)}
              aria-pressed={activeType === el.type}
              title={`${el.label} (Ctrl+${el.shortcut})`}
            >
              <span>{el.shortLabel}</span>
              <kbd className="sp-el-btn__kbd">{el.shortcut}</kbd>
            </button>
          ))}
        </div>

        <div className="sp-toolbar__actions">
          <button
            type="button"
            className="sp-action-btn"
            onClick={onAddScene}
            title="Append a new scene heading"
          >
            <Plus size={14} aria-hidden="true" />
            <span>Scene</span>
          </button>

          <button
            type="button"
            className={`sp-action-btn ${focusMode ? 'sp-action-btn--active' : ''}`}
            onClick={onToggleFocusMode}
            aria-pressed={focusMode}
            title={focusMode ? 'Show scene navigator' : 'Hide sidebar for Focus Mode'}
          >
            {focusMode ? (
              <Minimize2 size={14} aria-hidden="true" />
            ) : (
              <Maximize2 size={14} aria-hidden="true" />
            )}
            <span>{focusMode ? 'Exit Focus' : 'Focus'}</span>
          </button>
        </div>
      </div>

      {/* Contextual quick helpers for Sluglines & Transitions */}
      {activeType === 'scene_heading' && (
        <div className="sp-helper-bar" aria-label="Slugline quick prefixes">
          <span className="sp-helper-bar__label">Slugline prefix:</span>
          {SLUGLINE_PREFIXES.map((prefix) => (
            <button
              key={prefix}
              type="button"
              className="sp-helper-chip"
              onMouseDown={(e) => {
                e.preventDefault();
                onInsertSnippet(prefix);
              }}
            >
              {prefix.trim()}
            </button>
          ))}
          <span className="sp-helper-bar__hint">Press Enter for Action · Tab to switch type</span>
        </div>
      )}

      {activeType === 'transition' && (
        <div className="sp-helper-bar" aria-label="Common transitions">
          <span className="sp-helper-bar__label">Presets:</span>
          {TRANSITION_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              className="sp-helper-chip"
              onMouseDown={(e) => {
                e.preventDefault();
                onInsertSnippet(preset);
              }}
            >
              {preset}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
