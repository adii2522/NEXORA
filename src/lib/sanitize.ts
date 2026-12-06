const CONTROL_CHARS_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const SCRIPT_STYLE_TAG_REGEX = /<(script|style|iframe|object|embed)\b[^>]*>[\s\S]*?<\/\1>/gi;
const HTML_TAG_REGEX = /<\/?[a-z][^>]*>/gi;
const UNSAFE_PROTOCOL_REGEX = /(?:javascript|vbscript|data):/gi;
const EVENT_HANDLER_REGEX = /\bon[a-z]+\s*=/gi;

/**
 * Strips potentially dangerous HTML tags, event handlers, and scriptable URI schemes,
 * returning clean plain text safe for storage and rendering.
 */
export function sanitizePlainText(input: string, maxLength = 500): string {
  const withoutDangerousBlocks = input
    .replace(CONTROL_CHARS_REGEX, "")
    .replace(SCRIPT_STYLE_TAG_REGEX, " ")
    .replace(HTML_TAG_REGEX, " ")
    .replace(UNSAFE_PROTOCOL_REGEX, "")
    .replace(EVENT_HANDLER_REGEX, "");

  return withoutDangerousBlocks.replace(/\s+/g, " ").trim().slice(0, maxLength);
}

/**
 * Checks whether raw user text contains active injection patterns before sanitization.
 */
export function containsUnsafeMarkup(input: string): boolean {
  return (
    /<\s*script/i.test(input) ||
    /<\s*iframe/i.test(input) ||
    /(?:javascript|vbscript):/i.test(input) ||
    /\bon(?:error|load|click|mouseover|focus)\s*=/i.test(input)
  );
}

/**
 * Normalizes a tag or slug token into safe alphanumeric/hyphen/space characters.
 */
export function sanitizeTag(input: string): string {
  return sanitizePlainText(input, 32)
    .replace(/[^a-zA-Z0-9\s\-+./]/g, "")
    .trim();
}
