/**
 * Separate, Unicode-aware Raw & Cleaned transcription formatters.
 *
 * - Raw Transcription: Preserves spoken words, repetitions, and literary phrasing
 *   as faithfully as possible across every script without rewriting.
 * - Cleaned Transcription: Improves spacing, Unicode-safe sentence capitalization,
 *   script-appropriate terminal punctuation, and paragraph breaks on long passages
 *   without rewriting vocabulary or removing intentional literary repetition.
 */

const UNICODE_PUNCT_BEFORE_RE = /\s+([,.;:!?।॥؟،؛。！？、])/g;
const LATIN_PUNCT_AFTER_RE = /([,;:])([^\s"'”’)\]\d])/g;
const SENTENCE_PUNCT_AFTER_RE = /([.!?।॥؟。！？])([^\s"'”’)\]\d.!?])/g;
const TERMINAL_PUNCT_RE = /[.!?…।॥۔؟。！？"”'’]$/;
const DEVANAGARI_RE = /[\u0900-\u097F]/;
const ARABIC_URDU_RE = /[\u0600-\u06FF]/;

export function formatRawTranscription(rawText: string): string {
  return rawText
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function getPreferredFullStop(text: string, language: string): string {
  if (language === 'hindi' || DEVANAGARI_RE.test(text)) {
    return '।';
  }
  if (language === 'urdu' && ARABIC_URDU_RE.test(text)) {
    return '۔';
  }
  return '.';
}

export function formatCleanedTranscription(rawText: string, language = 'english'): string {
  const base = formatRawTranscription(rawText);
  if (!base) return '';

  // 1. Normalize punctuation spacing across Latin, Devanagari, Arabic/Urdu, and CJK scripts
  //    without altering any words, decimal numbers, or intentional repetitions.
  let cleaned = base
    .replace(UNICODE_PUNCT_BEFORE_RE, '$1')
    .replace(LATIN_PUNCT_AFTER_RE, '$1 $2')
    .replace(SENTENCE_PUNCT_AFTER_RE, '$1 $2')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();

  // 2. Unicode-safe sentence capitalization (handles accented Latin letters like é, ñ, ü
  //    while leaving non-cased scripts such as Hindi, Telugu, Tamil, Urdu, Arabic untouched)
  cleaned = cleaned.replace(
    /(^|[.!?…]\s+)(\p{Ll})/gu,
    (_, prefix: string, ch: string) => `${prefix}${ch.toLocaleUpperCase()}`
  );

  // 3. Capitalize standalone English pronoun "i" / contractions only for English or Latin auto-detect
  if (
    language === 'english' ||
    (language === 'auto' && !DEVANAGARI_RE.test(cleaned) && !ARABIC_URDU_RE.test(cleaned))
  ) {
    cleaned = cleaned.replace(/\bi(?=('m|'ve|'ll|'d|\b))/g, 'I');
  }

  // 4. Add script-appropriate closing punctuation only if missing on a multi-word passage
  if (cleaned.split(/\s+/).length >= 3 && !TERMINAL_PUNCT_RE.test(cleaned)) {
    cleaned = `${cleaned}${getPreferredFullStop(cleaned, language)}`;
  }

  // 5. Group longer spoken passages into readable paragraphs (every 4 sentences)
  //    supporting ASCII (.!?), Devanagari (।॥), Arabic/Urdu (؟۔), and CJK (。！？)
  const sentences = cleaned.match(
    /[^.!?।॥۔؟。！？]+[.!?।॥۔؟。！？]+(?:\s|$)|[^.!?।॥۔؟。！？]+$/g
  );
  if (sentences && sentences.length >= 6) {
    const paragraphs: string[] = [];
    for (let i = 0; i < sentences.length; i += 4) {
      paragraphs.push(
        sentences
          .slice(i, i + 4)
          .map((s) => s.trim())
          .join(' ')
      );
    }
    return paragraphs.join('\n\n');
  }

  return cleaned;
}
