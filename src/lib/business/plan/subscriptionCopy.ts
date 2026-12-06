import type { PendingPlanChange, SubscriptionStatus } from '@/types/domain/billing';

export const SUBSCRIPTION_ACTIONS = {
    sync: 'Actualizar estado',
    syncing: 'Actualizando…',
    cancel: 'Cancelar suscripción',
    resumeCheckout: 'Continuar pago',
    goToPlans: 'Ver planes',
    goToDashboard: 'Ir al panel',
} as const;

export const SUBSCRIPTION_STATUS_LABELS: Record<SubscriptionStatus, string> = {
    none: 'Sin suscripción',
    pending_checkout: 'Pago pendiente',
    active: 'Suscripción activa',
    grace_period: 'Período de gracia',
    payment_failed: 'Pago fallido',
    paused: 'Suscripción pausada',
    cancelled: 'Suscripción cancelada',
    expired: 'Suscripción vencida',
    error: 'Problema con la suscripción',
};

export const SUBSCRIPTION_STATUS_DESCRIPTIONS: Record<SubscriptionStatus, string> = {
    none: 'Todavía no iniciaste una suscripción paga.',
    pending_checkout:
        'Completá el pago en Mercado Pago. Puede tardar unos minutos en reflejarse. Mientras tanto seguís operando con el plan marcado como actual.',
    active: 'Tu suscripción de Mercado Pago está activa y coincide con el acceso al plan pago.',
    grace_period:
        'Tenés acceso temporal mientras se procesa el pago. Si tarda, actualizá el estado.',
    payment_failed:
        'El último cobro de Mercado Pago falló. Esto es el estado de la suscripción, no necesariamente el plan con el que operás ahora. Revisá tu medio de pago o actualizá el estado.',
    paused: 'La suscripción está pausada en Mercado Pago.',
    cancelled:
        'La suscripción fue cancelada en Mercado Pago y no se renueva. El plan con el que operás puede seguir siendo el incluido o el que figure como actual abajo.',
    expired: 'La suscripción venció. Podés contratar un plan nuevamente.',
    error:
        'No pudimos sincronizar la suscripción de Mercado Pago. Los datos de abajo son de esa suscripción, no el plan con el que operás. Actualizá el estado o mirá la card marcada como plan actual.',
};

export const SUBSCRIPTION_DETAILS = {
    panelTitle: 'Suscripción (Mercado Pago)',
    operatingPlan: 'Plan con el que operás',
    subscriptionPlan: 'Plan de la suscripción',
    amount: 'Monto de la suscripción',
    nextPayment: 'Próximo cobro',
    periodEnd: 'Fin del período',
} as const;

/** Descripción de una pausada que todavía tiene días pagados. */
export function pausedWithAccessDescription(periodEnd: string | null): string {
    return periodEnd
        ? `La suscripción está pausada en Mercado Pago. Seguís con tu plan hasta el ${periodEnd}, el fin del período que ya pagaste.`
        : 'La suscripción está pausada en Mercado Pago. Seguís con tu plan hasta el fin del período que ya pagaste.';
}

/** Descripción de una cancelada que todavía tiene días pagados. */
export function cancelledWithAccessDescription(periodEnd: string | null): string {
    return periodEnd
        ? `Cancelaste la suscripción y no se va a renovar. Seguís con tu plan hasta el ${periodEnd}, el fin del período que ya pagaste.`
        : 'Cancelaste la suscripción y no se va a renovar. Seguís con tu plan hasta el fin del período que ya pagaste.';
}

/** Descripción del panel: una pausada o cancelada con días pagados anuncia hasta cuándo sigue. */
export function subscriptionStatusDescription(
    status: SubscriptionStatus,
    { hasAccess, periodEnd }: { hasAccess: boolean; periodEnd: string | null }
): string {
    if (status === 'cancelled' && hasAccess) return cancelledWithAccessDescription(periodEnd);
    if (status === 'paused' && hasAccess) return pausedWithAccessDescription(periodEnd);
    return SUBSCRIPTION_STATUS_DESCRIPTIONS[status];
}

