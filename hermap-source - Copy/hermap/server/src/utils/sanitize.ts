/**
 * Sanitize plain-text user input to mitigate stored XSS and control characters.
 * Preserves Unicode (including Amharic Ethiopic script) while stripping angle brackets/null bytes.
 */
export function sanitizePlainText(input: string): string {
  return input
    .replace(/\0/g, '')
    .replace(/[<>]/g, '')
    .trim();
}

export function safeJsonParseArray(json: string | null | undefined): string[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}
