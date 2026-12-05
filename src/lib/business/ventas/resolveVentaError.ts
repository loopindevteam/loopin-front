import { toApiDomainError } from '@/types/api/domain-error';
import { getErrorMessage } from '@/types/api-error';

export const VENTA_ERROR_FALLBACK =
    'No pudimos registrar la venta. Intentá de nuevo en unos minutos.';

/** Campos del formulario de venta que el back puede marcar. */
export type VentaFormField = 'com_nro_ticket';

export interface VentaErrorResolution {
    message: string;
    /** Si viene, el error va en ese campo del formulario y no arriba. */
    field?: VentaFormField;
}

/**
 * Error al registrar una venta. Decide por el código del back; sin código
 * (back anterior a la Fase 3) muestra el texto que mandó.
 */
export function resolveVentaError(error: unknown): VentaErrorResolution {
    const domain = toApiDomainError(error);
    // Un valor que no es `Error` no trae nada para mostrar: queda el texto fijo.
    const message = getErrorMessage(error instanceof Error ? domain : undefined, VENTA_ERROR_FALLBACK);
    if (domain.apiCode === 'TICKET_ALREADY_REGISTERED') {
        return { message, field: 'com_nro_ticket' };
    }
    return { message };
}
