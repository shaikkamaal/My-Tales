import type { Editor } from '@tiptap/react';
import {
  Bold,
  Heading1,
  Heading2,
  Heading3,
  Info,
  Italic,
  List,
  ListOrdered,
  Maximize2,
  Minimize2,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
} from 'lucide-react';

interface StudioToolbarProps {
  editor: Editor | null;
  focusMode: boolean;
  infoOpen: boolean;
  onToggleFocusMode: () => void;
  onToggleInfo: () => void;
}

export function StudioToolbar({
  editor,
  focusMode,
  infoOpen,
  onToggleFocusMode,
  onToggleInfo,
}: StudioToolbarProps) {
  if (!editor || editor.isDestroyed) return null;

  return (
    <div className="studio-toolbar" role="toolbar" aria-label="Text formatting controls">
      <div className="studio-toolbar__group">
        <button
          type="button"
          className={`toolbar-btn ${editor.isActive('paragraph') ? 'toolbar-btn--active' : ''}`}
          onClick={() => editor.chain().focus().setParagraph().run()}
          aria-pressed={editor.isActive('paragraph')}
          aria-label="Normal paragraph"
          title="Paragraph"
        >
          <Pilcrow size={15} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={`toolbar-btn ${
            editor.isActive('heading', { level: 1 }) ? 'toolbar-btn--active' : ''
          }`}
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          aria-pressed={editor.isActive('heading', { level: 1 })}
          aria-label="Heading 1"
          title="Chapter / Heading 1"
        >
          <Heading1 size={15} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={`toolbar-btn ${
            editor.isActive('heading', { level: 2 }) ? 'toolbar-btn--active' : ''
          }`}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          aria-pressed={editor.isActive('heading', { level: 2 })}
          aria-label="Heading 2"
          title="Section / Heading 2"
        >
          <Heading2 size={15} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={`toolbar-btn ${
            editor.isActive('heading', { level: 3 }) ? 'toolbar-btn--active' : ''
          }`}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          aria-pressed={editor.isActive('heading', { level: 3 })}
          aria-label="Heading 3"
          title="Subheading 3"
        >
          <Heading3 size={15} aria-hidden="true" />
        </button>
      </div>

      <span className="studio-toolbar__divider" aria-hidden="true" />

      <div className="studio-toolbar__group">
        <button
          type="button"
          className={`toolbar-btn ${editor.isActive('bold') ? 'toolbar-btn--active' : ''}`}
          onClick={() => editor.chain().focus().toggleBold().run()}
          aria-pressed={editor.isActive('bold')}
          aria-label="Bold"
          title="Bold (Ctrl+B)"
        >
          <Bold size={15} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={`toolbar-btn ${editor.isActive('italic') ? 'toolbar-btn--active' : ''}`}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          aria-pressed={editor.isActive('italic')}
          aria-label="Italic"
          title="Italic (Ctrl+I)"
        >
          <Italic size={15} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={`toolbar-btn ${editor.isActive('underline') ? 'toolbar-btn--active' : ''}`}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          aria-pressed={editor.isActive('underline')}
          aria-label="Underline"
          title="Underline (Ctrl+U)"
        >
          <Underline size={15} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={`toolbar-btn ${editor.isActive('strike') ? 'toolbar-btn--active' : ''}`}
          onClick={() => editor.chain().focus().toggleStrike().run()}
          aria-pressed={editor.isActive('strike')}
          aria-label="Strikethrough"
          title="Strikethrough"
        >
          <Strikethrough size={15} aria-hidden="true" />
        </button>
      </div>

      <span className="studio-toolbar__divider" aria-hidden="true" />

      <div className="studio-toolbar__group">
        <button
          type="button"
          className={`toolbar-btn ${editor.isActive('blockquote') ? 'toolbar-btn--active' : ''}`}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          aria-pressed={editor.isActive('blockquote')}
          aria-label="Blockquote"
          title="Literary Blockquote"
        >
          <Quote size={15} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={`toolbar-btn ${editor.isActive('bulletList') ? 'toolbar-btn--active' : ''}`}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          aria-pressed={editor.isActive('bulletList')}
          aria-label="Bullet list"
          title="Bullet List"
        >
          <List size={15} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={`toolbar-btn ${editor.isActive('orderedList') ? 'toolbar-btn--active' : ''}`}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          aria-pressed={editor.isActive('orderedList')}
          aria-label="Numbered list"
          title="Numbered List"
        >
          <ListOrdered size={15} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="toolbar-btn"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          aria-label="Insert scene divider"
          title="Scene Divider"
        >
          <Minus size={15} aria-hidden="true" />
        </button>
      </div>

      <span className="studio-toolbar__divider" aria-hidden="true" />

      <div className="studio-toolbar__group">
        <button
          type="button"
          className="toolbar-btn"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          aria-label="Undo"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 size={15} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="toolbar-btn"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          aria-label="Redo"
          title="Redo (Ctrl+Y)"
        >
          <Redo2 size={15} aria-hidden="true" />
        </button>
      </div>

      <div className="studio-toolbar__spacer" />

      <div className="studio-toolbar__group">
        <button
          type="button"
          className={`toolbar-btn toolbar-btn--labeled ${
            infoOpen ? 'toolbar-btn--active' : ''
          }`}
          onClick={onToggleInfo}
          aria-pressed={infoOpen}
          title="Document details & management"
        >
          <Info size={15} aria-hidden="true" />
          <span>Info</span>
        </button>

        <button
          type="button"
          className={`toolbar-btn toolbar-btn--labeled ${
            focusMode ? 'toolbar-btn--active' : ''
          }`}
          onClick={onToggleFocusMode}
          aria-pressed={focusMode}
          title={focusMode ? 'Show document list' : 'Hide document list for Focus Mode'}
        >
          {focusMode ? (
            <Minimize2 size={15} aria-hidden="true" />
          ) : (
            <Maximize2 size={15} aria-hidden="true" />
          )}
          <span>{focusMode ? 'Exit Focus' : 'Focus'}</span>
        </button>
      </div>
    </div>
  );
}
