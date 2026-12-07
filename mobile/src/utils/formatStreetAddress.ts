/**
 * Keeps street + number only — strips postal codes, city/province tails.
 * Examples:
 *  "Av. Colón 1234, Córdoba, X5000" → "Av. Colón 1234"
 *  "San Martín 500 (5000)" → "San Martín 500"
 */
export function formatStreetAddress(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;

  // Prefer content before first comma (often "calle nro, ciudad, prov, CP")
  let value = trimmed.split(',')[0]?.trim() ?? trimmed;
  // Prefer content before " - " city separators
  value = value.split(/\s+-\s+/)[0]?.trim() ?? value;

  value = value
    // Drop parenthetical postal / notes: "(5000)", "(CPA …)"
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    // Drop explicit CP / CPA tokens
    .replace(/\b(?:C\.?\s*P\.?|CPA)\s*:?\s*[A-Z]?\d{4}[A-Z]{0,3}\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return value || null;
}
