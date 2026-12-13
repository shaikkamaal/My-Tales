import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, FileText, FileType2 } from 'lucide-react';
import './ExportMenu.css';

interface ExportMenuProps {
  onExportPdf: () => void | Promise<void>;
  onExportDocx: () => void | Promise<void>;
  disabled?: boolean;
  label?: string;
}

export function ExportMenu({
  onExportPdf,
  onExportDocx,
  disabled = false,
  label = 'Export',
}: ExportMenuProps) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<'pdf' | 'docx' | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleExport = async (kind: 'pdf' | 'docx') => {
    setBusy(kind);
    try {
      if (kind === 'pdf') await onExportPdf();
      else await onExportDocx();
    } finally {
      setBusy(null);
      setOpen(false);
    }
  };

  return (
    <div ref={wrapRef} className="export-menu">
      <button
        type="button"
        className="export-menu__trigger"
        disabled={disabled || busy !== null}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <Download size={14} aria-hidden="true" />
        <span>{busy ? `Exporting ${busy.toUpperCase()}…` : label}</span>
        <ChevronDown size={13} aria-hidden="true" />
      </button>

      {open && (
        <div className="export-menu__dropdown" role="menu" aria-label="Export document format">
          <button
            type="button"
            role="menuitem"
            className="export-menu__item"
            disabled={busy !== null}
            onClick={() => void handleExport('pdf')}
          >
            <FileText size={15} className="export-menu__item-icon" aria-hidden="true" />
            <span className="export-menu__item-text">
              <strong>Export as PDF</strong>
              <span>Formatted .pdf document</span>
            </span>
          </button>

          <button
            type="button"
            role="menuitem"
            className="export-menu__item"
            disabled={busy !== null}
            onClick={() => void handleExport('docx')}
          >
            <FileType2 size={15} className="export-menu__item-icon" aria-hidden="true" />
            <span className="export-menu__item-text">
              <strong>Export as Word</strong>
              <span>Editable .docx document</span>
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
