import type { LucideIcon } from 'lucide-react';
import { Cake, Coins, Package, ShoppingCart, Target, Users } from 'lucide-react';
import type { PlanLimitCode } from './constants';

export const PLAN_LIMIT_ICONS: Record<PlanLimitCode, LucideIcon> = {
    productos_publicados_max: Package,
    compras_mes_max: ShoppingCart,
    usuarios_staff_max: Users,
    cupones_promocion_activos_max: Target,
    cupones_cumpleanios_activos_max: Cake,
    cupones_puntos_activos_max: Coins,
};
