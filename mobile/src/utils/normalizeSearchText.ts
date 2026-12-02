/**
 * Normaliza texto para búsquedas: minúsculas, sin tildes ni diacríticos.
 */
export function normalizeSearchText(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}
