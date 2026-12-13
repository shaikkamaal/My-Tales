import { jsPDF } from 'jspdf';
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from 'docx';
import { THEME_MAP, type StoryThemeId } from '../config/themes';
import { plainTextToHtml } from '../types/library';
import type { ScreenplayBlock } from '../types/screenplay';

function sanitizeFilename(title: string, ext: 'pdf' | 'docx', suffix = ''): string {
  const clean = (title || 'my-tales-document')
    .trim()
    .replace(/[^a-zA-Z0-9\s-_]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 60);
  return `${clean || 'my-tales-document'}${suffix}.${ext}`;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

type Rgb = [number, number, number];

function hexToRgb(hex: string): Rgb {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

interface DesignedPdfPalette {
  bg: Rgb;
  ink: Rgb;
  muted: Rgb;
  accent: Rgb;
  border: Rgb;
  quoteBg: Rgb;
}

const DESIGNED_PDF_PALETTES: Record<StoryThemeId, DesignedPdfPalette> = {
  'dark-cinematic': {
    bg: [20, 17, 26],
    ink: [244, 236, 225],
    muted: [164, 152, 138],
    accent: [214, 169, 85],
    border: [153, 109, 56],
    quoteBg: [29, 24, 38],
  },
  'medieval-chronicles': {
    bg: [245, 234, 210],
    ink: [43, 30, 18],
    muted: [110, 82, 48],
    accent: [139, 94, 39],
    border: [155, 107, 47],
    quoteBg: [236, 222, 192],
  },
  'love-memories': {
    bg: [252, 245, 242],
    ink: [58, 35, 43],
    muted: [134, 92, 104],
    accent: [163, 86, 103],
    border: [184, 104, 120],
    quoteBg: [246, 233, 229],
  },
  'dark-fantasy': {
    bg: [16, 19, 31],
    ink: [234, 239, 248],
    muted: [148, 162, 190],
    accent: [169, 183, 208],
    border: [110, 128, 162],
    quoteBg: [24, 29, 46],
  },
  'vintage-cinema': {
    bg: [30, 23, 17],
    ink: [244, 231, 210],
    muted: [176, 152, 122],
    accent: [218, 160, 88],
    border: [162, 114, 58],
    quoteBg: [41, 31, 22],
  },
  'classic-writer': {
    bg: [250, 249, 245],
    ink: [30, 35, 42],
    muted: [100, 112, 128],
    accent: [51, 65, 85],
    border: [148, 163, 184],
    quoteBg: [241, 242, 238],
  },
};

/* ==========================================================================
   1. Writing Studio — Professional PDF, Designed Themed PDF & Word (.docx)
   ========================================================================== */

export interface ManuscriptExportPayload {
  title: string;
  excerpt: string;
  plainText: string;
  richHtml?: string;
  themeId?: StoryThemeId;
}

function renderManuscriptBodyToPdf(
  doc: jsPDF,
  payload: ManuscriptExportPayload,
  opts: {
    marginX: number;
    marginTop: number;
    marginBottom: number;
    startY: number;
    ink: Rgb;
    accent: Rgb;
    muted: Rgb;
    onNewPage: () => void;
  }
) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxWidth = pageWidth - opts.marginX * 2;
  let y = opts.startY;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - opts.marginBottom) {
      doc.addPage();
      opts.onNewPage();
      y = opts.marginTop;
    }
  };

  const html = payload.richHtml || plainTextToHtml(payload.plainText);
  const parser = new DOMParser();
  const parsed = parser.parseFromString(html, 'text/html');
  const elements = Array.from(parsed.body.children);

  const renderBlockText = (
    text: string,
    blockOpts: {
      fontStyle?: 'normal' | 'bold' | 'italic';
      fontSize?: number;
      lineHeight?: number;
      indent?: number;
      spaceBefore?: number;
      spaceAfter?: number;
      color?: Rgb;
      leftBar?: boolean;
    } = {}
  ) => {
    const {
      fontStyle = 'normal',
      fontSize = 11.5,
      lineHeight = 17,
      indent = 0,
      spaceBefore = 0,
      spaceAfter = 10,
      color = opts.ink,
      leftBar = false,
    } = blockOpts;

    const clean = text.trim();
    if (!clean) return;

    y += spaceBefore;
    doc.setFont('times', fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);

    const lines = doc.splitTextToSize(clean, maxWidth - indent) as string[];
    const blockHeight = lines.length * lineHeight;
    ensureSpace(blockHeight + spaceAfter);

    if (leftBar) {
      doc.setDrawColor(opts.accent[0], opts.accent[1], opts.accent[2]);
      doc.setLineWidth(1.5);
      doc.line(
        opts.marginX + 6,
        y - fontSize + 2,
        opts.marginX + 6,
        y + blockHeight - lineHeight + 4
      );
    }

    doc.text(lines, opts.marginX + indent, y);
    y += blockHeight + spaceAfter;
  };

  for (const el of elements) {
    const tag = el.tagName.toLowerCase();
    if (tag === 'h1') {
      renderBlockText(el.textContent ?? '', {
        fontStyle: 'bold',
        fontSize: 17,
        lineHeight: 22,
        spaceBefore: 10,
        spaceAfter: 8,
      });
    } else if (tag === 'h2') {
      renderBlockText(el.textContent ?? '', {
        fontStyle: 'bold',
        fontSize: 14.5,
        lineHeight: 19,
        spaceBefore: 8,
        spaceAfter: 6,
      });
    } else if (tag === 'h3') {
      renderBlockText(el.textContent ?? '', {
        fontStyle: 'bold',
        fontSize: 12.5,
        lineHeight: 17,
        spaceBefore: 6,
        spaceAfter: 6,
        color: opts.accent,
      });
    } else if (tag === 'blockquote') {
      renderBlockText(el.textContent ?? '', {
        fontStyle: 'italic',
        fontSize: 11.5,
        lineHeight: 17,
        indent: 18,
        spaceBefore: 4,
        spaceAfter: 12,
        color: opts.muted,
        leftBar: true,
      });
    } else if (tag === 'ul' || tag === 'ol') {
      const items = Array.from(el.querySelectorAll('li'));
      items.forEach((li, idx) => {
        const prefix = tag === 'ol' ? `${idx + 1}. ` : '• ';
        renderBlockText(`${prefix}${li.textContent ?? ''}`, {
          indent: 14,
          spaceAfter: 5,
        });
      });
      y += 6;
    } else if (tag === 'hr') {
      ensureSpace(24);
      y += 8;
      doc.setDrawColor(opts.accent[0], opts.accent[1], opts.accent[2]);
      doc.setLineWidth(0.6);
      doc.line(pageWidth / 2 - 60, y, pageWidth / 2 + 60, y);
      y += 18;
    } else {
      renderBlockText(el.textContent ?? '');
    }
  }
}

