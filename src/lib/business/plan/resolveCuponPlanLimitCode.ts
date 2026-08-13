import type { PlanLimitCode } from '@/lib/business/plan/constants';
import type { TipoCuponView } from '@/types/codigos';

export function resolveCuponPlanLimitCode(tipoVista: TipoCuponView): PlanLimitCode {
    switch (tipoVista) {
        case 'promocional':
            return 'cupones_promocion_activos_max';
        case 'puntos':
            return 'cupones_puntos_activos_max';
        default:
            return 'cupones_promocion_activos_max';
    }
}
