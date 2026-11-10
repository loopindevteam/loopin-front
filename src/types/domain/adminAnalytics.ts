import { z } from 'zod';
import { exceededLimitSchema } from '@/types/domain/compliance';

/** Scalar values from MySQL aggregates / DECIMAL serialization. */
export const adminScalarSchema = z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
]);

export const adminMetricBagSchema = z.record(z.string(), adminScalarSchema);

export const granularidadSchema = z.enum(['day', 'week', 'month']);
export const compraSortSchema = z.enum([
    'monto_desc',
    'compras_desc',
    'ticket_desc',
]);
export const billingSucursalSortSchema = z.enum([
    'nombre_asc',
    'vencimiento',
    'estado',
]);
export const suscripcionStatusSchema = z.enum([
    'pending_checkout',
    'active',
    'grace_period',
    'payment_failed',
    'paused',
    'cancelled',
    'expired',
    'error',
]);
export const paymentStatusSchema = z.enum([
    'pending',
    'approved',
    'rejected',
    'cancelled',
    'refunded',
    'charged_back',
    'in_process',
    'unknown',
]);
export const billingStatusSchema = z.enum(['ok', 'suspended']);
export const tipoCanjeSchema = z.enum([
    'recompensa_cliente',
    'promocion',
    'cumpleanios',
    'cupon_puntos',
]);

export const adminMetaSchema = z
    .object({
        generated_at: z.string(),
        timezone: z.string(),
        fecha_desde: z.string().nullable(),
        fecha_hasta: z.string().nullable(),
        granularidad: granularidadSchema.nullable(),
        filtros_aplicados: z.record(z.string(), z.unknown()),
        metric_scopes: z.record(z.string(), z.array(z.string())),
        pagination: z.record(z.string(), z.unknown()).nullable(),
    })
    .strict();

export function adminEnvelopeSchema<T extends z.ZodTypeAny>(dataSchema: T) {
    return z
        .object({
            mensaje: z.string(),
            data: dataSchema,
            meta: adminMetaSchema,
        })
        .strict();
}

export const adminAlertResultSchema = z
    .object({
        total: z.number(),
        items: z.array(z.record(z.string(), z.unknown())),
    })
    .strict();

const mrrItemSchema = z
    .object({
        currency_id: z.string(),
        suscripciones_con_acceso: adminScalarSchema.optional(),
        suscripciones_excluidas_del_mrr: adminScalarSchema.optional(),
        mrr_activo: adminScalarSchema,
        mrr_en_riesgo: adminScalarSchema,
        mrr_total_con_gracia: adminScalarSchema,
    })
    .passthrough();

const suscripcionEstadoPlanSchema = z
    .object({
        sus_status: z.string(),
        pla_codigo: z.string(),
        pla_nombre: z.string(),
        currency_id: z.string(),
        sucursales: adminScalarSchema,
    })
    .passthrough();

export const adminResumenDataSchema = z
    .object({
        uso: z
            .object({
                compras: adminMetricBagSchema,
                anulaciones: adminMetricBagSchema,
                alcance: adminMetricBagSchema,
            })
            .passthrough(),
        fidelizacion: z
            .object({
                canjes: adminMetricBagSchema,
                economia_puntos: adminMetricBagSchema,
                saldos_actuales: adminMetricBagSchema,
            })
            .passthrough(),
        crecimiento: z
            .object({
                estado_sucursales: adminMetricBagSchema,
                ultimo_acceso: z.array(adminMetricBagSchema),
            })
            .passthrough(),
        monetizacion: z
            .object({
                billing: adminMetricBagSchema,
                suscripciones_por_estado_plan: z.array(suscripcionEstadoPlanSchema),
                pagos_aprobados: z.array(adminMetricBagSchema),
                pagos_por_estado: z.array(adminMetricBagSchema),
                mrr: z.array(mrrItemSchema),
                alertas: z
                    .object({
                        gracia_proxima: adminAlertResultSchema,
                        checkout_antiguo: adminAlertResultSchema,
                        proximos_cobros: adminAlertResultSchema,
                    })
                    .passthrough(),
            })
            .passthrough(),
        operaciones: z
            .object({
                publicaciones: adminMetricBagSchema,
                webhooks_periodo: adminMetricBagSchema,
                webhooks_backlog: adminMetricBagSchema,
                sucursales_suspendidas: adminAlertResultSchema,
                anomalias: adminMetricBagSchema,
            })
            .passthrough(),
    })
    .passthrough();