export function exportManuscriptToPdf(payload: ManuscriptExportPayload): void {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 72;
  const marginTop = 72;
  const marginBottom = 72;
  const maxWidth = pageWidth - marginX * 2;
  let y = marginTop;

  const theme = THEME_MAP[payload.themeId ?? 'dark-cinematic'];
  const accent = hexToRgb(theme.pdfAccentHex);
  const ink: Rgb = [32, 28, 26];
  const muted: Rgb = [84, 76, 70];

  // Clean publication title header
  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(ink[0], ink[1], ink[2]);
  const titleLines = doc.splitTextToSize(payload.title || 'Untitled Manuscript', maxWidth) as string[];
  doc.text(titleLines, marginX, y);
  y += titleLines.length * 26 + 4;

  if (payload.excerpt.trim()) {
    doc.setFont('times', 'italic');
    doc.setFontSize(12);
    doc.setTextColor(accent[0], accent[1], accent[2]);
    const subLines = doc.splitTextToSize(payload.excerpt.trim(), maxWidth) as string[];
    doc.text(subLines, marginX, y);
    y += subLines.length * 16 + 8;
  }

  doc.setDrawColor(accent[0], accent[1], accent[2]);
  doc.setLineWidth(0.8);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 24;

  renderManuscriptBodyToPdf(doc, payload, {
    marginX,
    marginTop,
    marginBottom,
    startY: y,
    ink,
    accent,
    muted,
    onNewPage: () => {
      doc.setFont('times', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(135, 128, 120);
      doc.text((payload.title || 'Untitled Manuscript').slice(0, 64), pageWidth - marginX, 42, {
        align: 'right',
      });
    },
  });

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setFont('times', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(125, 118, 110);
    doc.text(`${p}`, pageWidth / 2, pageHeight - 36, { align: 'center' });
  }

  doc.save(sanitizeFilename(payload.title, 'pdf'));
}

export function exportManuscriptToDesignedPdf(payload: ManuscriptExportPayload): void {
  const themeId: StoryThemeId = payload.themeId ?? 'dark-cinematic';
  const themeMeta = THEME_MAP[themeId];
  const palette = DESIGNED_PDF_PALETTES[themeId];

  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 76;
  const marginTop = 84;
  const marginBottom = 78;
  const maxWidth = pageWidth - marginX * 2;

  const paintPageFrame = () => {
    // Full-page atmospheric background
    doc.setFillColor(palette.bg[0], palette.bg[1], palette.bg[2]);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    // Outer & inner decorative borders
    doc.setDrawColor(palette.border[0], palette.border[1], palette.border[2]);
    doc.setLineWidth(1.1);
    doc.rect(28, 28, pageWidth - 56, pageHeight - 56);
    doc.setLineWidth(0.45);
    doc.rect(34, 34, pageWidth - 68, pageHeight - 68);

    // Subtle corner L-flourishes
    const c = 14;
    doc.setDrawColor(palette.accent[0], palette.accent[1], palette.accent[2]);
    doc.setLineWidth(1.2);
    // Top-left & Top-right
    doc.line(24, 24, 24 + c, 24);
    doc.line(24, 24, 24, 24 + c);
    doc.line(pageWidth - 24, 24, pageWidth - 24 - c, 24);
    doc.line(pageWidth - 24, 24, pageWidth - 24, 24 + c);
    // Bottom-left & Bottom-right
    doc.line(24, pageHeight - 24, 24 + c, pageHeight - 24);
    doc.line(24, pageHeight - 24, 24, pageHeight - 24 - c);
    doc.line(pageWidth - 24, pageHeight - 24, pageWidth - 24 - c, pageHeight - 24);
    doc.line(pageWidth - 24, pageHeight - 24, pageWidth - 24, pageHeight - 24 - c);
  };

  paintPageFrame();

  let y = marginTop;

  // Theme Edition Eyebrow
  doc.setFont('times', 'italic');
  doc.setFontSize(9.5);
  doc.setTextColor(palette.accent[0], palette.accent[1], palette.accent[2]);
  doc.text(`MY TALES  ·  ${themeMeta.name.toUpperCase()} EDITION`, pageWidth / 2, y, {
    align: 'center',
  });
  y += 24;

  // Centered Ceremonial Title
  doc.setFont('times', 'bold');
  doc.setFontSize(23);
  doc.setTextColor(palette.ink[0], palette.ink[1], palette.ink[2]);
  const titleLines = doc.splitTextToSize(payload.title || 'Untitled Manuscript', maxWidth) as string[];
  doc.text(titleLines, pageWidth / 2, y, { align: 'center' });
  y += titleLines.length * 27 + 4;

  if (payload.excerpt.trim()) {
    doc.setFont('times', 'italic');
    doc.setFontSize(12);
    doc.setTextColor(palette.muted[0], palette.muted[1], palette.muted[2]);
    const subLines = doc.splitTextToSize(payload.excerpt.trim(), maxWidth - 36) as string[];
    doc.text(subLines, pageWidth / 2, y, { align: 'center' });
    y += subLines.length * 16 + 8;
  }

  // Ornamental Divider
  doc.setDrawColor(palette.accent[0], palette.accent[1], palette.accent[2]);
  doc.setLineWidth(0.9);
  doc.line(pageWidth / 2 - 90, y, pageWidth / 2 + 90, y);
  y += 28;

  renderManuscriptBodyToPdf(doc, payload, {
    marginX,
    marginTop,
    marginBottom,
    startY: y,
    ink: palette.ink,
    accent: palette.accent,
    muted: palette.muted,
    onNewPage: paintPageFrame,
  });

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setFont('times', 'italic');
    doc.setFontSize(9.5);
    doc.setTextColor(palette.muted[0], palette.muted[1], palette.muted[2]);
    doc.text(`— ${p} —`, pageWidth / 2, pageHeight - 44, { align: 'center' });
  }

  doc.save(sanitizeFilename(payload.title, 'pdf', '-designed'));
}

