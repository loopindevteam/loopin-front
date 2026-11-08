import { z } from 'zod';
import { moneySchema, nullableDateTimeSchema } from '@/api/contract';
import { exceededLimitSchema } from '@/types/domain/compliance';

export const subscriptionStatusSchema = z.enum([
    'none',
    'pending_checkout',
    'active',
    'grace_period',
    'payment_failed',
    'paused',
    'cancelled',
    'expired',
    'error',
]);

export const billingFrequencyTypeSchema = z.enum(['days', 'months', 'years']);

export const billingLimitCodeSchema = z.enum([
    'productos_publicados_max',
    'compras_mes_max',
    'usuarios_staff_max',
    'cupones_promocion_activos_max',
    'productos_cumpleanios_max',
    'cupones_puntos_activos_max',
]);

const billingLimitValueSchema = z.number().int().nonnegative().nullable();

export const billingPlanLimitsSchema = z.object({
    productos_publicados_max: billingLimitValueSchema.optional(),
    compras_mes_max: billingLimitValueSchema.optional(),
    usuarios_staff_max: billingLimitValueSchema.optional(),
    cupones_promocion_activos_max: billingLimitValueSchema.optional(),
    productos_cumpleanios_max: billingLimitValueSchema.optional(),
    cupones_puntos_activos_max: billingLimitValueSchema.optional(),
}).strict();

export const billingPlanSchema = z.object({
    pla_id: z.number().int().positive(),
    pla_codigo: z.string().min(1),
    pla_nombre: z.string().min(1),
    pla_descripcion: z.string().nullable(),
    pla_precio: moneySchema,
    pla_moneda: z.string().min(1),
    pla_frecuencia: z.number().int().positive(),
    pla_frecuencia_tipo: billingFrequencyTypeSchema,
    limites: billingPlanLimitsSchema.default({}),
}).strict();

export const billingPlansResponseSchema = z.object({
    planes: z.array(billingPlanSchema),
    mensaje: z.string(),
}).strict();

export const createSubscriptionRequestSchema = z.object({
    pla_codigo: z.string().trim().min(1),
    payer_email: z.string().trim().email().transform((value) => value.toLowerCase()),
}).strict();

export const cancelSubscriptionRequestSchema = z.object({
    reason: z.string().trim().min(1).nullable().optional(),
}).strict();

export const changePlanRequestSchema = z.object({
    pla_codigo: z.string().trim().min(1),
}).strict();

export const planChangeTypeSchema = z.enum(['upgrade', 'downgrade']);

/**
 * Cambio de plan pendiente de cobro. Upgrade: ya aplicado, el monto nuevo se
 * cobra en `efectivo_desde`. Downgrade: se aplica en `efectivo_desde`.
 */
export const pendingPlanChangeSchema = z.object({
    tipo: planChangeTypeSchema,
    pla_codigo_desde: z.string().min(1),
    plan_desde: z.string().min(1),
    pla_codigo: z.string().min(1),
    plan: z.string().min(1),
    monto: moneySchema,
    currency: z.string().min(1),
    efectivo_desde: nullableDateTimeSchema,
    solicitado_at: nullableDateTimeSchema,
    limites_excedidos: z.array(exceededLimitSchema),
}).strict();

export const subscriptionSchema = z.object({
    sus_id: z.number().int().positive().nullable(),
    neg_id: z.number().int().positive(),
    suc_id: z.number().int().positive(),
    status: subscriptionStatusSchema,
    mp_status: z.string().nullable(),
    plan: z.string().nullable(),
    pla_codigo: z.string().nullable(),
    amount: moneySchema.nullable(),
    currency: z.string().nullable(),
    init_point: z.string().url().nullable().optional(),
    next_payment_date: nullableDateTimeSchema,
    last_payment_date: nullableDateTimeSchema.optional(),
    current_period_start: nullableDateTimeSchema.optional(),
    current_period_end: nullableDateTimeSchema.optional(),
    grace_until: nullableDateTimeSchema,
    cancelled_at: nullableDateTimeSchema,
    cancel_reason: z.string().nullable().optional(),
    has_access: z.boolean(),
    cambio_plan_pendiente: pendingPlanChangeSchema.nullable().optional(),
}).strict();

export const subscriptionResponseSchema = z.object({
    suscripcion: subscriptionSchema,
    mensaje: z.string(),
}).strict();

export const subscriptionSyncResponseSchema = subscriptionResponseSchema.extend({
    sync: z.object({
        executed: z.boolean(),
        payments_updated: z.number().int().nonnegative(),
    }).strict(),
}).strict();

export type SubscriptionStatus = z.infer<typeof subscriptionStatusSchema>;
export type BillingPlan = z.infer<typeof billingPlanSchema>;
export type BillingPlanLimits = z.infer<typeof billingPlanLimitsSchema>;
export type BillingPlansResponse = z.infer<typeof billingPlansResponseSchema>;
export type CreateSubscriptionRequest = z.input<typeof createSubscriptionRequestSchema>;
export type CancelSubscriptionRequest = z.input<typeof cancelSubscriptionRequestSchema>;
export type ChangePlanRequest = z.input<typeof changePlanRequestSchema>;
export type PendingPlanChange = z.infer<typeof pendingPlanChangeSchema>;
export type Subscription = z.infer<typeof subscriptionSchema>;
export type SubscriptionResponse = z.infer<typeof subscriptionResponseSchema>;
export type SubscriptionSyncResponse = z.infer<typeof subscriptionSyncResponseSchema>;
