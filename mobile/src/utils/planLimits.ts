// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01).
import type { LimiteUsoItem, PlanLimitCode, SubscriptionStatus } from '@loopin/api-contracts';

export const PLAN_LIMIT_LABELS: Record<PlanLimitCode, string> = {
  productos_publicados_max: 'Productos publicados',
  compras_mes_max: 'Compras por mes',
  usuarios_staff_max: 'Usuarios del equipo',
  cupones_promocion_activos_max: 'Cupones de promoción activos',
  productos_cumpleanios_max: 'Productos de cumpleaños',
  cupones_puntos_activos_max: 'Cupones de puntos activos',
};

export const FREE_PLAN_CODE = 'loopin_plan_gratis';

export const WARNING_THRESHOLD = 0.8;

export type GateStatus = 'unlimited' | 'not_included' | 'ok' | 'warning' | 'at_limit' | 'exceeded';

export function deriveGateStatus(item: LimiteUsoItem | undefined): GateStatus {
  if (!item) return 'ok';
  if (item.status === 'unlimited') return 'unlimited';
  if (item.status === 'not_allowed') return 'not_included';
  if (item.status === 'at_limit') return 'at_limit';
  if (item.status === 'exceeded') return 'exceeded';

  const max = item.limite_valor;
  const used = item.uso_actual ?? 0;
  if (max != null && max > 0 && used / max >= WARNING_THRESHOLD) {
    return 'warning';
  }

  return 'ok';
}

export interface PlanLimitGateResult {
  canProceed: boolean;
  reason: string | null;
}

export function resolvePlanLimitGate(item: LimiteUsoItem | undefined): PlanLimitGateResult {
  const status = deriveGateStatus(item);
  const label = item ? PLAN_LIMIT_LABELS[item.limite_codigo] : null;

  switch (status) {
    case 'not_included':
      return {
        canProceed: false,
        reason: label ? `Tu plan no incluye ${label.toLowerCase()}.` : 'Tu plan no incluye esta función.',
      };
    case 'at_limit':
    case 'exceeded':
      return {
        canProceed: false,
        reason: label
          ? `Alcanzaste el límite de ${label.toLowerCase()} de tu plan.`
          : 'Alcanzaste el límite de tu plan.',
      };
    case 'warning':
      return {
        canProceed: true,
        reason: label ? `Estás cerca del límite de ${label.toLowerCase()}.` : 'Estás cerca del límite de tu plan.',
      };
    default:
      return { canProceed: true, reason: null };
  }
}

export function formatPlanLimit(value: number | null | undefined): string {
  if (value === null) return 'Ilimitado';
  if (value === undefined) return 'No incluido';
  return String(value);
}

export const SUBSCRIPTION_STATUS_LABELS: Record<SubscriptionStatus, string> = {
  none: 'Sin suscripción',
  pending_checkout: 'Pago pendiente',
  active: 'Activa',
  grace_period: 'En período de gracia',
  payment_failed: 'Pago fallido',
  paused: 'Pausada',
  cancelled: 'Cancelada',
  expired: 'Vencida',
  error: 'Error',
};

export function getSubscriptionPollingInterval(
  status: SubscriptionStatus | null | undefined,
  polling: boolean
): number | false {
  if (!polling) return false;
  if (status === 'pending_checkout' || status === 'grace_period') return 5000;
  return false;
}