export const adminComprasDataSchema = z
    .object({
        resumen: adminMetricBagSchema,
        anulaciones: adminMetricBagSchema,
        alcance: adminMetricBagSchema,
        serie: z.array(adminMetricBagSchema),
        ranking: z.array(adminMetricBagSchema),
        inactividad: adminMetricBagSchema,
    })
    .passthrough();

export const adminCanjesDataSchema = z
    .object({
        resumen: adminMetricBagSchema,
        serie: z.array(adminMetricBagSchema),
        economia_puntos: adminMetricBagSchema,
        saldos_actuales: adminMetricBagSchema,
        codigos_campanias: z.array(adminMetricBagSchema),
    })
    .passthrough();

export const adminCrecimientoDataSchema = z
    .object({
        usuarios_nuevos: z.array(adminMetricBagSchema),
        negocios_nuevos: z.array(adminMetricBagSchema),
        sucursales_nuevas: z.array(adminMetricBagSchema),
        estado_sucursales: adminMetricBagSchema,
        ultimo_acceso: z.array(adminMetricBagSchema),
    })
    .passthrough();

export const adminOperacionesDataSchema = z
    .object({
        solicitudes: z
            .object({
                resumen: adminMetricBagSchema,
                distribucion: z.array(adminMetricBagSchema),
            })
            .passthrough(),
        webhooks: z
            .object({
                periodo: adminMetricBagSchema,
                backlog: adminMetricBagSchema,
            })
            .passthrough(),
        suscripciones_sin_actualizacion: z.array(adminMetricBagSchema),
        sucursales_suspendidas: adminAlertResultSchema,
        anomalias: adminMetricBagSchema,
    })
    .passthrough();

export const adminFiltrosDataSchema = z
    .object({
        negocios: z.array(
            z
                .object({
                    neg_id: z.number(),
                    neg_nom: z.string(),
                    neg_activo: z.boolean(),
                })
                .passthrough()
        ),
        sucursales: z.array(
            z
                .object({
                    neg_id: z.number(),
                    suc_id: z.number(),
                    suc_nom: z.string(),
                    suc_activo: z.boolean(),
                    suc_est: z.union([z.string(), z.number()]).optional(),
                    suc_billing_status: z.string().nullable().optional(),
                })
                .passthrough()
        ),
        planes: z.array(
            z
                .object({
                    pla_id: z.number(),
                    pla_codigo: z.string(),
                    pla_nombre: z.string(),
                    pla_activo: z.boolean(),
                    pla_moneda: z.string().optional(),
                    pla_frecuencia: adminScalarSchema.optional(),
                    pla_frecuencia_tipo: z.string().optional(),
                })
                .passthrough()
        ),
        roles: z.array(
            z
                .object({
                    tip_id: z.number(),
                    tip_nom: z.string(),
                })
                .passthrough()
        ),
        estados_suscripcion: z.array(z.string()),
        estados_pago: z.array(z.string()),
        estados_billing: z.array(z.string()),
        tipos_canje: z.array(z.string()),
        tipos_solicitud: z.array(
            z
                .object({
                    id: z.number(),
                    nombre: z.string(),
                })
                .passthrough()
        ),
    })
    .passthrough();

export const adminBillingSucursalesDataSchema = z
    .object({
        resumen: adminMetricBagSchema,
        mrr: z.array(mrrItemSchema),
        items: z.array(adminMetricBagSchema),
    })
    .passthrough();

