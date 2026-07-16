import { formatFriendlyDate } from './formatFriendlyDate';

/**
 * Parses API date strings (ISO, YYYY-MM-DD) into friendly es-AR labels.
 */
export function formatApiDateFriendly(value: string | null | undefined): string | null {
  const normalized = value?.trim();
  if (!normalized) return null;

  const dateOnly = normalized.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (dateOnly) {
    const [, year, month, day] = dateOnly;
    return formatFriendlyDate(new Date(Number(year), Number(month) - 1, Number(day)));
  }

  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return normalized;

  return formatFriendlyDate(parsed);
}

/** Prefix for offer cards: "Hasta el lunes 5 de mayo" */
export function formatOfferExpiryLabel(value: string | null | undefined): string {
  const friendly = formatApiDateFriendly(value);
  if (!friendly || friendly === 'Sin fecha') return 'Disponible ahora';
  return `Hasta el ${friendly}`;
}
