import { ApiDomainError, toApiDomainError } from '@/types/api/domain-error';
import { isApiHttpError } from '@/types/api/api-error';
import {
    getPlanLimitLabel,
    PLAN_LIMIT_ERROR_COPY,
    PLAN_UPGRADE_REQUIRED_COPY,
} from './planCopy';
import { PLAN_LIMIT_CODES, type PlanLimitCode } from './constants';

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

const PLAN_API_CODES = new Set(['PLAN_LIMIT_REACHED', 'PLAN_FEATURE_NOT_AVAILABLE']);

/**
 * Solo los códigos de plan abren el modal de upgrade: un 409 o 403 con otro
 * código (datos que cambiaron, sin permisos) no.
 */
function isPlanLimitDomainError(error: ApiDomainError): boolean {
    return error.apiCode != null && PLAN_API_CODES.has(error.apiCode);
}

function isPlanLimitCode(value: unknown): value is PlanLimitCode {
    return (PLAN_LIMIT_CODES as readonly unknown[]).includes(value);
}

/** Etiqueta del límite: la que informa el back en `params` o la del contexto. */
function limitLabelFor(domain: ApiDomainError, context: PlanLimitMutationContext): string {
    const fromBack = domain.params?.limite_codigo;
    const limitCode = isPlanLimitCode(fromBack) ? fromBack : CONTEXT_LIMIT_CODE[context];
    return limitCode ? getPlanLimitLabel(limitCode) : 'tu plan';
}

function normalizePlanLimitError(error: unknown): ApiDomainError | null {
    if (error instanceof ApiDomainError) {
        return isPlanLimitDomainError(error) ? error : null;
    }

    if (isApiHttpError(error)) {
        const domain = toApiDomainError(error);
        return isPlanLimitDomainError(domain) ? domain : null;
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

    if (domain.code === 'FEATURE_NOT_INCLUDED') {
        return domain.message;
    }

    return PLAN_LIMIT_ERROR_COPY.reached(limitLabelFor(domain, context));
}

/** Contenido del modal de upgrade; `null` si el error no es de plan. */
export function resolvePlanUpgradeRequiredPrompt(
    error: unknown,
    context: PlanLimitMutationContext
): PlanUpgradeRequiredPrompt | null {
    const domain = normalizePlanLimitError(error);
    if (!domain) return null;

    if (domain.code === 'FEATURE_NOT_INCLUDED') {
        return {
            kind: 'feature',
            title: PLAN_UPGRADE_REQUIRED_COPY.title,
            message: PLAN_UPGRADE_REQUIRED_COPY.bodyFeature,
        };
    }

    return {
        kind: 'limit',
        title: PLAN_UPGRADE_REQUIRED_COPY.titleLimit,
        message: PLAN_UPGRADE_REQUIRED_COPY.bodyLimit(limitLabelFor(domain, context)),
    };
}