/** Feedback del panel de suscripción: estado de carga y toasts de sus acciones. */
export const SUBSCRIPTION_PANEL_FEEDBACK = {
    loading: 'Cargando suscripción…',
    synced: 'Estado actualizado.',
    syncFailed: 'No se pudo actualizar el estado.',
    cancelFailed: 'No se pudo cancelar la suscripción.',
    annulFailed: 'No se pudo anular el cambio de plan.',
    /** Sirve para cualquier acción del panel: sincronizar, cancelar o anular un cambio. */
    rateLimited: 'Demasiados intentos. Esperá un minuto e intentá de nuevo.',
    /** Mercado Pago falló o no respondió (502 del backend). */
    providerError: 'Mercado Pago no respondió como esperábamos. Intentá de nuevo en unos minutos.',
} as const;

export const SUBSCRIPTION_CANCEL = {
    title: 'Cancelar suscripción',
    message:
        '¿Querés cancelar tu suscripción en Mercado Pago? No se va a renovar, pero seguís con tu plan hasta el fin del período que ya pagaste.',
    confirm: 'Sí, cancelar',
} as const;

/** Checkout de otro plan todavía sin pagar: se reemplaza sin perder nada. */
export const SUBSCRIPTION_UPGRADE = {
    title: 'Cambiar de plan',
    message: (currentPlan: string, nextPlan: string) =>
        `Tu pago de ${currentPlan} todavía no se completó. Para pasar a ${nextPlan} cancelamos ese pago pendiente y abrimos uno nuevo. ¿Continuamos?`,
    confirm: 'Cancelar pendiente e ir al pago',
    success: 'Pago pendiente cancelado. Completá el email para el nuevo plan.',
} as const;

function withDate(date: string | null): string {
    return date ? ` (${date})` : '';
}

/** Cambio de plan sobre una suscripción activa, sin cancelarla. */
export const SUBSCRIPTION_PLAN_CHANGE = {
    title: 'Cambiar de plan',
    upgradeMessage: (currentPlan: string, nextPlan: string, nextPayment: string | null) =>
        `Pasás de ${currentPlan} a ${nextPlan} ahora mismo. El nuevo monto se cobra desde tu próxima renovación${withDate(nextPayment)}. Tu suscripción no se cancela.`,
    downgradeMessage: (currentPlan: string, nextPlan: string, nextPayment: string | null) =>
        `Vas a pasar de ${currentPlan} a ${nextPlan} en tu próxima renovación${withDate(nextPayment)}. Hasta entonces seguís con ${currentPlan}. Si tu uso supera los límites de ${nextPlan}, te lo mostramos en el panel de tu suscripción.`,
    /** Bajar con un upgrade sin cobrar: vuelve ya al último plan pagado y el resto se programa. */
    revertThenDowngradeMessage: (
        currentPlan: string,
        paidPlan: string,
        nextPlan: string,
        nextPayment: string | null
    ) =>
        `${currentPlan} todavía no se cobró, así que volvés a ${paidPlan}, el último plan que pagaste, ahora mismo. En tu próxima renovación${withDate(nextPayment)} pasás a ${nextPlan}. Si tu uso supera los límites de ${nextPlan}, te lo mostramos en el panel de tu suscripción.`,
    unknownTimingMessage: (currentPlan: string, nextPlan: string) =>
        `Vas a pasar de ${currentPlan} a ${nextPlan} sin cancelar tu suscripción. Al confirmar te mostramos desde cuándo aplica el cambio.`,
    confirm: 'Confirmar cambio',
    regularizeFirst:
        'Tu último cobro está pendiente. Regularizá el pago en Mercado Pago antes de cambiar de plan.',
    cancelPausedFirst:
        'Tu suscripción está pausada en Mercado Pago. Cancelala antes de contratar otro plan: conservás los días que ya pagaste.',
    failed: 'No se pudo cambiar el plan.',
    providerError: 'Mercado Pago no pudo actualizar la suscripción. Intentá más tarde.',
} as const;

/** Cancelada con días pagados: contratar otro plan cobra hoy y no descuenta esos días. */
export const SUBSCRIPTION_PAID_PERIOD_CHECKOUT = {
    title: 'Contratar otro plan',
    message: (currentPlan: string, nextPlan: string, periodEnd: string | null) =>
        `Cancelaste ${currentPlan} y lo seguís teniendo ${periodEnd ? `hasta el ${periodEnd}` : 'hasta el fin del período que ya pagaste'}. Si contratás ${nextPlan} ahora, Mercado Pago te cobra hoy y los días que te quedan de ${currentPlan} no se descuentan. ¿Continuamos?`,
    confirm: 'Contratar ahora',
} as const;

