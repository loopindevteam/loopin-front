const WEEKDAYS = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
] as const;

const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

export { MONTHS, WEEKDAYS };

type FormatFriendlyDateOptions = {
  /** Include hour:minute when the source has a meaningful time. Default false. */
  includeTime?: boolean;
};

/**
 * Formats day/month as "9 de agosto" (no weekday, no zero-pad).
 */
export function formatDayMonthFriendly(day: number, month: number): string {
  const monthName = MONTHS[month - 1];
  if (!monthName || day < 1 || day > 31) return `${day}/${month}`;
  return `${day} de ${monthName}`;
}

/**
 * Formats a date as "lunes 5 de mayo" (es-AR friendly).
 * Optionally appends time as " · 15:30".
 */
export function formatFriendlyDate(
  value: string | Date | null | undefined,
  options: FormatFriendlyDateOptions = {}
): string {
  const { includeTime = false } = options;

  if (value == null || value === '') return 'Sin fecha';

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return 'Sin fecha';

  const weekday = WEEKDAYS[date.getDay()];
  const day = date.getDate();
  const month = MONTHS[date.getMonth()];
  const base = `${weekday} ${day} de ${month}`;

  if (!includeTime) return base;

  const hours = date.getHours();
  const minutes = date.getMinutes();
  const hasTime = hours !== 0 || minutes !== 0 || date.getSeconds() !== 0;
  if (!hasTime) return base;

  const time = new Intl.DateTimeFormat('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);

  return `${base} · ${time}`;
}