export const adminBillingSuscripcionesDataSchema = z
    .object({
        distribucion_actual: z.array(suscripcionEstadoPlanSchema),
        items: z.array(adminMetricBagSchema),
    })
    .passthrough();

export const adminSubscriptionDetailDataSchema = z
    .object({
        sus_id: z.number(),
        neg_id: z.number(),
        neg_nom: z.string(),
        suc_id: z.number(),
        suc_nom: z.string(),
        pla_id: z.number(),
        pla_codigo: z.string(),
        pla_nombre: z.string(),
        pla_descripcion: z.string().nullable(),
        mp_preapproval_id: z.string().nullable(),
        mp_application_id: z.string().nullable(),
        mp_collector_id: z.string().nullable(),
        mp_payer_id: z.string().nullable(),
        external_reference: z.string(),
        sus_status: z.string(),
        mp_status: z.string().nullable(),
        has_access: z.boolean(),
        payer_email: z.string(),
        amount: adminScalarSchema,
        currency_id: z.string(),
        frequency: z.number(),
        frequency_type: z.string(),
        next_payment_date: z.string().nullable(),
        last_payment_date: z.string().nullable(),
        current_period_start: z.string().nullable(),
        current_period_end: z.string().nullable(),
        grace_until: z.string().nullable(),
        cancelled_at: z.string().nullable(),
        cancel_reason: z.string().nullable(),
        created_at: z.string(),
        updated_at: z.string(),
    })
    .passthrough();

export const adminBillingPagosDataSchema = z
    .object({
        items: z.array(adminMetricBagSchema),
    })
    .passthrough();

export const adminResumenResponseSchema = adminEnvelopeSchema(adminResumenDataSchema);
export const adminComprasResponseSchema = adminEnvelopeSchema(adminComprasDataSchema);
export const adminCanjesResponseSchema = adminEnvelopeSchema(adminCanjesDataSchema);
export const adminCrecimientoResponseSchema =
    adminEnvelopeSchema(adminCrecimientoDataSchema);
export const adminOperacionesResponseSchema =
    adminEnvelopeSchema(adminOperacionesDataSchema);
export const adminFiltrosResponseSchema = adminEnvelopeSchema(adminFiltrosDataSchema);
export const adminBillingSucursalesResponseSchema = adminEnvelopeSchema(
    adminBillingSucursalesDataSchema
);
export const adminBillingSuscripcionesResponseSchema = adminEnvelopeSchema(
    adminBillingSuscripcionesDataSchema
);
export const adminSubscriptionDetailResponseSchema = adminEnvelopeSchema(
    adminSubscriptionDetailDataSchema
);
export const adminBillingPagosResponseSchema = adminEnvelopeSchema(
    adminBillingPagosDataSchema
);

const adminComplianceSucursalSchema = z
    .object({
        neg_id: z.number().int().positive(),
        suc_id: z.number().int().positive(),
        neg_nom: z.string(),
        suc_nom: z.string(),
    })
    .strict();

export const adminComplianceJobStatusSchema = z.enum([
    'en_curso',
    'terminado',
    'error',
    'interrumpido',
]);

/** Recálculo masivo en segundo plano (`/admin/billing/sucursales/compliance/refresh`). */
export const adminComplianceJobSchema = z
    .object({
        job_id: z.string().min(1),
        estado: adminComplianceJobStatusSchema,
        total: z.number().int().nonnegative(),
        procesadas: z.number().int().nonnegative(),
        sin_cambios: z.number().int().nonnegative(),
        levantadas: z.array(adminComplianceSucursalSchema),
        suspendidas: z.array(
            adminComplianceSucursalSchema.extend({
                limites_excedidos: z.array(exceededLimitSchema),
            })
        ),
        errores: z.array(adminComplianceSucursalSchema),
        iniciado_at: z.string(),
        actualizado_at: z.string(),
        terminado_at: z.string().nullable(),
    })
    .strict();

/** El POST devuelve el job iniciado (o el que ya corría); el GET, `null` si nunca hubo uno. */
export const adminComplianceJobResponseSchema = z
    .object({
        mensaje: z.string(),
        data: adminComplianceJobSchema.nullable(),
    })
    .strict();

