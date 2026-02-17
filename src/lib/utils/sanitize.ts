/**
 * Very lightweight sanitization for free-text inputs.
 * We still rely on React escaping + CSP, and never render raw HTML.
 */
export function sanitizeText(input: string) {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, " ") // control chars
    .replace(/\s+/g, " ")
    .trim();
}

