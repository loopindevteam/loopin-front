import type { SubscriptionStatus } from '@/types/domain/billing';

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
        'La suscripción fue cancelada en Mercado Pago. El plan con el que operás puede seguir siendo el incluido o el que figure como actual abajo.',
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

export const SUBSCRIPTION_CANCEL = {
    title: 'Cancelar suscripción',
    message:
        '¿Querés cancelar tu suscripción en Mercado Pago? El acceso al plan pago dejará de renovarse.',
    confirm: 'Sí, cancelar',
} as const;

export const SUBSCRIPTION_UPGRADE = {
    title: 'Cambiar de plan',
    message: (currentPlan: string, nextPlan: string) =>
        `Para pasar de ${currentPlan} a ${nextPlan} hay que cancelar la suscripción actual en Mercado Pago y luego completar el nuevo checkout. ¿Continuamos?`,
    confirm: 'Cancelar actual e ir al pago',
    success: 'Suscripción anterior cancelada. Completá el email para el nuevo plan.',
} as const;

export const SUBSCRIPTION_CHECKOUT = {
    title: 'Suscribite con Mercado Pago',
    payerEmailLabel: 'Email del pagador',
    payerEmailHelp: 'Usá el email de tu cuenta de Mercado Pago.',
    submit: 'Ir a Mercado Pago',
    submitting: 'Abriendo Mercado Pago…',
    opened: 'Completá el pago en Mercado Pago. Cuando vuelvas a esta pestaña, actualizamos el plan.',
    popupBlocked: 'Permití ventanas emergentes para abrir Mercado Pago.',
} as const;

export const PAYMENT_RETURN = {
    title: 'Pago procesado',
    message:
        'Cerrá esta ventana y volvé a la pestaña de Loopin. El plan se actualiza ahí, no hace falta iniciar sesión acá.',
} as const;
