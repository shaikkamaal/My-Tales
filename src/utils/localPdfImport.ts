import {
  createBlockId,
  type ScreenplayBlock,
  type ScreenplayElementType,
} from '../types/screenplay';

export interface LocalPdfExtractResult {
  pageCount: number;
  pages: string[];
  fullText: string;
  suggestedTitle: string;
  isLikelyScanned: boolean;
  extractionMethod: 'pdf-text' | 'local-ocr';
}

export interface ParsedScreenplayImport {
  title: string;
  author: string;
  logline: string;
  blocks: ScreenplayBlock[];
  counts: {
    scenes: number;
    characters: number;
    dialogue: number;
    transitions: number;
  };
}

interface PositionedTextItem {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

let pdfWorkerConfigured = false;

async function loadPdfJs() {
  const [pdfjsLib, workerMod] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);

  if (!pdfWorkerConfigured) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerMod.default;
    pdfWorkerConfigured = true;
  }

  return pdfjsLib;
}

function stripExtension(filename: string): string {
  return filename.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
}

function isBoilerplateFooterOrPageNum(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  // Standalone page numbers like "1", "12.", "- 3 -"
  if (/^[-–—]?\s*\d{1,4}\.?\s*[-–—]?$/.test(trimmed)) return true;
  // "Page 1 of 4" or "Page 2"
  if (/^page\s+\d+(\s+of\s+\d+)?$/i.test(trimmed)) return true;
  // Exported My Tales PDF footer signatures
  if (/^my tales\s*[·—-]\s*/i.test(trimmed)) return true;
  return false;
}