interface InlineFormatFlags {
  bold?: boolean;
  italics?: boolean;
  underline?: boolean;
  strike?: boolean;
}

function collectDocxRuns(node: Node, flags: InlineFormatFlags = {}): TextRun[] {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent ?? '';
    if (!text) return [];
    return [
      new TextRun({
        text,
        bold: flags.bold,
        italics: flags.italics,
        underline: flags.underline ? {} : undefined,
        strike: flags.strike,
        font: 'Georgia',
        size: 23,
      }),
    ];
  }

  if (node.nodeType !== Node.ELEMENT_NODE) return [];
  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();

  if (tag === 'br') {
    return [new TextRun({ break: 1 })];
  }

  const nextFlags: InlineFormatFlags = {
    bold: flags.bold || tag === 'strong' || tag === 'b',
    italics: flags.italics || tag === 'em' || tag === 'i',
    underline: flags.underline || tag === 'u',
    strike: flags.strike || tag === 's' || tag === 'del' || tag === 'strike',
  };

  const runs: TextRun[] = [];
  for (const child of Array.from(el.childNodes)) {
    runs.push(...collectDocxRuns(child, nextFlags));
  }
  return runs;
}

export async function exportManuscriptToDocx(payload: ManuscriptExportPayload): Promise<void> {
  const theme = THEME_MAP[payload.themeId ?? 'dark-cinematic'];
  const accentHex = theme.pdfAccentHex.replace('#', '');
  const paragraphs: Paragraph[] = [];

  paragraphs.push(
    new Paragraph({
      heading: HeadingLevel.TITLE,
      spacing: { after: 120 },
      children: [
        new TextRun({
          text: payload.title || 'Untitled Manuscript',
          bold: true,
          font: 'Georgia',
          size: 44,
        }),
      ],
    })
  );

  if (payload.excerpt.trim()) {
    paragraphs.push(
      new Paragraph({
        spacing: { after: 240 },
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 6, color: accentHex },
        },
        children: [
          new TextRun({
            text: payload.excerpt.trim(),
            italics: true,
            color: accentHex,
            font: 'Georgia',
            size: 24,
          }),
        ],
      })
    );
  }

  const html = payload.richHtml || plainTextToHtml(payload.plainText);
  const parser = new DOMParser();
  const parsed = parser.parseFromString(html, 'text/html');

  for (const el of Array.from(parsed.body.children)) {
    const tag = el.tagName.toLowerCase();
    if (tag === 'h1' || tag === 'h2' || tag === 'h3') {
      const level =
        tag === 'h1'
          ? HeadingLevel.HEADING_1
          : tag === 'h2'
            ? HeadingLevel.HEADING_2
            : HeadingLevel.HEADING_3;
      paragraphs.push(
        new Paragraph({
          heading: level,
          spacing: { before: 240, after: 120 },
          children: collectDocxRuns(el, { bold: true }),
        })
      );
    } else if (tag === 'blockquote') {
      paragraphs.push(
        new Paragraph({
          indent: { left: 560 },
          spacing: { before: 140, after: 180 },
          border: {
            left: { style: BorderStyle.SINGLE, size: 12, color: accentHex },
          },
          children: collectDocxRuns(el, { italics: true }),
        })
      );
    } else if (tag === 'ul' || tag === 'ol') {
      const items = Array.from(el.querySelectorAll('li'));
      items.forEach((li, idx) => {
        const prefix = tag === 'ol' ? `${idx + 1}. ` : '• ';
        paragraphs.push(
          new Paragraph({
            indent: { left: 420 },
            spacing: { after: 80 },
            children: [
              new TextRun({ text: prefix, font: 'Georgia', size: 23 }),
              ...collectDocxRuns(li),
            ],
          })
        );
      });
    } else if (tag === 'hr') {
      paragraphs.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 220, after: 220 },
          children: [
            new TextRun({ text: '*   *   *', color: accentHex, font: 'Georgia', size: 22 }),
          ],
        })
      );
    } else {
      const runs = collectDocxRuns(el);
      paragraphs.push(
        new Paragraph({
          spacing: { after: 180, line: 320 },
          children: runs.length > 0 ? runs : [new TextRun({ text: '' })],
        })
      );
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
          },
        },
        children: paragraphs,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  triggerBlobDownload(blob, sanitizeFilename(payload.title, 'docx'));
}

