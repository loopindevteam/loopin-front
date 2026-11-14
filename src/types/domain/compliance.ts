import { z } from 'zod';

export const planSourceSchema = z.enum(['subscription', 'free_plan']);
export const billingStatusSchema = z.enum(['ok', 'suspended']);

export const planLimitCodeSchema = z.enum([
    'productos_publicados_max',
    'compras_mes_max',
    'usuarios_staff_max',
    'cupones_promocion_activos_max',
    'productos_cumpleanios_max',
    'cupones_puntos_activos_max',
]);

export const planLimitUsageStatusSchema = z.enum([
    'unlimited',
    'not_allowed',
    'available',
    'at_limit',
    'exceeded',
]);

export const planLimitUsageSchema = z.object({
    limite_codigo: planLimitCodeSchema,
    limite_valor: z.number().int().nonnegative().nullable(),
    uso_actual: z.number().int().nonnegative(),
    disponible: z.number().int().nonnegative().nullable(),
    status: planLimitUsageStatusSchema,
}).strict();

export const exceededLimitSchema = z.object({
    limite_codigo: planLimitCodeSchema,
    limite_valor: z.number().int().nonnegative(),
    uso_actual: z.number().int().nonnegative(),
    exceso: z.number().int().positive(),
}).strict();

const complianceDataSchema = z.object({
    neg_id: z.number().int().positive(),
    suc_id: z.number().int().positive(),
    has_access: z.boolean(),
    is_compliant: z.boolean(),
    suc_billing_status: billingStatusSchema,
    plan: z.object({
        pla_id: z.number().int().positive(),
        pla_codigo: z.string().min(1),
        pla_nombre: z.string().min(1),
        source: planSourceSchema,
        sus_id: z.number().int().positive().nullable(),
    }).strict(),
    limites_uso: z.array(planLimitUsageSchema),
    limites_excedidos: z.array(exceededLimitSchema),
}).strict();

export const complianceResponseSchema = z.object({
    mensaje: z.string(),
    data: complianceDataSchema,
}).strict();

/** Recálculo del admin: suma el estado que tenía la sucursal antes. */
export const adminComplianceResponseSchema = z.object({
    mensaje: z.string(),
    data: complianceDataSchema.extend({
        suc_billing_status_previo: billingStatusSchema,
    }).strict(),
}).strict();

export type PlanLimitCode = z.infer<typeof planLimitCodeSchema>;
export type PlanLimitUsageStatus = z.infer<typeof planLimitUsageStatusSchema>;
export type PlanLimitUsage = z.infer<typeof planLimitUsageSchema>;
export type ComplianceResponse = z.infer<typeof complianceResponseSchema>;
export type AdminComplianceResponse = z.infer<typeof adminComplianceResponseSchema>;
export type ExceededPlanLimit = z.infer<typeof exceededLimitSchema>;