/** Cancelada con días pagados que vuelve a contratar el mismo plan: cobra hoy y no descuenta esos días. */
export const SUBSCRIPTION_RESUBSCRIBE = {
    title: 'Volver a contratar tu plan',
    message: (plan: string, periodEnd: string | null) =>
        `Cancelaste ${plan} y lo seguís teniendo ${periodEnd ? `hasta el ${periodEnd}` : 'hasta el fin del período que ya pagaste'}. Si lo volvés a contratar ahora, Mercado Pago te cobra hoy y los días que te quedan no se descuentan. ¿Continuamos?`,
    confirm: 'Contratar ahora',
} as const;

export const SUBSCRIPTION_PENDING_CHANGE = {
    downgrade: (nextPlan: string, date: string | null) =>
        date
            ? `Cambio programado: pasás a ${nextPlan} el ${date}.`
            : `Cambio programado: pasás a ${nextPlan} en tu próxima renovación.`,
    upgrade: (plan: string, amount: string, date: string | null) =>
        date
            ? `El monto de ${plan} (${amount}) se cobra desde el ${date}.`
            : `El monto de ${plan} (${amount}) se cobra desde tu próxima renovación.`,
    /** Pausada: no renueva, así que el cambio no tiene fecha. */
    paused: (plan: string, operatingPlan: string | null) =>
        `Tenés un cambio a ${plan} pendiente: queda en suspenso mientras la suscripción esté pausada.${
            operatingPlan ? ` Mientras tanto operás con ${operatingPlan}.` : ''
        }`,
    exceededTitle: 'Con tu uso actual vas a superar estos límites del nuevo plan:',
    exceededItem: (label: string, used: number, limit: number) =>
        `${label}: usás ${used}, el plan permite ${limit}`,
    annul: 'Anular cambio',
    revert: (previousPlan: string) => `Volver a ${previousPlan}`,
    annulSuccess: 'Cambio de plan anulado.',
} as const;

/** Texto del aviso del cambio pendiente; `date` ya formateada. */
export function pendingPlanChangeMessage(
    change: PendingPlanChange,
    date: string | null,
    { isPaused, hasAccess }: { isPaused: boolean; hasAccess: boolean }
): string {
    if (isPaused) {
        // Upgrade sin cobrar en una pausada con días pagados: opera con el plan de origen.
        // Con el período vencido opera con el gratis, así que no se nombra ningún plan.
        return SUBSCRIPTION_PENDING_CHANGE.paused(
            change.plan,
            change.tipo === 'upgrade' && hasAccess ? change.plan_desde : null
        );
    }
    return change.tipo === 'downgrade'
        ? SUBSCRIPTION_PENDING_CHANGE.downgrade(change.plan, date)
        : SUBSCRIPTION_PENDING_CHANGE.upgrade(change.plan, `${change.monto} ${change.currency}`, date);
}

export const SUBSCRIPTION_CHECKOUT = {
    title: 'Suscribite con Mercado Pago',
    payerEmailLabel: 'Email del pagador',
    payerEmailHelp: 'Usá el email de tu cuenta de Mercado Pago.',
    submit: 'Ir a Mercado Pago',
    submitting: 'Abriendo Mercado Pago…',
    opened: 'Completá el pago en Mercado Pago. Cuando vuelvas a esta pestaña, actualizamos el plan.',
    popupBlocked: 'Permití ventanas emergentes para abrir Mercado Pago.',
    failed: 'No se pudo iniciar la suscripción.',
    /** Back anterior sin código propio: cualquier 409 al contratar. */
    alreadySubscribed: 'Ya tenés una suscripción activa o pendiente.',
    providerError: 'Mercado Pago no pudo procesar la solicitud. Intentá más tarde.',
} as const;

export const PAYMENT_RETURN = {
    title: 'Pago procesado',
    message:
        'Cerrá esta ventana y volvé a la pestaña de Loopin. El plan se actualiza ahí, no hace falta iniciar sesión acá.',
} as const;
