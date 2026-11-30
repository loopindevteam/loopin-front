import { resolvePlanLimitMutationMessage } from '@/lib/business/plan/handlePlanLimitMutationError';
import { ApiDomainError } from '@/types/api/domain-error';
import { STAFF_LIST_COPY } from './staffListConstants';

/** Mensaje del toast cuando falla activar o desactivar a un usuario del equipo. */
export function resolveStaffStatusError(error: unknown, activating: boolean): string {
    if (error instanceof ApiDomainError) {
        // Solo `CHANGE_SYNC_PENDING` dice que el cambio se guardó y falta
        // sincronizar. Otro 502/503 (por ejemplo, la sesión que no se pudo
        // verificar) no escribió nada: se muestra el mensaje del back.
        if (error.apiCode === 'CHANGE_SYNC_PENDING') {
            return STAFF_LIST_COPY.syncRetry;
        }
        if (error.status === 409) {
            if (activating) {
                return resolvePlanLimitMutationMessage(error, 'staff') ?? error.message;
            }
            return error.message || STAFF_LIST_COPY.lastEncargado;
        }
        return error.message;
    }
    if (error instanceof Error) return error.message;
    return 'No se pudo actualizar el usuario';
}
