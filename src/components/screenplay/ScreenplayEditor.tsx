import { useEffect, useLayoutEffect, useMemo, useRef, type KeyboardEvent } from 'react';
import {
  SCREENPLAY_ELEMENT_MAP,
  createBlockId,
  extractCharacterNames,
  getNextElementOnEnter,
  getNextElementOnTab,
  type ScreenplayBlock,
  type ScreenplayElementType,
} from '../../types/screenplay';

interface ScreenplayEditorProps {
  blocks: ScreenplayBlock[];
  activeBlockId: string | null;
  focusRequest: { blockId: string; caret: 'start' | 'end'; nonce: number } | null;
  onActiveBlockChange: (blockId: string) => void;
  onChangeBlocks: (nextBlocks: ScreenplayBlock[]) => void;
  onRequestFocus: (blockId: string, caret?: 'start' | 'end') => void;
}

export function ScreenplayEditor({
  blocks,
  activeBlockId,
  focusRequest,
  onActiveBlockChange,
  onChangeBlocks,
  onRequestFocus,
}: ScreenplayEditorProps) {
  const inputRefs = useRef<Map<string, HTMLTextAreaElement>>(new Map());

  const knownCharacters = useMemo(() => extractCharacterNames(blocks), [blocks]);

  // Compute scene numbers for scene_heading blocks
  const sceneNumberByBlockId = useMemo(() => {
    const map = new Map<string, number>();
    let count = 0;
    for (const block of blocks) {
      if (block.type === 'scene_heading') {
        count += 1;
        map.set(block.id, count);
      }
    }
    return map;
  }, [blocks]);

  // Auto-size all textareas to fit their content cleanly
  useLayoutEffect(() => {
    for (const el of inputRefs.current.values()) {
      el.style.height = 'auto';
      el.style.height = `${Math.max(el.scrollHeight, 26)}px`;
    }
  }, [blocks]);

  // Focus & position caret when requested (after Enter, Backspace, or Scene click)
  useEffect(() => {
    if (!focusRequest) return;
    const el = inputRefs.current.get(focusRequest.blockId);
    if (!el) return;
    el.focus();
    const pos = focusRequest.caret === 'start' ? 0 : el.value.length;
    el.setSelectionRange(pos, pos);
    el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [focusRequest]);

  const updateBlockText = (index: number, nextText: string) => {
    const block = blocks[index];
    const meta = SCREENPLAY_ELEMENT_MAP[block.type];
    const formatted = meta.uppercase ? nextText.toUpperCase() : nextText;
    const next = blocks.map((b, i) => (i === index ? { ...b, text: formatted } : b));
    onChangeBlocks(next);
  };

  const updateBlockType = (index: number, nextType: ScreenplayElementType) => {
    const block = blocks[index];
    const meta = SCREENPLAY_ELEMENT_MAP[nextType];
    const formatted = meta.uppercase ? block.text.toUpperCase() : block.text;
    const next = blocks.map((b, i) =>
      i === index ? { ...b, type: nextType, text: formatted } : b
    );
    onChangeBlocks(next);
  };

  const getCharacterSuggestions = (block: ScreenplayBlock): string[] => {
    if (block.type !== 'character' || block.id !== activeBlockId) return [];
    const current = block.text.trim().toUpperCase();
    return knownCharacters
      .filter((name) => name !== current && (!current || name.includes(current)))
      .slice(0, 6);
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>,
    block: ScreenplayBlock,
    index: number
  ) => {
    const target = event.currentTarget;

    // Direct shortcuts: Ctrl+1 .. Ctrl+7 to switch element type
    if ((event.ctrlKey || event.metaKey) && !event.altKey) {
      const shortcutMap: Record<string, ScreenplayElementType> = {
        '1': 'scene_heading',
        '2': 'action',
        '3': 'character',
        '4': 'parenthetical',
        '5': 'dialogue',
        '6': 'transition',
        '7': 'shot',
      };
      const matched = shortcutMap[event.key];
      if (matched) {
        event.preventDefault();
        updateBlockType(index, matched);
        return;
      }
    }

    // Tab: Accept top character suggestion if available, otherwise cycle element type
    if (event.key === 'Tab') {
      event.preventDefault();
      const suggestions = getCharacterSuggestions(block);
      if (!event.shiftKey && suggestions.length > 0 && block.text.trim().length > 0) {
        updateBlockText(index, suggestions[0]);
        return;
      }
      const nextType = getNextElementOnTab(block.type, event.shiftKey);
      updateBlockType(index, nextType);
      return;
    }

    // Enter (without Shift): Insert next automatic screenplay element
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      const caretPos = target.selectionStart ?? block.text.length;
      const before = block.text.slice(0, caretPos);
      const after = block.text.slice(caretPos);

      const nextType = getNextElementOnEnter(block.type);
      const nextMeta = SCREENPLAY_ELEMENT_MAP[nextType];
      const newBlock: ScreenplayBlock = {
        id: createBlockId(),
        type: nextType,
        text: nextMeta.uppercase ? after.toUpperCase() : after,
      };

      const nextBlocks = [...blocks];
      nextBlocks[index] = { ...block, text: before };
      nextBlocks.splice(index + 1, 0, newBlock);

      onChangeBlocks(nextBlocks);
      onActiveBlockChange(newBlock.id);
      onRequestFocus(newBlock.id, 'start');
      return;
    }

    // Backspace on empty block -> remove block and focus previous
    if (event.key === 'Backspace' && block.text.length === 0 && blocks.length > 1 && index > 0) {
      event.preventDefault();
      const prevBlock = blocks[index - 1];
      const nextBlocks = blocks.filter((_, i) => i !== index);
      onChangeBlocks(nextBlocks);
      onActiveBlockChange(prevBlock.id);
      onRequestFocus(prevBlock.id, 'end');
      return;
    }

    // ArrowUp at start -> focus previous block
    if (event.key === 'ArrowUp' && target.selectionStart === 0 && index > 0) {
      event.preventDefault();
      const prevBlock = blocks[index - 1];
      onActiveBlockChange(prevBlock.id);
      onRequestFocus(prevBlock.id, 'end');
      return;
    }

    // ArrowDown at end -> focus next block
    if (
      event.key === 'ArrowDown' &&
      target.selectionEnd === block.text.length &&
      index < blocks.length - 1
    ) {
      event.preventDefault();
      const nextBlock = blocks[index + 1];
      onActiveBlockChange(nextBlock.id);
      onRequestFocus(nextBlock.id, 'start');
    }
  };

  return (
    <div className="sp-page" role="region" aria-label="Structured screenplay editor">
      {blocks.map((block, index) => {
        const meta = SCREENPLAY_ELEMENT_MAP[block.type];
        const isActive = block.id === activeBlockId;
        const sceneNum = sceneNumberByBlockId.get(block.id);
        const suggestions = getCharacterSuggestions(block);

        return (
          <div
            key={block.id}
            data-block-id={block.id}
            className={`sp-block sp-block--${block.type} ${isActive ? 'sp-block--active' : ''}`}
          >
            {sceneNum !== undefined && (
              <span className="sp-scene-number" aria-label={`Scene ${sceneNum}`}>
                {sceneNum}
              </span>
            )}

            <div className="sp-block__field">
              <textarea
                ref={(el) => {
                  if (el) inputRefs.current.set(block.id, el);
                  else inputRefs.current.delete(block.id);
                }}
                rows={1}
                className="sp-block__input"
                value={block.text}
                placeholder={isActive || blocks.length <= 2 ? meta.placeholder : ''}
                aria-label={`${meta.label} element ${index + 1}`}
                onFocus={() => onActiveBlockChange(block.id)}
                onChange={(e) => updateBlockText(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, block, index)}
              />

              {suggestions.length > 0 && (
                <div
                  className="sp-suggestions"
                  role="listbox"
                  aria-label="Previously used character suggestions"
                >
                  <span className="sp-suggestions__label">Characters:</span>
                  {suggestions.map((name) => (
                    <button
                      key={name}
                      type="button"
                      role="option"
                      aria-selected={false}
                      className="sp-suggestion-chip"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        updateBlockText(index, name);
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