function reconstructPageText(items: PositionedTextItem[]): string {
  const valid = items.filter((item) => item.str.trim().length > 0);
  if (valid.length === 0) return '';

  // Sort top-to-bottom (higher Y first in PDF coordinates), then left-to-right
  const sorted = [...valid].sort((a, b) => {
    const yDiff = b.y - a.y;
    if (Math.abs(yDiff) > Math.max(2.5, Math.min(a.height, b.height) * 0.45)) {
      return yDiff;
    }
    return a.x - b.x;
  });

  interface TextLine {
    y: number;
    height: number;
    items: PositionedTextItem[];
  }

  const lines: TextLine[] = [];
  for (const item of sorted) {
    const last = lines[lines.length - 1];
    const tolerance = Math.max(3, Math.min(item.height || 12, last?.height || 12) * 0.5);
    if (last && Math.abs(last.y - item.y) <= tolerance) {
      last.items.push(item);
      last.height = Math.max(last.height, item.height);
    } else {
      lines.push({ y: item.y, height: item.height || 12, items: [item] });
    }
  }

  // Sort items within each line left-to-right and join cleanly
  const renderedLines = lines.map((line) => {
    const ordered = [...line.items].sort((a, b) => a.x - b.x);
    let text = '';
    for (let i = 0; i < ordered.length; i++) {
      const cur = ordered[i];
      if (i > 0) {
        const prev = ordered[i - 1];
        const prevEnd = prev.x + prev.width;
        const gap = cur.x - prevEnd;
        const spaceThreshold = Math.max(1.5, (cur.height || 11) * 0.16);
        if (gap > spaceThreshold && !text.endsWith(' ') && !cur.str.startsWith(' ')) {
          text += ' ';
        }
      }
      text += cur.str;
    }
    return {
      y: line.y,
      height: line.height,
      text: text.replace(/\s+/g, ' ').trim(),
    };
  });

  // Remove edge page numbers or My Tales export footers at the very top/bottom of page
  while (renderedLines.length > 0 && isBoilerplateFooterOrPageNum(renderedLines[0].text)) {
    renderedLines.shift();
  }
  while (
    renderedLines.length > 0 &&
    isBoilerplateFooterOrPageNum(renderedLines[renderedLines.length - 1].text)
  ) {
    renderedLines.pop();
  }

  if (renderedLines.length === 0) return '';

  // Estimate typical line spacing to detect genuine paragraph breaks
  const gaps: number[] = [];
  for (let i = 1; i < renderedLines.length; i++) {
    const dy = renderedLines[i - 1].y - renderedLines[i].y;
    if (dy > 2 && dy < 80) gaps.push(dy);
  }
  gaps.sort((a, b) => a - b);
  const medianGap = gaps.length > 0 ? gaps[Math.floor(gaps.length / 2)] : 15;
  const paragraphGapThreshold = Math.max(medianGap * 1.42, medianGap + 5);

  const output: string[] = [renderedLines[0].text];
  for (let i = 1; i < renderedLines.length; i++) {
    const prev = renderedLines[i - 1];
    const curr = renderedLines[i];
    const dy = prev.y - curr.y;

    if (dy >= paragraphGapThreshold) {
      output.push('');
      output.push(curr.text);
    } else {
      output.push(curr.text);
    }
  }

  return output.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function inferTitle(fullText: string, filename: string): string {
  const lines = fullText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const firstLine = lines[0];
  if (
    firstLine &&
    firstLine.length >= 2 &&
    firstLine.length <= 72 &&
    !/^(INT\.|EXT\.|INT\.\/EXT\.|FADE IN)/i.test(firstLine)
  ) {
    return firstLine;
  }
  return stripExtension(filename) || 'Imported Document';
}

/**
 * Extracts text from a PDF 100% locally in the browser using PDF.js.
 * Never uploads the document to any external server.
 */
export async function extractPdfLocally(
  file: File,
  onProgress?: (message: string) => void
): Promise<LocalPdfExtractResult> {
  onProgress?.('Loading local PDF reader…');
  const pdfjsLib = await loadPdfJs();
  const buffer = await file.arrayBuffer();

  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages;
  const pages: string[] = [];

  try {
    for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
      onProgress?.(`Extracting text from page ${pageNum} of ${pageCount}…`);
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();

      const items: PositionedTextItem[] = [];
      for (const raw of textContent.items) {
        if ('str' in raw && typeof raw.str === 'string') {
          const transform = Array.isArray(raw.transform) ? raw.transform : [1, 0, 0, 1, 0, 0];
          items.push({
            str: raw.str,
            x: Number(transform[4]) || 0,
            y: Number(transform[5]) || 0,
            width: Number(raw.width) || 0,
            height: Math.abs(Number(raw.height) || Number(transform[3]) || 12),
          });
        }
      }

      pages.push(reconstructPageText(items));
    }
  } finally {
    await loadingTask.destroy();
  }

  const fullText = pages.filter((p) => p.trim().length > 0).join('\n\n').trim();
  const isLikelyScanned = fullText.replace(/\s+/g, '').length < Math.max(30, pageCount * 20);

  return {
    pageCount,
    pages,
    fullText,
    suggestedTitle: inferTitle(fullText, file.name),
    isLikelyScanned,
    extractionMethod: 'pdf-text',
  };
}

/**
 * Runs browser-local OCR on an image using Tesseract.js (WebAssembly).
 * The user's image stays strictly on-device and is never uploaded to an external API.
 */
export async function runLocalOcrOnImage(
  file: File,
  onProgress?: (percent: number, status: string) => void
): Promise<string> {
  onProgress?.(5, 'Loading local OCR engine…');
  const { createWorker } = await import('tesseract.js');
  const worker = await createWorker('eng', 1, {
    logger: (msg) => {
      if (typeof msg.progress === 'number') {
        onProgress?.(Math.round(msg.progress * 100), msg.status || 'Reading text locally…');
      }
    },
  });

  try {
    const { data } = await worker.recognize(file);
    return (data.text || '').replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  } finally {
    await worker.terminate();
  }
}

/**
 * Renders scanned/image-only PDF pages to offscreen canvases and runs local Tesseract.js OCR.
 */
