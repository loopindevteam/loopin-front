import { z } from 'zod';
import { ApiDomainError } from '@/types/api/domain-error';

export function parseContract<Schema extends z.ZodTypeAny>(
    schema: Schema,
    value: unknown,
    context: string
): z.output<Schema> {
    const result = schema.safeParse(value);
    if (result.success) return result.data;

    throw ApiDomainError.invalidResponse(context, result.error.flatten(), value);
}

export const apiMessageSchema = z.object({
    mensaje: z.string(),
}).strict();

export const nullableDateTimeSchema = z.string().nullable();

export const moneySchema = z.union([
    z.number().finite().nonnegative(),
    z.string().trim().regex(/^\d+(?:\.\d+)?$/),
]).transform((value) => Number(value));