function refineSucRequiresNeg(
    value: { neg_id?: number; suc_id?: number },
    ctx: z.RefinementCtx
) {
    if (value.suc_id != null && value.neg_id == null) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'suc_id requiere tambien neg_id',
            path: ['suc_id'],
        });
    }
}

/** Shared scope + date filters for dashboard endpoints. */
export const adminScopeFiltersBaseSchema = z
    .object({
        fecha_desde: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        fecha_hasta: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        neg_id: z.number().int().positive().optional(),
        suc_id: z.number().int().positive().optional(),
    })
    .strict();

export const adminScopeFiltersSchema =
    adminScopeFiltersBaseSchema.superRefine(refineSucRequiresNeg);

export const adminComprasQuerySchema = adminScopeFiltersBaseSchema
    .extend({
        granularidad: granularidadSchema.optional(),
        sort: compraSortSchema.optional(),
        limit: z.number().int().min(1).max(100).optional(),
        offset: z.number().int().min(0).optional(),
    })
    .strict()
    .superRefine(refineSucRequiresNeg);

export const adminCanjesQuerySchema = adminScopeFiltersBaseSchema
    .extend({
        granularidad: granularidadSchema.optional(),
    })
    .strict()
    .superRefine(refineSucRequiresNeg);

export const adminCrecimientoQuerySchema = adminScopeFiltersBaseSchema
    .extend({
        granularidad: granularidadSchema.optional(),
        tip_id: z.number().int().min(1).max(4).optional(),
    })
    .strict()
    .superRefine(refineSucRequiresNeg);

export const adminOperacionesQuerySchema = adminScopeFiltersBaseSchema
    .extend({
        id_tip_sol: z.union([z.literal(1), z.literal(2)]).optional(),
        limit: z.number().int().min(1).max(100).optional(),
        offset: z.number().int().min(0).optional(),
    })
    .strict()
    .superRefine(refineSucRequiresNeg);

export const adminFiltrosQuerySchema = z
    .object({
        q: z.string().max(100).optional(),
        neg_id: z.number().int().positive().optional(),
        incluir_inactivos: z.boolean().optional(),
        limit: z.number().int().min(1).max(100).optional(),
    })
    .strict();

export const adminBillingSucursalesQuerySchema = z
    .object({
        neg_id: z.number().int().positive().optional(),
        suc_id: z.number().int().positive().optional(),
        pla_codigo: z.string().max(50).optional(),
        sus_status: suscripcionStatusSchema.optional(),
        billing_status: billingStatusSchema.optional(),
        sort: billingSucursalSortSchema.optional(),
        limit: z.number().int().min(1).max(100).optional(),
        offset: z.number().int().min(0).optional(),
    })
    .strict()
    .superRefine(refineSucRequiresNeg);

export const adminBillingSuscripcionesQuerySchema = adminScopeFiltersBaseSchema
    .extend({
        pla_codigo: z.string().max(50).optional(),
        sus_status: suscripcionStatusSchema.optional(),
        cursor_created_at: z.string().optional(),
        cursor_sus_id: z.number().int().positive().optional(),
        limit: z.number().int().min(1).max(100).optional(),
    })
    .strict()
    .superRefine((value, ctx) => {
        refineSucRequiresNeg(value, ctx);
        const hasCreated = value.cursor_created_at != null;
        const hasId = value.cursor_sus_id != null;
        if (hasCreated !== hasId) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'cursor_created_at y cursor_sus_id deben enviarse juntos',
                path: ['cursor_created_at'],
            });
        }
    });

export const adminBillingPagosQuerySchema = z
    .object({
        payment_status: paymentStatusSchema.optional(),
        cursor_fecha: z.string().optional(),
        cursor_sup_id: z.number().int().positive().optional(),
        limit: z.number().int().min(1).max(100).optional(),
    })
    .strict()
    .superRefine((value, ctx) => {
        const hasFecha = value.cursor_fecha != null;
        const hasId = value.cursor_sup_id != null;
        if (hasFecha !== hasId) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'cursor_fecha y cursor_sup_id deben enviarse juntos',
                path: ['cursor_fecha'],
            });
        }
    });

