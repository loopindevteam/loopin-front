// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, C-01, C-03).
import { ApiDomainError } from '@loopin/api-client';
import type { PlanLimitCode } from '@loopin/api-contracts';
import { PLAN_LIMIT_LABELS } from './planLimits';

export type PlanLimitMutationContext =
  | 'venta'
  | 'cupon_promocion'
  | 'cupon_puntos'
  | 'staff'
  | 'producto'
  | 'producto_cumpleanios';

export const CONTEXT_LIMIT_CODE: Record<PlanLimitMutationContext, PlanLimitCode> = {
  venta: 'compras_mes_max',
  cupon_promocion: 'cupones_promocion_activos_max',
  cupon_puntos: 'cupones_puntos_activos_max',
  staff: 'usuarios_staff_max',
  producto: 'productos_publicados_max',
  producto_cumpleanios: 'productos_cumpleanios_max',
};

export function resolvePlanLimitMutationMessage(
  error: unknown,
  context: PlanLimitMutationContext
): string | null {
  if (!(error instanceof ApiDomainError)) return null;

  if (error.code === 'PLAN_LIMIT_REACHED' || error.code === 'CONFLICT') {
    const label = PLAN_LIMIT_LABELS[CONTEXT_LIMIT_CODE[context]];
    return `Alcanzaste el límite de ${label.toLowerCase()} de tu plan. Podés ampliarlo desde Configuración > Planes.`;
  }

  if (error.code === 'FEATURE_NOT_INCLUDED' || error.code === 'PLAN_FEATURE_NOT_AVAILABLE') {
    return error.message || 'Tu plan no incluye esta función.';
  }

  return null;
}
