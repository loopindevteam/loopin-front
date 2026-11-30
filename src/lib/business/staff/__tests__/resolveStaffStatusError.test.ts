import { ApiDomainError } from '@/types/api/domain-error';
import { resolveStaffStatusError } from '../resolveStaffStatusError';
import { STAFF_LIST_COPY } from '../staffListConstants';

describe('resolveStaffStatusError', () => {
    it('asks to retry only when the change was saved and the sync is pending', () => {
        const error = new ApiDomainError({
            code: 'UNKNOWN',
            message: 'Guardamos el cambio, pero puede tardar unos minutos en aplicarse.',
            status: 503,
            apiCode: 'CHANGE_SYNC_PENDING',
        });

        expect(resolveStaffStatusError(error, false)).toBe(STAFF_LIST_COPY.syncRetry);
    });

    it('shows the back message for a 503 that did not save anything', () => {
        const error = new ApiDomainError({
            code: 'UNKNOWN',
            message: 'El servicio no está disponible en este momento.',
            status: 503,
            apiCode: 'SERVICE_UNAVAILABLE',
        });

        expect(resolveStaffStatusError(error, true)).toBe(
            'El servicio no está disponible en este momento.'
        );
    });

    it('shows the back message for a 502 without code (back before the error contract)', () => {
        const error = new ApiDomainError({
            code: 'PAYMENT_PROVIDER_ERROR',
            message: 'Guardamos el cambio, pero el acceso del usuario puede tardar unos minutos.',
            status: 502,
        });

        expect(resolveStaffStatusError(error, false)).toBe(
            'Guardamos el cambio, pero el acceso del usuario puede tardar unos minutos.'
        );
    });

    it('keeps the plan limit message when activating', () => {
        const error = new ApiDomainError({
            code: 'PLAN_LIMIT_REACHED',
            message: 'Alcanzaste el límite de tu plan.',
            status: 409,
            apiCode: 'PLAN_LIMIT_REACHED',
        });

        expect(resolveStaffStatusError(error, true)).toContain('Usuarios del equipo');
    });
});
