import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, FileText, FileType2, Sparkles } from 'lucide-react';
import './ExportMenu.css';

interface ExportMenuProps {
  onExportPdf: () => void | Promise<void>;
  onExportDesignedPdf?: () => void | Promise<void>;
  onExportDocx: () => void | Promise<void>;
  pdfLabel?: string;
  pdfSubLabel?: string;
  designedPdfLabel?: string;
  designedPdfSubLabel?: string;
  docxLabel?: string;
  disabled?: boolean;
  label?: string;
}

export function ExportMenu({
  onExportPdf,
  onExportDesignedPdf,
  onExportDocx,
  pdfLabel = 'Professional PDF',
  pdfSubLabel = 'Clean submission .pdf',
  designedPdfLabel = 'Designed Themed PDF',
  designedPdfSubLabel = 'Styled theme edition .pdf',
  docxLabel = 'Export as Word',
  disabled = false,
  label = 'Export',
}: ExportMenuProps) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<'pdf' | 'designed' | 'docx' | null>(null);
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

  const handleExport = async (kind: 'pdf' | 'designed' | 'docx') => {
    setBusy(kind);
    try {
      if (kind === 'pdf') await onExportPdf();
      else if (kind === 'designed' && onExportDesignedPdf) await onExportDesignedPdf();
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
        <span>{busy ? 'Exporting…' : label}</span>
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
              <strong>{pdfLabel}</strong>
              <span>{pdfSubLabel}</span>
            </span>
          </button>

          {onExportDesignedPdf && (
            <button
              type="button"
              role="menuitem"
              className="export-menu__item"
              disabled={busy !== null}
              onClick={() => void handleExport('designed')}
            >
              <Sparkles size={15} className="export-menu__item-icon" aria-hidden="true" />
              <span className="export-menu__item-text">
                <strong>{designedPdfLabel}</strong>
                <span>{designedPdfSubLabel}</span>
              </span>
            </button>
          )}

          <button
            type="button"
            role="menuitem"
            className="export-menu__item"
            disabled={busy !== null}
            onClick={() => void handleExport('docx')}
          >
            <FileType2 size={15} className="export-menu__item-icon" aria-hidden="true" />
            <span className="export-menu__item-text">
              <strong>{docxLabel}</strong>
              <span>Editable .docx document</span>
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