export async function runLocalOcrOnPdf(
  file: File,
  onProgress?: (message: string) => void,
  maxPages = 10
): Promise<LocalPdfExtractResult> {
  onProgress?.('Preparing local OCR for scanned PDF…');
  const [pdfjsLib, { createWorker }] = await Promise.all([
    loadPdfJs(),
    import('tesseract.js'),
  ]);

  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages;
  const pagesToProcess = Math.min(pageCount, maxPages);
  const pages: string[] = [];

  const worker = await createWorker('eng', 1);
  try {
    for (let pageNum = 1; pageNum <= pagesToProcess; pageNum++) {
      onProgress?.(`Running local OCR on page ${pageNum} of ${pagesToProcess}…`);
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1.6 });

      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;

      await page.render({ canvas, canvasContext: ctx, viewport }).promise;
      const { data } = await worker.recognize(canvas);
      pages.push((data.text || '').replace(/\r\n/g, '\n').trim());
    }
  } finally {
    await worker.terminate();
    await loadingTask.destroy();
  }

  const fullText = pages.filter((p) => p.length > 0).join('\n\n').trim();
  return {
    pageCount,
    pages,
    fullText,
    suggestedTitle: inferTitle(fullText, file.name),
    isLikelyScanned: false,
    extractionMethod: 'local-ocr',
  };
}

/* ==========================================================================
   Heuristic Screenplay Parser (Always editable before saving)
   ========================================================================== */

const SCENE_HEADING_RE = /^(INT\.\/EXT\.|EXT\.\/INT\.|I\/E\.|INT\.|EXT\.|EST\.)\s*.+/i;
const TRANSITION_RE =
  /^(FADE IN:|FADE OUT\.?|FADE TO BLACK\.?|CUT TO:|SMASH CUT TO:|MATCH CUT TO:|DISSOLVE TO:|IRIS IN:|IRIS OUT:|THE END\.?|[A-Z0-9\s]{2,26}\s+TO:)$/;
const SHOT_RE =
  /^(CLOSE ON|ANGLE ON|WIDE SHOT|MEDIUM SHOT|POV|INSERT|BACK TO SCENE|MONTAGE|SERIES OF SHOTS|SUPER:|TITLE CARD:)/i;

