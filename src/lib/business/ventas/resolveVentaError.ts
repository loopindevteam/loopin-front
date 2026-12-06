import { toApiDomainError } from '@/types/api/domain-error';
import { getErrorMessage } from '@/types/api-error';
import {
    isFullyMarked,
    mapServerFieldErrors,
    type ServerFieldError,
} from '@/lib/forms/applyServerErrors';

export const VENTA_ERROR_FALLBACK =
    'No pudimos registrar la venta. Intentá de nuevo en unos minutos.';

/** Campos del formulario de venta que el back puede marcar. */
export type VentaFormField = 'com_nro_ticket' | 'com_monto';

const VENTA_SERVER_FIELDS = {
    com_nro_ticket: 'com_nro_ticket',
    com_monto: 'com_monto',
} as const;

export interface VentaErrorResolution {
    message: string;
    /** Si trae campos, el error va en el formulario y no arriba. */
    fields: ServerFieldError<VentaFormField>[];
    /** `true` si los campos cubren todo el motivo: no hace falta el toast. */
    fullyMarked: boolean;
}

/**
 * Error al registrar una venta. Decide por el código y los campos del back;
 * sin código (back anterior a la Fase 3) muestra el texto que mandó.
 */
export function resolveVentaError(error: unknown): VentaErrorResolution {
    const domain = toApiDomainError(error);
    // Un valor que no es `Error` no trae nada para mostrar: queda el texto fijo.
    const message = getErrorMessage(error instanceof Error ? domain : undefined, VENTA_ERROR_FALLBACK);
    const fields = mapServerFieldErrors(domain, VENTA_SERVER_FIELDS);
    if (fields.length === 0 && domain.apiCode === 'TICKET_ALREADY_REGISTERED') {
        return { message, fields: [{ field: 'com_nro_ticket', message }], fullyMarked: true };
    }
    return { message, fields, fullyMarked: isFullyMarked(domain, VENTA_SERVER_FIELDS) };
}
