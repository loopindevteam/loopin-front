import toast from 'react-hot-toast';
import { getErrorMessage } from '@/types/api-error';

const ERROR_TOAST_DURATION_MS = 6000;

/**
 * Mensaje para el usuario de cualquier error: un `Error` (incluido
 * `ApiHttpError`, que ya trae el `detail` del back), un texto o el `error` de
 * un `ActionResult` (`{ message }`). Los textos internos conocidos (red,
 * timeout, digests de Next) se reemplazan: sin conexión da el mensaje de
 * conexión y el resto, `fallback`.
 */
export function errorMessageOf(error: unknown, fallback: string): string {
    if (error && typeof error === 'object' && !(error instanceof Error)) {
        const message = (error as { message?: unknown }).message;
        if (typeof message === 'string') return getErrorMessage(message, fallback);
    }
    return getErrorMessage(error, fallback);
}

export interface NotifyErrorOptions {
    /** Reemplaza un toast existente (por ejemplo, el de "Guardando..."). */
    id?: string;
    duration?: number;
}

/**
 * Toast de error con el motivo real. `fallback` dice qué no se pudo hacer
 * ("No pudimos actualizar la tabla. Intentá de nuevo.") y se usa solo si el
 * error no trae un mensaje legible (sin conexión, sesión vencida y errores
 * del back ya traen el suyo). Devuelve el mensaje mostrado.
 */
export function notifyError(
    error: unknown,
    fallback: string,
    options: NotifyErrorOptions = {}
): string {
    const message = errorMessageOf(error, fallback);
    toast.error(message, {
        id: options.id,
        duration: options.duration ?? ERROR_TOAST_DURATION_MS,
    });
    return message;
}
