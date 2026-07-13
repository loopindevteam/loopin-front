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
    error: 'Error de suscripción',
};

export const SUBSCRIPTION_STATUS_DESCRIPTIONS: Record<SubscriptionStatus, string> = {
    none: 'Todavía no iniciaste una suscripción paga.',
    pending_checkout:
        'Tu checkout fue creado. Completá el pago en Mercado Pago; puede tardar unos minutos en reflejarse.',
    active: 'Tu suscripción está activa y el acceso al plan pago está vigente.',
    grace_period:
        'Tenés acceso temporal mientras se procesa el pago. Si tarda, actualizá el estado.',
    payment_failed: 'El último cobro no se pudo procesar. Revisá tu medio de pago en Mercado Pago.',
    paused: 'La suscripción está pausada en Mercado Pago.',
    cancelled: 'La suscripción fue cancelada. Seguís con el plan incluido hasta que venza el período.',
    expired: 'La suscripción venció. Podés contratar un plan nuevamente.',
    error: 'Hubo un problema al sincronizar la suscripción. Intentá actualizar el estado.',
};

export const SUBSCRIPTION_CANCEL = {
    title: 'Cancelar suscripción',
    message:
        '¿Querés cancelar tu suscripción en Mercado Pago? El acceso al plan pago dejará de renovarse.',
    confirm: 'Sí, cancelar',
} as const;

export const SUBSCRIPTION_CHECKOUT = {
    title: 'Suscribite con Mercado Pago',
    payerEmailLabel: 'Email del pagador',
    payerEmailHelp: 'Usá el email de tu cuenta de Mercado Pago.',
    submit: 'Ir a Mercado Pago',
    submitting: 'Redirigiendo…',
} as const;
