import { useState } from 'react';
import { ArrowDown, ArrowUp, Clapperboard, Film, Plus, Trash2 } from 'lucide-react';
import type { ScreenplayDocument, ScreenplaySceneSummary } from '../../types/screenplay';

interface SceneNavigatorProps {
  screenplays: ScreenplayDocument[];
  activeScriptId: string | null;
  scenes: ScreenplaySceneSummary[];
  activeBlockId: string | null;
  onSelectScript: (id: string) => void;
  onCreateScript: () => void;
  onDeleteScript: (id: string) => Promise<void>;
  onJumpToScene: (blockId: string) => void;
  onAddScene: () => void;
  onMoveScene: (sceneIndex: number, direction: -1 | 1) => void;
}

export function SceneNavigator({
  screenplays,
  activeScriptId,
  scenes,
  activeBlockId,
  onSelectScript,
  onCreateScript,
  onDeleteScript,
  onJumpToScene,
  onAddScene,
  onMoveScene,
}: SceneNavigatorProps) {
  const [tab, setTab] = useState<'scenes' | 'scripts'>('scenes');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <aside className="sp-sidebar" aria-label="Screenplay and scene navigator">
      <div className="sp-sidebar__tabs" role="tablist" aria-label="Navigator mode">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'scenes'}
          className={`sp-sidebar__tab ${tab === 'scenes' ? 'sp-sidebar__tab--active' : ''}`}
          onClick={() => setTab('scenes')}
        >
          <Film size={14} aria-hidden="true" />
          <span>Scenes ({scenes.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'scripts'}
          className={`sp-sidebar__tab ${tab === 'scripts' ? 'sp-sidebar__tab--active' : ''}`}
          onClick={() => setTab('scripts')}
        >
          <Clapperboard size={14} aria-hidden="true" />
          <span>Scripts ({screenplays.length})</span>
        </button>
      </div>

      {tab === 'scenes' ? (
        <div className="sp-sidebar__body">
          <button type="button" className="sp-sidebar__primary-btn" onClick={onAddScene}>
            <Plus size={14} aria-hidden="true" />
            <span>Add Scene</span>
          </button>

          {scenes.length === 0 ? (
            <p className="sp-sidebar__empty">
              No scene headings yet. Add a scene or switch any line to Scene Heading (Ctrl+1).
            </p>
          ) : (
            <ol className="sp-scene-list">
              {scenes.map((scene, idx) => (
                <li
                  key={scene.blockId}
                  className={`sp-scene-item ${
                    scene.blockId === activeBlockId ? 'sp-scene-item--active' : ''
                  }`}
                >
                  <button
                    type="button"
                    className="sp-scene-item__jump"
                    onClick={() => onJumpToScene(scene.blockId)}
                  >
                    <span className="sp-scene-item__num">{scene.sceneNumber}</span>
                    <span className="sp-scene-item__heading">{scene.heading}</span>
                  </button>

                  <div className="sp-scene-item__reorder">
                    <button
                      type="button"
                      className="sp-icon-mini"
                      disabled={idx === 0}
                      onClick={() => onMoveScene(idx, -1)}
                      aria-label={`Move scene ${scene.sceneNumber} up`}
                      title="Move scene up"
                    >
                      <ArrowUp size={12} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="sp-icon-mini"
                      disabled={idx === scenes.length - 1}
                      onClick={() => onMoveScene(idx, 1)}
                      aria-label={`Move scene ${scene.sceneNumber} down`}
                      title="Move scene down"
                    >
                      <ArrowDown size={12} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      ) : (
        <div className="sp-sidebar__body">
          <button type="button" className="sp-sidebar__primary-btn" onClick={onCreateScript}>
            <Plus size={14} aria-hidden="true" />
            <span>New Screenplay</span>
          </button>

          <ul className="sp-script-list">
            {screenplays.map((script) => {
              const isActive = script.id === activeScriptId;
              const isConfirming = confirmDeleteId === script.id;
              return (
                <li key={script.id} className="sp-script-row">
                  <button
                    type="button"
                    className={`sp-script-item ${isActive ? 'sp-script-item--active' : ''}`}
                    onClick={() => onSelectScript(script.id)}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    <span className="sp-script-item__title">{script.title}</span>
                    <span className="sp-script-item__meta">
                      {script.blocks.filter((b) => b.type === 'scene_heading').length} scenes
                    </span>
                  </button>

                  {!isConfirming ? (
                    <button
                      type="button"
                      className="sp-script-del"
                      onClick={() => setConfirmDeleteId(script.id)}
                      aria-label={`Delete ${script.title}`}
                      title="Delete screenplay"
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  ) : (
                    <div className="sp-script-confirm">
                      <button
                        type="button"
                        className="sp-confirm-yes"
                        onClick={async () => {
                          setConfirmDeleteId(null);
                          await onDeleteScript(script.id);
                        }}
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        className="sp-confirm-no"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Keep
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </aside>
  );
}
