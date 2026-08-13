import type { BillingPlan } from '@/types/domain/billing';
import { FREE_PLAN_CODE, PREMIUM_PLAN_CODE } from '@/lib/business/plan';

/**
 * Snapshot de marketing si `/mercadopago/planes` falla o viene vacío.
 * La landing siempre muestra algo; los precios reales pisan esto en SSR.
 */
export const LANDING_PLANS_FALLBACK: BillingPlan[] = [
    {
        pla_id: 1,
        pla_codigo: FREE_PLAN_CODE,
        pla_nombre: 'Gratis',
        pla_descripcion: 'Empezá a fidelizar clientes sin costo.',
        pla_precio: 0,
        pla_moneda: 'ARS',
        pla_frecuencia: 1,
        pla_frecuencia_tipo: 'months',
        limites: {
            productos_publicados_max: 5,
            compras_mes_max: 50,
            usuarios_staff_max: 1,
            cupones_promocion_activos_max: 1,
            productos_cumpleanios_max: 0,
            cupones_puntos_activos_max: 1,
        },
    },
    {
        pla_id: 2,
        pla_codigo: 'loopin_plan_inicial',
        pla_nombre: 'Inicial',
        pla_descripcion: 'Ideal para comercios que están creciendo.',
        pla_precio: 9999,
        pla_moneda: 'ARS',
        pla_frecuencia: 1,
        pla_frecuencia_tipo: 'months',
        limites: {
            productos_publicados_max: 30,
            compras_mes_max: 500,
            usuarios_staff_max: 3,
            cupones_promocion_activos_max: 5,
            productos_cumpleanios_max: 1,
            cupones_puntos_activos_max: 5,
        },
    },
    {
        pla_id: 3,
        pla_codigo: 'loopin_plan_pro',
        pla_nombre: 'Pro',
        pla_descripcion: 'Más capacidad para equipos y campañas.',
        pla_precio: 19999,
        pla_moneda: 'ARS',
        pla_frecuencia: 1,
        pla_frecuencia_tipo: 'months',
        limites: {
            productos_publicados_max: 100,
            compras_mes_max: null,
            usuarios_staff_max: 10,
            cupones_promocion_activos_max: 20,
            productos_cumpleanios_max: 1,
            cupones_puntos_activos_max: 20,
        },
    },
    {
        pla_id: 4,
        pla_codigo: PREMIUM_PLAN_CODE,
        pla_nombre: 'Empresa',
        pla_descripcion: 'Máxima escala para redes y operaciones grandes.',
        pla_precio: 39999,
        pla_moneda: 'ARS',
        pla_frecuencia: 1,
        pla_frecuencia_tipo: 'months',
        limites: {
            productos_publicados_max: null,
            compras_mes_max: null,
            usuarios_staff_max: null,
            cupones_promocion_activos_max: null,
            productos_cumpleanios_max: null,
            cupones_puntos_activos_max: null,
        },
    },
];
