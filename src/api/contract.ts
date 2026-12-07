import { z } from 'zod';
import { ApiDomainError } from '@/types/api/domain-error';
import { logger } from '@/utils/logger';

export function parseContract<Schema extends z.ZodTypeAny>(
    schema: Schema,
    value: unknown,
    context: string
): z.output<Schema> {
    const result = schema.safeParse(value);
    if (result.success) return result.data;

    const fieldErrors = result.error.flatten();
    // La ruta no va en el mensaje (lo puede ver el usuario): queda en el log.
    logger.error(`Respuesta de la API fuera de contrato: ${context}`, fieldErrors, { category: 'api' });
    throw ApiDomainError.invalidResponse(context, fieldErrors, value);
}

export const apiMessageSchema = z.object({
    mensaje: z.string(),
}).strict();

export const nullableDateTimeSchema = z.string().nullable();

export const moneySchema = z.union([
    z.number().finite().nonnegative(),
    z.string().trim().regex(/^\d+(?:\.\d+)?$/),
]).transform((value) => Number(value));
