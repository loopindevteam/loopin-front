const INVALID_IMAGE_URLS = new Set(['URL', 'url', 'NULL', 'null', '', '#', 'undefined', 'placeholder']);

/** URL remota usable en Image; descarta placeholders y valores no-http. */
export function normalizeImageUrl(value?: string | null): string | null {
  const normalized = value?.trim() ?? '';
  if (!normalized || INVALID_IMAGE_URLS.has(normalized)) return null;
  if (!/^https?:\/\//i.test(normalized)) return null;
  return normalized;
}

export function isValidImageUrl(value?: string | null): boolean {
  return normalizeImageUrl(value) != null;
}