/* ==========================================================================
   2. Screenplay Studio — Industry PDF, Designed Cinema PDF & Word (.docx)
   ========================================================================== */

export interface ScreenplayExportPayload {
  title: string;
  author: string;
  logline: string;
  blocks: ScreenplayBlock[];
}

function renderScreenplayBlocksToPdf(
  doc: jsPDF,
  blocks: ScreenplayBlock[],
  opts: {
    marginTop: number;
    marginBottom: number;
    ink: Rgb;
    sceneColor: Rgb;
    transitionColor: Rgb;
    parenColor: Rgb;
    onNewPage: () => void;
  }
) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const lineHeight = 14.5;
  let y = opts.marginTop;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - opts.marginBottom) {
      doc.addPage();
      opts.onNewPage();
      y = opts.marginTop + 14;
    }
  };

  doc.setFontSize(12);
  let sceneCount = 0;

  for (const block of blocks) {
    const raw = block.text.trim();
    if (!raw) continue;

    switch (block.type) {
      case 'scene_heading': {
        sceneCount += 1;
        const text = raw.toUpperCase();
        const lines = doc.splitTextToSize(text, 432) as string[];
        ensureSpace(lines.length * lineHeight + 24);
        y += sceneCount === 1 ? 0 : 16;
        doc.setFont('courier', 'bold');
        doc.setTextColor(opts.sceneColor[0], opts.sceneColor[1], opts.sceneColor[2]);
        doc.text(`${sceneCount}`, 78, y);
        doc.text(lines, 108, y);
        y += lines.length * lineHeight + 8;
        break;
      }
      case 'action': {
        const lines = doc.splitTextToSize(raw, 432) as string[];
        ensureSpace(lines.length * lineHeight + 12);
        doc.setFont('courier', 'normal');
        doc.setTextColor(opts.ink[0], opts.ink[1], opts.ink[2]);
        doc.text(lines, 108, y);
        y += lines.length * lineHeight + 10;
        break;
      }
      case 'character': {
        const text = raw.toUpperCase();
        ensureSpace(lineHeight * 3);
        y += 8;
        doc.setFont('courier', 'bold');
        doc.setTextColor(opts.sceneColor[0], opts.sceneColor[1], opts.sceneColor[2]);
        doc.text(text, 266, y);
        y += lineHeight;
        break;
      }
      case 'parenthetical': {
        const text = raw.startsWith('(') ? raw : `(${raw})`;
        const lines = doc.splitTextToSize(text, 180) as string[];
        ensureSpace(lines.length * lineHeight + 4);
        doc.setFont('courier', 'italic');
        doc.setTextColor(opts.parenColor[0], opts.parenColor[1], opts.parenColor[2]);
        doc.text(lines, 223, y);
        y += lines.length * lineHeight;
        break;
      }
      case 'dialogue': {
        const lines = doc.splitTextToSize(raw, 252) as string[];
        ensureSpace(lines.length * lineHeight + 12);
        doc.setFont('courier', 'normal');
        doc.setTextColor(opts.ink[0], opts.ink[1], opts.ink[2]);
        doc.text(lines, 180, y);
        y += lines.length * lineHeight + 10;
        break;
      }
      case 'transition': {
        const text = raw.toUpperCase();
        ensureSpace(lineHeight + 16);
        y += 8;
        doc.setFont('courier', 'bold');
        doc.setTextColor(
          opts.transitionColor[0],
          opts.transitionColor[1],
          opts.transitionColor[2]
        );
        doc.text(text, pageWidth - 72, y, { align: 'right' });
        y += lineHeight + 12;
        break;
      }
      case 'shot': {
        const text = raw.toUpperCase();
        const lines = doc.splitTextToSize(text, 432) as string[];
        ensureSpace(lines.length * lineHeight + 14);
        y += 8;
        doc.setFont('courier', 'bold');
        doc.setTextColor(opts.sceneColor[0], opts.sceneColor[1], opts.sceneColor[2]);
        doc.text(lines, 108, y);
        y += lines.length * lineHeight + 8;
        break;
      }
    }
  }
}

