import { z } from 'zod';
import { LIMITS, maxLengthMessage } from './limits';

/**
 * Celular o teléfono argentino. Se guarda en 10 dígitos: código de área sin 0
 * y número sin 15. Misma regla que `normalize_phone_ar` del back
 * (`Loopin/src/utils/validators.py`).
 */
export const PHONE_DIGITS = 10;
export const PHONE_INVALID_MESSAGE =
    'Ingresá el número con el código de área, sin el 0 ni el 15: son 10 números. Por ejemplo: 1123456789';
export const PHONE_REQUIRED_MESSAGE = 'Ingresá un número de teléfono';

/**
 * Devuelve los 10 dígitos, '' si está vacío o null si no se puede llevar a 10
 * dígitos. Saca lo que no es dígito, el prefijo 549 o 54 y el 0 del código de
 * área.
 */
export function normalizePhoneAr(value: string | null | undefined): string | null {
    const raw = (value ?? '').trim();
    if (!raw) return '';

    let digits = raw.replace(/\D/g, '');
    for (const prefix of ['549', '54']) {
        if (digits.startsWith(prefix) && digits.length > PHONE_DIGITS) {
            digits = digits.slice(prefix.length);
            break;
        }
    }
    if (digits.startsWith('0')) digits = digits.slice(1);

    return digits.length === PHONE_DIGITS ? digits : null;
}

/** Mensaje de error, o null si el número es válido (o vacío y opcional). */
export function getPhoneError(
    value: string | null | undefined,
    { required = false }: { required?: boolean } = {}
): string | null {
    const normalized = normalizePhoneAr(value);
    if (normalized === '') return required ? PHONE_REQUIRED_MESSAGE : null;
    return normalized === null ? PHONE_INVALID_MESSAGE : null;
}

/**
 * Campo de teléfono para Zod: valida y entrega el número normalizado.
 * `requiredMessage` reemplaza el texto cuando el formulario ya tiene uno propio.
 */
export function phoneField({
    required = false,
    requiredMessage = PHONE_REQUIRED_MESSAGE,
}: { required?: boolean; requiredMessage?: string } = {}) {
    return z
        .string()
        .trim()
        .max(LIMITS.phoneInput, maxLengthMessage('El número', LIMITS.phoneInput))
        .superRefine((value, ctx) => {
            const error = getPhoneError(value, { required });
            if (error) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: error === PHONE_REQUIRED_MESSAGE ? requiredMessage : error,
                });
            }
        })
        .transform((value) => normalizePhoneAr(value) ?? value);
}
