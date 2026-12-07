export const EMPTY_HISTORY_MESSAGE = 'No se encontraron registros';

/** Always use the standardized empty copy (ignore API message wording). */
export function getHistoryEmptyLabel(_apiMessage?: string | null): string {
  return EMPTY_HISTORY_MESSAGE;
}
