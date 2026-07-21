export const FREE_PLAN_CODE = 'loopin_plan_gratis';
export const PREMIUM_PLAN_CODE = 'loopin_plan_empresa';

export const WARNING_THRESHOLD = 0.8;

export const PLAN_LIMIT_CODES = [
    'productos_publicados_max',
    'compras_mes_max',
    'usuarios_staff_max',
    'cupones_promocion_activos_max',
    'cupones_cumpleanios_activos_max',
    'cupones_puntos_activos_max',
] as const;

export type PlanLimitCode = (typeof PLAN_LIMIT_CODES)[number];
