/**
 * Fecha de nacimiento: no posterior a hoy y de hasta 130 años. Misma regla que
 * `validate_birth_date` del back (`Loopin/src/utils/validators.py`).
 */
export const MAX_AGE_YEARS = 130;
export const BIRTH_DATE_REQUIRED_MESSAGE = 'Ingresá tu fecha de nacimiento';
export const BIRTH_DATE_INVALID_MESSAGE = 'Ingresá una fecha válida';
export const BIRTH_DATE_FUTURE_MESSAGE = 'La fecha de nacimiento no puede ser posterior a hoy';
export const BIRTH_DATE_TOO_OLD_MESSAGE = `Revisá la fecha de nacimiento: no puede ser de hace más de ${MAX_AGE_YEARS} años`;

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function toIsoDate(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
}

/** Mensaje de error para una fecha `YYYY-MM-DD`, o null si es válida. */
export function getBirthDateError(value: string | null | undefined, today: Date = new Date()): string | null {
    const raw = (value ?? '').trim();
    if (!raw) return BIRTH_DATE_REQUIRED_MESSAGE;

    const match = ISO_DATE.exec(raw);
    if (!match) return BIRTH_DATE_INVALID_MESSAGE;
    const [, year, month, day] = match.map(Number);
    const parsed = new Date(year, month - 1, day);
    if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) {
        return BIRTH_DATE_INVALID_MESSAGE;
    }

    // Las fechas ISO se comparan como texto.
    if (raw > toIsoDate(today)) return BIRTH_DATE_FUTURE_MESSAGE;
    const oldest = new Date(today.getFullYear() - MAX_AGE_YEARS, today.getMonth(), today.getDate());
    // 29 de febrero en un año no bisiesto: el back toma el 28.
    if (oldest.getMonth() !== today.getMonth()) oldest.setDate(0);
    if (raw < toIsoDate(oldest)) return BIRTH_DATE_TOO_OLD_MESSAGE;
    return null;
}
