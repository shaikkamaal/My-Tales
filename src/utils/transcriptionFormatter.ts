/**
 * Separate Raw & Cleaned transcription formatters.
 *
 * - Raw Transcription: Preserves spoken words, repetitions, and literary phrasing
 *   as faithfully as possible without rewriting.
 * - Cleaned Transcription: Improves spacing, sentence capitalization, and paragraph
 *   readability without rewriting the author's vocabulary or removing intentional
 *   literary repetition.
 */

export function formatRawTranscription(rawText: string): string {
  return rawText
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

export function formatCleanedTranscription(rawText: string, language = 'english'): string {
  const base = formatRawTranscription(rawText);
  if (!base) return '';

  // Normalize punctuation spacing without changing any words or removing repetitions
  let cleaned = base
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/([,.;:!?])([^\s"'”’)\]])/g, '$1 $2')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // Capitalize first letter of sentences
  cleaned = cleaned.replace(/(^|[.!?]\s+)([a-z])/g, (_, prefix: string, ch: string) => {
    return `${prefix}${ch.toUpperCase()}`;
  });

  // Capitalize standalone English pronoun "i" / "i'm" / "i've" / "i'll" / "i'd"
  if (language === 'english' || language === 'auto') {
    cleaned = cleaned.replace(/\bi(?=('m|'ve|'ll|'d|\b))/g, 'I');
  }

  // Add terminal period if a multi-word passage has no closing punctuation
  if (cleaned.split(/\s+/).length >= 3 && !/[.!?…"”'’]$/.test(cleaned)) {
    cleaned = `${cleaned}.`;
  }

  // Group longer spoken passages into readable paragraphs (every 4 sentences)
  // without altering a single word or removing repetition
  const sentences = cleaned.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g);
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