function isLikelyCharacterCue(line: string, nextNonEmpty?: string): boolean {
  const trimmed = line.trim();
  if (!trimmed || trimmed.length > 40) return false;
  if (SCENE_HEADING_RE.test(trimmed) || TRANSITION_RE.test(trimmed) || SHOT_RE.test(trimmed)) {
    return false;
  }
  if (/^\(.*\)$/.test(trimmed)) return false;
  // Strip trailing (V.O.), (O.S.), (CONT'D), (O.C.)
  const base = trimmed.replace(/\s*\((V\.O\.|O\.S\.|O\.C\.|CONT'D|CONTINUED|FILTERED)\)\s*$/i, '').trim();
  if (!base || base.length < 2 || base.length > 32) return false;
  // Must be uppercase letters/numbers/spaces/apostrophes/hyphens/periods
  if (!/^[A-Z][A-Z0-9\s.'-]*$/.test(base)) return false;
  // Avoid mistaking full sentences or headings ending with punctuation
  if (/[?!,:;]$/.test(base)) return false;
  const wordCount = base.split(/\s+/).length;
  if (wordCount > 4) return false;
  // Must have a following dialogue or parenthetical line
  if (!nextNonEmpty) return false;
  if (SCENE_HEADING_RE.test(nextNonEmpty) || TRANSITION_RE.test(nextNonEmpty)) return false;
  return true;
}

/**
 * Converts extracted plain text into structured ScreenplayBlock items.
 * Designed as an editable starting point — users can manually correct any block type or text.
 */
export function parseTextToScreenplayBlocks(
  rawText: string,
  fallbackTitle = 'Imported Screenplay'
): ParsedScreenplayImport {
  const rawLines = rawText.replace(/\r\n/g, '\n').split('\n');
  let title = fallbackTitle;
  let author = '';
  let logline = '';

  // Detect optional cover-page metadata (like exported My Tales screenplay PDFs)
  let startIndex = 0;
  const firstSceneIdx = rawLines.findIndex((line) => SCENE_HEADING_RE.test(line.trim()));
  if (firstSceneIdx > 0 && firstSceneIdx <= 12) {
    const headerLines = rawLines
      .slice(0, firstSceneIdx)
      .map((l) => l.trim())
      .filter(Boolean);

    if (headerLines.length > 0 && !TRANSITION_RE.test(headerLines[0])) {
      title = headerLines[0];
    }
    const byIdx = headerLines.findIndex((l) => /^written by$/i.test(l));
    if (byIdx >= 0 && headerLines[byIdx + 1]) {
      author = headerLines[byIdx + 1];
    } else {
      const inlineBy = headerLines.find((l) => /^written by\s+/i.test(l));
      if (inlineBy) author = inlineBy.replace(/^written by\s+/i, '').trim();
    }
    const loglineLine = headerLines.find((l) => /^logline:/i.test(l));
    if (loglineLine) {
      logline = loglineLine.replace(/^logline:\s*/i, '').trim();
    }
    startIndex = firstSceneIdx;
  }

  const blocks: ScreenplayBlock[] = [];
  let inDialogue = false;

  for (let i = startIndex; i < rawLines.length; i++) {
    const trimmed = rawLines[i].trim();
    if (!trimmed) {
      inDialogue = false;
      continue;
    }

    // Peek at next non-empty line for character-cue detection
    let nextNonEmpty: string | undefined;
    for (let j = i + 1; j < rawLines.length; j++) {
      const candidate = rawLines[j].trim();
      if (candidate) {
        nextNonEmpty = candidate;
        break;
      }
      // A blank line after a potential character cue usually means it's not a cue
      break;
    }

    let type: ScreenplayElementType = 'action';
    let text = trimmed;

    if (SCENE_HEADING_RE.test(trimmed)) {
      type = 'scene_heading';
      text = trimmed.toUpperCase();
      inDialogue = false;
    } else if (TRANSITION_RE.test(trimmed)) {
      type = 'transition';
      text = trimmed.toUpperCase();
      inDialogue = false;
    } else if (SHOT_RE.test(trimmed)) {
      type = 'shot';
      text = trimmed.toUpperCase();
      inDialogue = false;
    } else if (inDialogue && /^\(.*\)$/.test(trimmed)) {
      type = 'parenthetical';
    } else if (isLikelyCharacterCue(trimmed, nextNonEmpty)) {
      type = 'character';
      text = trimmed.toUpperCase();
      inDialogue = true;
    } else if (inDialogue) {
      type = 'dialogue';
    } else {
      type = 'action';
    }

    // Merge consecutive lines of the same action or dialogue paragraph cleanly
    const prev = blocks[blocks.length - 1];
    if (
      prev &&
      prev.type === type &&
      (type === 'action' || type === 'dialogue') &&
      i > startIndex &&
      rawLines[i - 1].trim().length > 0
    ) {
      prev.text = `${prev.text} ${text}`.replace(/\s+/g, ' ').trim();
    } else {
      blocks.push({
        id: createBlockId(),
        type,
        text,
      });
    }
  }

  if (blocks.length === 0) {
    blocks.push(
      { id: createBlockId(), type: 'scene_heading', text: 'INT. LOCATION - DAY' },
      { id: createBlockId(), type: 'action', text: rawText.trim() }
    );
  }

  return {
    title: title || fallbackTitle,
    author,
    logline,
    blocks,
    counts: {
      scenes: blocks.filter((b) => b.type === 'scene_heading').length,
      characters: blocks.filter((b) => b.type === 'character').length,
      dialogue: blocks.filter((b) => b.type === 'dialogue').length,
      transitions: blocks.filter((b) => b.type === 'transition').length,
    },
  };
}

/**
 * Safely converts plain paragraph text to clean HTML for Writing Studio (TipTap).
 */
export function plainTextToRichHtml(text: string): string {
  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const paragraphs = text
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (paragraphs.length === 0) return '<p></p>';
  return paragraphs
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br />')}</p>`)
    .join('');
}