export type AdminMeta = z.infer<typeof adminMetaSchema>;
export type AdminAlertResult = z.infer<typeof adminAlertResultSchema>;
export type AdminResumenData = z.infer<typeof adminResumenDataSchema>;
export type AdminComprasData = z.infer<typeof adminComprasDataSchema>;
export type AdminCanjesData = z.infer<typeof adminCanjesDataSchema>;
export type AdminCrecimientoData = z.infer<typeof adminCrecimientoDataSchema>;
export type AdminOperacionesData = z.infer<typeof adminOperacionesDataSchema>;
export type AdminFiltrosData = z.infer<typeof adminFiltrosDataSchema>;
export type AdminBillingSucursalesData = z.infer<
    typeof adminBillingSucursalesDataSchema
>;
export type AdminBillingSuscripcionesData = z.infer<
    typeof adminBillingSuscripcionesDataSchema
>;
export type AdminSubscriptionDetailData = z.infer<
    typeof adminSubscriptionDetailDataSchema
>;
export type AdminBillingPagosData = z.infer<typeof adminBillingPagosDataSchema>;

export type AdminResumenResponse = z.infer<typeof adminResumenResponseSchema>;
export type AdminComprasResponse = z.infer<typeof adminComprasResponseSchema>;
export type AdminCanjesResponse = z.infer<typeof adminCanjesResponseSchema>;
export type AdminCrecimientoResponse = z.infer<
    typeof adminCrecimientoResponseSchema
>;
export type AdminOperacionesResponse = z.infer<
    typeof adminOperacionesResponseSchema
>;
export type AdminFiltrosResponse = z.infer<typeof adminFiltrosResponseSchema>;
export type AdminBillingSucursalesResponse = z.infer<
    typeof adminBillingSucursalesResponseSchema
>;
export type AdminBillingSuscripcionesResponse = z.infer<
    typeof adminBillingSuscripcionesResponseSchema
>;
export type AdminSubscriptionDetailResponse = z.infer<
    typeof adminSubscriptionDetailResponseSchema
>;
export type AdminBillingPagosResponse = z.infer<
    typeof adminBillingPagosResponseSchema
>;

export type AdminScopeFilters = z.infer<typeof adminScopeFiltersSchema>;
export type AdminComprasQuery = z.infer<typeof adminComprasQuerySchema>;
export type AdminCanjesQuery = z.infer<typeof adminCanjesQuerySchema>;
export type AdminCrecimientoQuery = z.infer<typeof adminCrecimientoQuerySchema>;
export type AdminOperacionesQuery = z.infer<typeof adminOperacionesQuerySchema>;
export type AdminFiltrosQuery = z.infer<typeof adminFiltrosQuerySchema>;
export type AdminBillingSucursalesQuery = z.infer<
    typeof adminBillingSucursalesQuerySchema
>;
export type AdminBillingSuscripcionesQuery = z.infer<
    typeof adminBillingSuscripcionesQuerySchema
>;
export type AdminBillingPagosQuery = z.infer<typeof adminBillingPagosQuerySchema>;
export type Granularidad = z.infer<typeof granularidadSchema>;
export type CompraSort = z.infer<typeof compraSortSchema>;
export type BillingSucursalSort = z.infer<typeof billingSucursalSortSchema>;
export type SuscripcionStatus = z.infer<typeof suscripcionStatusSchema>;
export type PaymentStatus = z.infer<typeof paymentStatusSchema>;
export type BillingStatus = z.infer<typeof billingStatusSchema>;
export type AdminComplianceJob = z.infer<typeof adminComplianceJobSchema>;
export type AdminComplianceJobResponse = z.infer<
    typeof adminComplianceJobResponseSchema
>;
