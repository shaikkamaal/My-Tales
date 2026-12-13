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

function sanitizeFilename(title: string, ext: 'pdf' | 'docx'): string {
  const clean = (title || 'my-tales-document')
    .trim()
    .replace(/[^a-zA-Z0-9\s-_]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 64);
  return `${clean || 'my-tales-document'}.${ext}`;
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

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/* ==========================================================================
   1. Writing Studio — Manuscript PDF & Word (.docx) Export
   ========================================================================== */

export interface ManuscriptExportPayload {
  title: string;
  excerpt: string;
  plainText: string;
  richHtml?: string;
  themeId?: StoryThemeId;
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
  const [r, g, b] = hexToRgb(theme.pdfAccentHex);

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - marginBottom) {
      doc.addPage();
      y = marginTop;
    }
  };

  // Title
  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(28, 24, 22);
  const titleLines = doc.splitTextToSize(payload.title || 'Untitled Manuscript', maxWidth) as string[];
  doc.text(titleLines, marginX, y);
  y += titleLines.length * 26 + 4;

  // Optional Subtitle / Excerpt
  if (payload.excerpt.trim()) {
    doc.setFont('times', 'italic');
    doc.setFontSize(12);
    doc.setTextColor(r, g, b);
    const subLines = doc.splitTextToSize(payload.excerpt.trim(), maxWidth) as string[];
    doc.text(subLines, marginX, y);
    y += subLines.length * 16 + 8;
  }

  // Accent rule
  doc.setDrawColor(r, g, b);
  doc.setLineWidth(0.8);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 24;

  // Parse HTML body into clean typographic blocks
  const html = payload.richHtml || plainTextToHtml(payload.plainText);
  const parser = new DOMParser();
  const parsed = parser.parseFromString(html, 'text/html');
  const elements = Array.from(parsed.body.children);

  const renderBlockText = (
    text: string,
    options: {
      fontStyle?: 'normal' | 'bold' | 'italic';
      fontSize?: number;
      lineHeight?: number;
      indent?: number;
      spaceBefore?: number;
      spaceAfter?: number;
      color?: [number, number, number];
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
      color = [34, 30, 28],
      leftBar = false,
    } = options;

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
      doc.setDrawColor(r, g, b);
      doc.setLineWidth(1.5);
      doc.line(marginX + 6, y - fontSize + 2, marginX + 6, y + blockHeight - lineHeight + 4);
    }

    doc.text(lines, marginX + indent, y);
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
        color: [r, g, b],
      });
    } else if (tag === 'blockquote') {
      renderBlockText(el.textContent ?? '', {
        fontStyle: 'italic',
        fontSize: 11.5,
        lineHeight: 17,
        indent: 18,
        spaceBefore: 4,
        spaceAfter: 12,
        color: [72, 64, 58],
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
      doc.setDrawColor(r, g, b);
      doc.setLineWidth(0.6);
      doc.line(pageWidth / 2 - 60, y, pageWidth / 2 + 60, y);
      y += 18;
    } else {
      renderBlockText(el.textContent ?? '');
    }
  }

  // Page numbers in footer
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
        size: 23, // 11.5pt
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

  // Title
  paragraphs.push(
    new Paragraph({
      heading: HeadingLevel.TITLE,
      spacing: { after: 120 },
      children: [
        new TextRun({
          text: payload.title || 'Untitled Manuscript',
          bold: true,
          font: 'Georgia',
          size: 44, // 22pt
        }),
      ],
    })
  );

  // Subtitle / Excerpt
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
   2. Screenplay Studio — Industry-Standard Courier PDF & Word (.docx) Export
   ========================================================================== */

export interface ScreenplayExportPayload {
  title: string;
  author: string;
  logline: string;
  blocks: ScreenplayBlock[];
}

export function exportScreenplayToPdf(payload: ScreenplayExportPayload): void {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' }); // 612 x 792 pt
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginTop = 72; // 1"
  const marginBottom = 72; // 1"
  const lineHeight = 14.5; // standard 12pt Courier line spacing
  let y = marginTop;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - marginBottom) {
      doc.addPage();
      y = marginTop + 14;
    }
  };

  // Title Header Band
  doc.setFont('courier', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(18, 18, 18);
  const titleText = (payload.title || 'UNTITLED SCREENPLAY').toUpperCase();
  doc.text(titleText, pageWidth / 2, y, { align: 'center' });
  y += 22;

  if (payload.author.trim()) {
    doc.setFont('courier', 'normal');
    doc.setFontSize(11);
    doc.text(payload.author.trim(), pageWidth / 2, y, { align: 'center' });
    y += 16;
  }

  if (payload.logline.trim()) {
    doc.setFont('courier', 'italic');
    doc.setFontSize(10);
    doc.setTextColor(75, 75, 75);
    const logLines = doc.splitTextToSize(payload.logline.trim(), 420) as string[];
    doc.text(logLines, pageWidth / 2, y, { align: 'center' });
    y += logLines.length * 13 + 8;
  }

  doc.setDrawColor(160, 160, 160);
  doc.setLineWidth(0.5);
  doc.line(108, y, pageWidth - 72, y);
  y += 26;

  // Structured Screenplay Elements (12pt Courier)
  doc.setFontSize(12);
  doc.setTextColor(18, 18, 18);

  let sceneCount = 0;

  for (const block of payload.blocks) {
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
        doc.text(`${sceneCount}`, 78, y);
        doc.text(lines, 108, y);
        y += lines.length * lineHeight + 8;
        break;
      }
      case 'action': {
        const lines = doc.splitTextToSize(raw, 432) as string[];
        ensureSpace(lines.length * lineHeight + 12);
        doc.setFont('courier', 'normal');
        doc.text(lines, 108, y);
        y += lines.length * lineHeight + 10;
        break;
      }
      case 'character': {
        const text = raw.toUpperCase();
        ensureSpace(lineHeight * 3);
        y += 8;
        doc.setFont('courier', 'bold');
        doc.text(text, 266, y); // 3.7" from left
        y += lineHeight;
        break;
      }
      case 'parenthetical': {
        const text = raw.startsWith('(') ? raw : `(${raw})`;
        const lines = doc.splitTextToSize(text, 180) as string[];
        ensureSpace(lines.length * lineHeight + 4);
        doc.setFont('courier', 'italic');
        doc.text(lines, 223, y); // 3.1" from left
        y += lines.length * lineHeight;
        break;
      }
      case 'dialogue': {
        const lines = doc.splitTextToSize(raw, 252) as string[]; // 3.5" width
        ensureSpace(lines.length * lineHeight + 12);
        doc.setFont('courier', 'normal');
        doc.text(lines, 180, y); // 2.5" from left
        y += lines.length * lineHeight + 10;
        break;
      }
      case 'transition': {
        const text = raw.toUpperCase();
        ensureSpace(lineHeight + 16);
        y += 8;
        doc.setFont('courier', 'bold');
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
        doc.text(lines, 108, y);
        y += lines.length * lineHeight + 8;
        break;
      }
    }
  }

  // Standard top-right screenplay page numbers starting on page 2
  const totalPages = doc.getNumberOfPages();
  for (let p = 2; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setFont('courier', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(60, 60, 60);
    doc.text(`${p}.`, pageWidth - 72, 46, { align: 'right' });
  }

  doc.save(sanitizeFilename(payload.title || 'screenplay', 'pdf'));
}

export async function exportScreenplayToDocx(payload: ScreenplayExportPayload): Promise<void> {
  const paragraphs: Paragraph[] = [];

  // Title Header
  paragraphs.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [
        new TextRun({
          text: (payload.title || 'UNTITLED SCREENPLAY').toUpperCase(),
          bold: true,
          font: 'Courier New',
          size: 30, // 15pt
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

  // Page left margin is 1.5" (2160 twips); element indents are relative to left margin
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
                size: 24, // 12pt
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
            indent: { left: 3168 }, // 2.2" from 1.5" margin = 3.7" from page edge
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
            indent: { left: 2304, right: 2160 }, // 1.6" from margin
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
            indent: { left: 1440, right: 1440 }, // 1.0" from 1.5" margin = 2.5" from page edge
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
              top: 1440, // 1"
              right: 1440, // 1"
              bottom: 1440, // 1"
              left: 2160, // 1.5" Hollywood binding margin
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
