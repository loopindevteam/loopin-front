/** Parsea `YYYY-MM-DD` a Date local (mediodía evita saltos de TZ). */
export function parseIsoDateLocal(value: string | null | undefined): Date {
  const match = value?.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return new Date();
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

/** Formatea Date local a `YYYY-MM-DD`. */
export function toIsoDateLocal(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Muestra `DD/MM/AAAA` para UI. */
export function formatIsoDateDisplay(value: string | null | undefined): string {
  const match = value?.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return '';
  return `${match[3]}/${match[2]}/${match[1]}`;
}

/** Mañana al mediodía local — mínimo razonable para vigencia futura. */
export function tomorrowLocal(): Date {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(12, 0, 0, 0);
  return d;
}

/** Fecha local + N días como `YYYY-MM-DD` (default vigencia cupones). */
export function isoDateLocalPlusDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(12, 0, 0, 0);
  return toIsoDateLocal(d);
}
