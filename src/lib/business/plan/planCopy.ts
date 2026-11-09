import type { PlanLimitCode } from './constants';

export const PLAN_LIMIT_LABELS: Record<PlanLimitCode, string> = {
    productos_publicados_max: 'Productos publicados',
    compras_mes_max: 'Ventas por mes',
    usuarios_staff_max: 'Usuarios del equipo',
    cupones_promocion_activos_max: 'Cupones promocionales',
    productos_cumpleanios_max: 'Producto de cumpleaños',
    cupones_puntos_activos_max: 'Cupones de puntos',
};

export const PLAN_CTA = {
    current: 'Plan actual',
    included: 'Plan incluido',
    subscribe: 'Suscribite',
    /** Plan de una suscripción cancelada que todavía tiene días pagados. */
    resubscribe: 'Volver a contratar',
    comingSoon: 'Próximamente',
    pendingPayment: 'Pago pendiente',
    /** Plan de una suscripción pausada que ya no es el plan con el que opera. */
    paused: 'Pausada',
    unavailable: 'No disponible',
    /** Otro plan pago con suscripción activa: no hay upgrade automático aún. */
    upgrade: 'Actualizar',
    viewPlans: 'Ver todos los planes',
    configureBirthday: 'Configurar',
} as const;

export const PLAN_PRICE = {
    free: 'Gratis',
} as const;

export const PLAN_BILLING_HINT = {
    free: 'Sin tarjeta requerida',
    paid: 'Facturación mensual',
} as const;

export const PLAN_STATUS = {
    freeIncluded: 'Plan incluido',
    activeSubscription: 'Suscripción activa',
    notCompliant: 'Límites excedidos',
    suspended: 'Comercio suspendido en listados públicos',
    activeHeading: 'Plan activo',
    upgradeHeading: 'Actualizá tu plan',
} as const;

export const PLAN_UI = {
    featuresHeading: 'Qué incluye',
} as const;

export const PLAN_PROMPTS = {
    freeUpgradeBadge: 'PLAN GRATIS',
    freeUpgradeTitle: 'Plan Gratis',
    freeUpgradeBody: 'Estás en el plan incluido. Descubrí planes para actualizar y hacer crecer tu negocio.',
    paidPlanBody: (planName: string) =>
        `Estás en ${planName}. Podés ver otros planes o actualizar cuando quieras.`,
    suspendedTitle: 'Tu comercio no aparece en listados públicos',
    suspendedBody: 'Superaste los límites de tu plan. Cambiá de plan o ajustá tu consumo.',
    exceededTitle: 'Tenés límites excedidos',
    mpFooter: 'Los pagos se procesan con Mercado Pago',
    birthdayMissingTitle: 'Falta el producto de cumpleaños',
    birthdayMissingBody:
        'Configurá el cupón de cumpleaños para tu sucursal.',
} as const;

export function getPlanStripBadge(planName: string): string {
    return planName.trim().toUpperCase() || 'PLAN';
}

export const PLAN_LIMIT_ERROR_COPY = {
    reached: (limitLabel: string) =>
        `Alcanzaste el límite de ${limitLabel} de tu plan. Revisá tus planes para ampliar el cupo.`,
    refreshLimits: 'Actualizar límites',
    refreshLimitsSuccess: 'Límites actualizados.',
    refreshLimitsError: 'No pudimos actualizar los límites.',
    usageHeading: 'Tu consumo',
    remaining: (count: number) => `Te quedan ${count}`,
    unlimited: 'Ilimitado',
    notIncluded: 'No incluido en tu plan',
    noData: 'Sin datos',
} as const;

/** Modal apilado cuando una mutación choca con el plan (feature / límite). */
export const PLAN_UPGRADE_REQUIRED_COPY = {
    title: 'No incluido en tu plan',
    titleLimit: 'Límite de tu plan',
    bodyFeature:
        'Esta funcionalidad no está disponible en tu plan actual. Actualizá tu plan para desbloquearla y seguir creciendo.',
    bodyLimit: (limitLabel: string) =>
        `Alcanzaste el límite de ${limitLabel.toLowerCase()}. Actualizá tu plan para ampliar el cupo y continuar.`,
    back: 'Volver',
    upgrade: 'Ver planes',
} as const;

export function getPlanLimitLabel(code: PlanLimitCode): string {
    return PLAN_LIMIT_LABELS[code];
}
