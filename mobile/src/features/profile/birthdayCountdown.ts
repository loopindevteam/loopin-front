export type BirthdayCountdown =
  | { status: 'missing' }
  | { status: 'today'; label: string }
  | {
      status: 'countdown';
      days: number;
      hours: number;
      minutes: number;
      seconds: number;
      nextDateLabel: string;
      headline: string;
      detail: string;
    };

const DISPLAY_DATE = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})/;

export function getBirthdayCountdown(
  birthDate: string | null | undefined,
  now: Date = new Date()
): BirthdayCountdown {
  const parts = parseBirthDateParts(birthDate);
  if (!parts) return { status: 'missing' };

  const next = nextBirthdayDate(parts.month, parts.day, now);
  const ms = next.getTime() - now.getTime();

  if (ms <= 0 || isSameCalendarDay(next, now)) {
    return { status: 'today', label: '¡Hoy es tu día!' };
  }

  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3_600);
  const minutes = Math.floor((totalSeconds % 3_600) / 60);
  const seconds = totalSeconds % 60;
  const nextDateLabel = formatDayMonth(parts.day, parts.month);

  return {
    status: 'countdown',
    days,
    hours,
    minutes,
    seconds,
    nextDateLabel,
    headline: formatCountdownHeadline(days, hours, minutes, seconds),
    detail: `Tu regalo se desbloquea el ${nextDateLabel}`,
  };
}

function parseBirthDateParts(value: string | null | undefined) {
  const normalized = value?.trim();
  if (!normalized) return null;

  const display = DISPLAY_DATE.exec(normalized);
  if (display) {
    return {
      day: Number(display[1]),
      month: Number(display[2]),
    };
  }

  const iso = ISO_DATE.exec(normalized);
  if (iso) {
    return {
      day: Number(iso[3]),
      month: Number(iso[2]),
    };
  }

  return null;
}

function nextBirthdayDate(month: number, day: number, now: Date) {
  const year = now.getFullYear();
  const thisYear = localDateAt(year, month, day);
  if (isSameCalendarDay(thisYear, now) || thisYear.getTime() > now.getTime()) {
    return thisYear;
  }
  return localDateAt(year + 1, month, day);
}

function localDateAt(year: number, month: number, day: number) {
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

function isSameCalendarDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatDayMonth(day: number, month: number) {
  return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}`;
}

function formatCountdownHeadline(days: number, hours: number, minutes: number, seconds: number) {
  if (days > 1) return `Faltan ${days} días`;
  if (days === 1) return `Falta 1 día ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  return `Faltan ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
