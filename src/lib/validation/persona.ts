import { z } from 'zod';
import { getBirthDateError } from './birthDate';
import { getDniError } from './documento';
import { LIMITS, maxLengthMessage } from './limits';

/** Nombre o apellido de una persona: entre 2 y 50 caracteres. */
export function personNameField(label: 'El nombre' | 'El apellido') {
    return z
        .string()
        .trim()
        .min(2, `${label} debe tener al menos 2 caracteres`)
        .max(LIMITS.personName, maxLengthMessage(label, LIMITS.personName));
}

function fieldFromError(getError: (value: string) => string | null) {
    return z.string().superRefine((value, ctx) => {
        const message = getError(value);
        if (message) ctx.addIssue({ code: z.ZodIssueCode.custom, message });
    });
}

/** DNI del cliente: 7 u 8 números. */
export const dniField = () => fieldFromError(getDniError);

/** Fecha de nacimiento `YYYY-MM-DD`: no posterior a hoy y de hasta 130 años. */
export const birthDateField = () => fieldFromError((value) => getBirthDateError(value));
