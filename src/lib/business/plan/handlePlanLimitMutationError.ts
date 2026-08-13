import { ApiDomainError, toApiDomainError } from '@/types/api/domain-error';
import { isApiHttpError } from '@/types/api/api-error';
import {
    getPlanLimitLabel,
    PLAN_LIMIT_ERROR_COPY,
    PLAN_UPGRADE_REQUIRED_COPY,
} from './planCopy';
import type { PlanLimitCode } from './constants';

export type PlanLimitMutationContext =
    | 'venta'
    | 'cupon_promocion'
    | 'cupon_puntos'
    | 'staff'
    | 'producto_publicar'
    | 'producto'
    | 'producto_cumpleanos';

export type PlanUpgradeRequiredKind = 'feature' | 'limit';

export interface PlanUpgradeRequiredPrompt {
    kind: PlanUpgradeRequiredKind;
    title: string;
    message: string;
}

const CONTEXT_LIMIT_CODE: Partial<Record<PlanLimitMutationContext, PlanLimitCode>> = {
    venta: 'compras_mes_max',
    cupon_promocion: 'cupones_promocion_activos_max',
    cupon_puntos: 'cupones_puntos_activos_max',
    staff: 'usuarios_staff_max',
    producto_publicar: 'productos_publicados_max',
    producto: 'productos_publicados_max',
    producto_cumpleanos: 'productos_cumpleanios_max',
};

function isPlanLimitDomainCode(code: ApiDomainError['code']): boolean {
    return (
        code === 'PLAN_LIMIT_REACHED' ||
        code === 'CONFLICT' ||
        code === 'FEATURE_NOT_INCLUDED' ||
        code === 'FORBIDDEN'
    );
}

/** Errores de Server Actions suelen llegar sin clase; inferimos por mensaje. */
function inferPlanLimitDomainFromMessage(error: Error): ApiDomainError | null {
    const msg = error.message.toLocaleLowerCase('es');
    if (msg.includes('no esta disponible') || msg.includes('no está disponible')) {
        return new ApiDomainError({
            code: 'FEATURE_NOT_INCLUDED',
            message: error.message,
            status: 403,
            cause: error,
        });
    }
    if (msg.includes('limite') || msg.includes('límite')) {
        return new ApiDomainError({
            code: 'PLAN_LIMIT_REACHED',
            message: error.message,
            status: 409,
            cause: error,
        });
    }
    return null;
}

function normalizePlanLimitError(error: unknown): ApiDomainError | null {
    if (error instanceof ApiDomainError) {
        return isPlanLimitDomainCode(error.code) ? error : null;
    }

    if (isApiHttpError(error)) {
        const domain = toApiDomainError(error);
        return isPlanLimitDomainCode(domain.code) ? domain : null;
    }

    if (error instanceof Error) {
        return inferPlanLimitDomainFromMessage(error);
    }

    return null;
}

export function isPlanLimitMutationError(error: unknown): boolean {
    return normalizePlanLimitError(error) != null;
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

/** Contenido del modal de upgrade; `null` si el error no es de plan. */
export function resolvePlanUpgradeRequiredPrompt(
    error: unknown,
    context: PlanLimitMutationContext
): PlanUpgradeRequiredPrompt | null {
    const domain = normalizePlanLimitError(error);
    if (!domain) return null;

    if (domain.code === 'FEATURE_NOT_INCLUDED' || domain.code === 'FORBIDDEN') {
        return {
            kind: 'feature',
            title: PLAN_UPGRADE_REQUIRED_COPY.title,
            message: PLAN_UPGRADE_REQUIRED_COPY.bodyFeature,
        };
    }

    const limitCode = CONTEXT_LIMIT_CODE[context];
    const label = limitCode ? getPlanLimitLabel(limitCode) : 'tu plan';
    return {
        kind: 'limit',
        title: PLAN_UPGRADE_REQUIRED_COPY.titleLimit,
        message: PLAN_UPGRADE_REQUIRED_COPY.bodyLimit(label),
    };
}
