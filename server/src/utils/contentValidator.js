// Rejects empty, near-empty, or garbage extractions (e.g. from a scanned/
// image-only PDF, or a corrupted file) before we waste a Gemini call on it.
const MIN_WORDS = 50;
const MIN_ALPHA_RATIO = 0.6; // guards against binary noise slipping through

export const validateExtractedContent = (text) => {
  if (!text || !text.trim()) {
    return { valid: false, reason: "No readable text was found in this file." };
  }

  const cleaned = text.trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length < MIN_WORDS) {
    return {
      valid: false,
      reason: `This document only has ${words.length} readable words — not enough to build a meaningful quiz. It may be scanned images, a mostly-empty file, or an unsupported layout.`,
    };
  }

  const alphaChars = (cleaned.match(/[a-zA-Z0-9]/g) || []).length;
  const alphaRatio = alphaChars / cleaned.length;
  if (alphaRatio < MIN_ALPHA_RATIO) {
    return {
      valid: false,
      reason: "The extracted content looks corrupted or unreadable. Please try a different file.",
    };
  }

  return { valid: true };
};