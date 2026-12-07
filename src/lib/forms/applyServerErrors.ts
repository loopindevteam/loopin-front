import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { isApiHttpError } from '@/types/api/api-error';
import type { ApiFieldErrors } from '@/types/api/domain-error';

/**
 * Campo del back -> campo del formulario. La clave puede ser la ruta completa
 * que manda el back (`sucursal.suc_dir`) o solo el último tramo (`suc_dir`);
 * gana la ruta completa.
 */
export type ServerFieldMap<TField extends string = string> = Readonly<Record<string, TField>>;

export interface ServerFieldError<TField extends string = string> {
    field: TField;
    message: string;
}

interface RawFieldError {
    campo: string;
    detail: string;
}

function fromApiFieldErrors(fieldErrors: ApiFieldErrors | undefined): RawFieldError[] {
    const byField = fieldErrors?.fieldErrors ?? {};
    return Object.entries(byField).flatMap(([campo, details]) =>
        (details ?? []).filter(Boolean).map((detail) => ({ campo, detail }))
    );
}

/**
 * Errores por campo de un error de la API, en cualquiera de sus formas:
 * `ApiHttpError` (cliente HTTP), `ApiDomainError` o el `error` de un
 * `ActionResult`. Un error sin status (por ejemplo, una respuesta que no
 * cumple el schema) no trae datos del formulario.
 */
function readRawFieldErrors(error: unknown): RawFieldError[] {
    if (isApiHttpError(error)) return error.fieldErrors;
    if (!error || typeof error !== 'object') return [];
    const candidate = error as { status?: unknown; fieldErrors?: unknown };
    if (typeof candidate.status !== 'number') return [];
    return fromApiFieldErrors(candidate.fieldErrors as ApiFieldErrors | undefined);
}

/**
 * Traduce los campos rechazados por el back a campos del formulario. Ignora
 * los que no están en el mapa y repite cada campo una sola vez (el primer
 * mensaje).
 */
export function mapServerFieldErrors<TField extends string>(
    error: unknown,
    fieldMap: ServerFieldMap<TField>
): ServerFieldError<TField>[] {
    const seen = new Set<TField>();
    const result: ServerFieldError<TField>[] = [];
    for (const { campo, detail } of readRawFieldErrors(error)) {
        const field = resolveField(campo, fieldMap);
        if (!field || seen.has(field)) continue;
        seen.add(field);
        result.push({ field, message: detail });
    }
    return result;
}

function resolveField<TField extends string>(
    campo: string,
    fieldMap: ServerFieldMap<TField>
): TField | undefined {
    return fieldMap[campo] ?? fieldMap[campo.split('.').pop() ?? ''];
}

/**
 * `true` si el error trae campos y todos están en el mapa: el formulario
 * muestra todo el motivo. Con un campo fuera del mapa hace falta el toast,
 * para que ese motivo no se pierda.
 */
export function isFullyMarked(error: unknown, fieldMap: ServerFieldMap): boolean {
    const raw = readRawFieldErrors(error);
    return raw.length > 0 && raw.every(({ campo }) => Boolean(resolveField(campo, fieldMap)));
}

/** Mensaje del primer campo del mapa que rechazó el back (formularios sin react-hook-form). */
export function serverFieldMessage(error: unknown, fieldMap: ServerFieldMap): string | null {
    return mapServerFieldErrors(error, fieldMap)[0]?.message ?? null;
}

/**
 * Marca en el formulario los campos que rechazó el back (`type: 'server'`) y
 * enfoca el primero. Devuelve `isFullyMarked`: si es `true`, el formulario ya
 * dice qué corregir y no hace falta el toast con el mensaje.
 *
 * El mapa solo debe tener los campos que están en pantalla: un campo marcado
 * que no se ve deja al usuario sin el motivo.
 */
export function applyServerErrors<TValues extends FieldValues>(
    error: unknown,
    setError: UseFormSetError<TValues>,
    fieldMap: ServerFieldMap<Path<TValues>>
): boolean {
    const errors = mapServerFieldErrors(error, fieldMap);
    errors.forEach(({ field, message }, index) => {
        setError(field, { type: 'server', message }, { shouldFocus: index === 0 });
    });
    return isFullyMarked(error, fieldMap);
}
