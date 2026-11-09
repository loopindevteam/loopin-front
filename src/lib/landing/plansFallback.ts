import type { BillingPlan } from '@/types/domain/billing';
import { FREE_PLAN_CODE, PREMIUM_PLAN_CODE } from '@/lib/business/plan';

/**
 * Snapshot de marketing si `/mercadopago/planes` falla o viene vacío.
 * La landing siempre muestra algo; los precios reales pisan esto en SSR.
 * Copia del catálogo público de prod al 09/11/2026: actualizarlo si cambia.
 */
export const LANDING_PLANS_FALLBACK: BillingPlan[] = [
    {
        pla_id: 1,
        pla_codigo: FREE_PLAN_CODE,
        pla_nombre: 'Plan Gratis',
        pla_descripcion: 'Plan gratuito con funcionalidades basicas',
        pla_precio: 0,
        pla_moneda: 'ARS',
        pla_frecuencia: 1,
        pla_frecuencia_tipo: 'months',
        limites: {
            productos_publicados_max: 3,
            compras_mes_max: 50,
            usuarios_staff_max: 1,
            cupones_promocion_activos_max: 1,
            productos_cumpleanios_max: 0,
            cupones_puntos_activos_max: 0,
        },
    },
    {
        pla_id: 2,
        pla_codigo: 'loopin_plan_inicial',
        pla_nombre: 'Plan Inicial',
        pla_descripcion: 'Plan inicial para negocios en crecimiento',
        pla_precio: 15000,
        pla_moneda: 'ARS',
        pla_frecuencia: 1,
        pla_frecuencia_tipo: 'months',
        limites: {
            productos_publicados_max: 5,
            compras_mes_max: 75,
            usuarios_staff_max: 2,
            cupones_promocion_activos_max: 2,
            productos_cumpleanios_max: 1,
            cupones_puntos_activos_max: 0,
        },
    },
    {
        pla_id: 3,
        pla_codigo: 'loopin_plan_crecimiento',
        pla_nombre: 'Plan Crecimiento',
        pla_descripcion: 'Plan crecimiento para comercios con varias ventas al mes',
        pla_precio: 19999,
        pla_moneda: 'ARS',
        pla_frecuencia: 1,
        pla_frecuencia_tipo: 'months',
        limites: {
            productos_publicados_max: 15,
            compras_mes_max: 120,
            usuarios_staff_max: 5,
            cupones_promocion_activos_max: 5,
            productos_cumpleanios_max: 1,
            cupones_puntos_activos_max: 1,
        },
    },
    {
        pla_id: 4,
        pla_codigo: 'loopin_plan_experto',
        pla_nombre: 'Plan Experto',
        pla_descripcion: 'Plan avanzado para negocios con mayor volumen operativo',
        pla_precio: 35000,
        pla_moneda: 'ARS',
        pla_frecuencia: 1,
        pla_frecuencia_tipo: 'months',
        limites: {
            productos_publicados_max: 50,
            compras_mes_max: 350,
            usuarios_staff_max: 15,
            cupones_promocion_activos_max: 10,
            productos_cumpleanios_max: 1,
            cupones_puntos_activos_max: 5,
        },
    },
    {
        pla_id: 5,
        pla_codigo: PREMIUM_PLAN_CODE,
        pla_nombre: 'Plan Empresa',
        pla_descripcion: 'Plan para empresas con alto volumen de ventas y equipos grandes',
        pla_precio: 50000,
        pla_moneda: 'ARS',
        pla_frecuencia: 1,
        pla_frecuencia_tipo: 'months',
        limites: {
            productos_publicados_max: null,
            compras_mes_max: null,
            usuarios_staff_max: null,
            cupones_promocion_activos_max: null,
            productos_cumpleanios_max: 1,
            cupones_puntos_activos_max: null,
        },
    },
];
