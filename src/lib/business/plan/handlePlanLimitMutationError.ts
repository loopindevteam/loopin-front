import { ApiDomainError, toApiDomainError } from '@/types/api/domain-error';
import { isApiHttpError } from '@/types/api/api-error';
import { getPlanLimitLabel, PLAN_LIMIT_ERROR_COPY } from './planCopy';
import type { PlanLimitCode } from './constants';

export type PlanLimitMutationContext =
    | 'venta'
    | 'cupon_promocion'
    | 'cupon_puntos'
    | 'cupon_cumpleanos'
    | 'staff'
    | 'producto_publicar'
    | 'producto';

const CONTEXT_LIMIT_CODE: Partial<Record<PlanLimitMutationContext, PlanLimitCode>> = {
    venta: 'compras_mes_max',
    cupon_promocion: 'cupones_promocion_activos_max',
    cupon_puntos: 'cupones_puntos_activos_max',
    cupon_cumpleanos: 'cupones_cumpleanios_activos_max',
    staff: 'usuarios_staff_max',
    producto_publicar: 'productos_publicados_max',
    producto: 'productos_publicados_max',
};

function normalizePlanLimitError(error: unknown): ApiDomainError | null {
    const domain =
        error instanceof ApiDomainError ? error : isApiHttpError(error) ? toApiDomainError(error) : null;

    if (!domain) return null;
    if (!isPlanLimitMutationError(domain)) return null;
    return domain;
}

export function isPlanLimitMutationError(error: unknown): boolean {
    const domain = error instanceof ApiDomainError ? error : null;
    if (!domain) return false;
    return (
        domain.code === 'PLAN_LIMIT_REACHED' ||
        domain.code === 'CONFLICT' ||
        domain.code === 'FEATURE_NOT_INCLUDED'
    );
}

export function resolvePlanLimitMutationMessage(
    error: unknown,
    context: PlanLimitMutationContext
): string | null {
    const domain = normalizePlanLimitError(error);
    if (!domain) return null;

    if (domain.code === 'FEATURE_NOT_INCLUDED' || domain.code === 'FORBIDDEN') {
        return domain.message;
    }

    const limitCode = CONTEXT_LIMIT_CODE[context];
    const label = limitCode ? getPlanLimitLabel(limitCode) : 'tu plan';
    return PLAN_LIMIT_ERROR_COPY.reached(label);
}