export function exportScreenplayToPdf(payload: ScreenplayExportPayload): void {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Dedicated Industry Title Page
  doc.setFont('courier', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(18, 18, 18);
  const titleLines = doc.splitTextToSize(
    (payload.title || 'UNTITLED SCREENPLAY').toUpperCase(),
    420
  ) as string[];
  doc.text(titleLines, pageWidth / 2, 280, { align: 'center' });

  let titleY = 280 + titleLines.length * 24 + 14;
  if (payload.author.trim()) {
    doc.setFont('courier', 'normal');
    doc.setFontSize(12);
    doc.text(payload.author.trim(), pageWidth / 2, titleY, { align: 'center' });
    titleY += 24;
  }

  if (payload.logline.trim()) {
    doc.setFont('courier', 'italic');
    doc.setFontSize(10.5);
    doc.setTextColor(75, 75, 75);
    const logLines = doc.splitTextToSize(payload.logline.trim(), 380) as string[];
    doc.text(logLines, pageWidth / 2, titleY + 12, { align: 'center' });
  }

  doc.setFont('courier', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(95, 95, 95);
  doc.text('Prepared in My Tales Screenplay Studio', 108, pageHeight - 72);

  // Script Page 1
  doc.addPage();
  renderScreenplayBlocksToPdf(doc, payload.blocks, {
    marginTop: 72,
    marginBottom: 72,
    ink: [18, 18, 18],
    sceneColor: [18, 18, 18],
    transitionColor: [18, 18, 18],
    parenColor: [48, 48, 48],
    onNewPage: () => {},
  });

  // Page numbers on script pages (starting from script page 2 = PDF page 3)
  const totalPages = doc.getNumberOfPages();
  for (let p = 3; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setFont('courier', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(60, 60, 60);
    doc.text(`${p - 1}.`, pageWidth - 72, 46, { align: 'right' });
  }

  doc.save(sanitizeFilename(payload.title || 'screenplay', 'pdf'));
}

export function exportScreenplayToDesignedPdf(payload: ScreenplayExportPayload): void {
  const palette = DESIGNED_PDF_PALETTES['vintage-cinema'];
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const paintCinemaFrame = () => {
    doc.setFillColor(palette.bg[0], palette.bg[1], palette.bg[2]);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    doc.setDrawColor(palette.border[0], palette.border[1], palette.border[2]);
    doc.setLineWidth(1.0);
    doc.rect(26, 26, pageWidth - 52, pageHeight - 52);
    doc.setLineWidth(0.45);
    doc.rect(32, 32, pageWidth - 64, pageHeight - 64);
  };

  // Cinema Title Page
  paintCinemaFrame();
  doc.setFont('courier', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(palette.accent[0], palette.accent[1], palette.accent[2]);
  doc.text('MY TALES  ·  VINTAGE CINEMA EDITION', pageWidth / 2, 210, { align: 'center' });

  doc.setFont('courier', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(palette.ink[0], palette.ink[1], palette.ink[2]);
  const titleLines = doc.splitTextToSize(
    (payload.title || 'UNTITLED SCREENPLAY').toUpperCase(),
    400
  ) as string[];
  doc.text(titleLines, pageWidth / 2, 276, { align: 'center' });

  let titleY = 276 + titleLines.length * 26 + 14;
  if (payload.author.trim()) {
    doc.setFont('courier', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(palette.accent[0], palette.accent[1], palette.accent[2]);
    doc.text(payload.author.trim(), pageWidth / 2, titleY, { align: 'center' });
    titleY += 26;
  }

  if (payload.logline.trim()) {
    doc.setFont('courier', 'italic');
    doc.setFontSize(10.5);
    doc.setTextColor(palette.muted[0], palette.muted[1], palette.muted[2]);
    const logLines = doc.splitTextToSize(payload.logline.trim(), 380) as string[];
    doc.text(logLines, pageWidth / 2, titleY + 10, { align: 'center' });
  }

  // Script Pages
  doc.addPage();
  paintCinemaFrame();

  renderScreenplayBlocksToPdf(doc, payload.blocks, {
    marginTop: 76,
    marginBottom: 76,
    ink: palette.ink,
    sceneColor: palette.accent,
    transitionColor: [236, 171, 106],
    parenColor: palette.muted,
    onNewPage: paintCinemaFrame,
  });

  const totalPages = doc.getNumberOfPages();
  for (let p = 2; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setFont('courier', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(palette.muted[0], palette.muted[1], palette.muted[2]);
    doc.text(`${p - 1}.`, pageWidth - 62, 50, { align: 'right' });
  }

  doc.save(sanitizeFilename(payload.title || 'screenplay', 'pdf', '-cinema'));
}

export async function exportScreenplayToDocx(payload: ScreenplayExportPayload): Promise<void> {
  const paragraphs: Paragraph[] = [];

  paragraphs.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [
        new TextRun({
          text: (payload.title || 'UNTITLED SCREENPLAY').toUpperCase(),
          bold: true,
          font: 'Courier New',
          size: 30,
        }),
      ],
    })
  );

  if (payload.author.trim()) {
    paragraphs.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: payload.author.trim(),
            font: 'Courier New',
            size: 24,
          }),
        ],
      })
    );
  }

  if (payload.logline.trim()) {
    paragraphs.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 300 },
        children: [
          new TextRun({
            text: payload.logline.trim(),
            italics: true,
            font: 'Courier New',
            size: 22,
          }),
        ],
      })
    );
  }

  for (const block of payload.blocks) {
    const raw = block.text.trim();
    if (!raw) continue;

    switch (block.type) {
      case 'scene_heading':
        paragraphs.push(
          new Paragraph({
            spacing: { before: 280, after: 120 },
            children: [
              new TextRun({
                text: raw.toUpperCase(),
                bold: true,
                font: 'Courier New',
                size: 24,
              }),
            ],
          })
        );
        break;
      case 'action':
        paragraphs.push(
          new Paragraph({
            spacing: { after: 180 },
            children: [
              new TextRun({
                text: raw,
                font: 'Courier New',
                size: 24,
              }),
            ],
          })
        );
        break;
      case 'character':
        paragraphs.push(
          new Paragraph({
            indent: { left: 3168 },
            spacing: { before: 200, after: 0 },
            children: [
              new TextRun({
                text: raw.toUpperCase(),
                bold: true,
                font: 'Courier New',
                size: 24,
              }),
            ],
          })
        );
        break;
      case 'parenthetical':
        paragraphs.push(
          new Paragraph({
            indent: { left: 2304, right: 2160 },
            spacing: { before: 0, after: 0 },
            children: [
              new TextRun({
                text: raw.startsWith('(') ? raw : `(${raw})`,
                italics: true,
                font: 'Courier New',
                size: 24,
              }),
            ],
          })
        );
        break;
      case 'dialogue':
        paragraphs.push(
          new Paragraph({
            indent: { left: 1440, right: 1440 },
            spacing: { before: 0, after: 180 },
            children: [
              new TextRun({
                text: raw,
                font: 'Courier New',
                size: 24,
              }),
            ],
          })
        );
        break;
      case 'transition':
        paragraphs.push(
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { before: 180, after: 220 },
            children: [
              new TextRun({
                text: raw.toUpperCase(),
                bold: true,
                font: 'Courier New',
                size: 24,
              }),
            ],
          })
        );
        break;
      case 'shot':
        paragraphs.push(
          new Paragraph({
            spacing: { before: 180, after: 120 },
            children: [
              new TextRun({
                text: raw.toUpperCase(),
                bold: true,
                font: 'Courier New',
                size: 24,
              }),
            ],
          })
        );
        break;
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440,
              right: 1440,
              bottom: 1440,
              left: 2160,
            },
          },
        },
        children: paragraphs,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  triggerBlobDownload(blob, sanitizeFilename(payload.title || 'screenplay', 'docx'));
}
