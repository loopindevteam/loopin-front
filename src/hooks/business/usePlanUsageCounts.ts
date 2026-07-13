'use client';

import { useMemo } from 'react';
import type { PlanUsageCounts } from '@/lib/business/plan';
import { encargadoQueryKeys } from '@/lib/react-query/encargadoQueryKeys';
import { useCachedQueryPaginationTotal } from './useCachedQueryPaginationTotal';

/**
 * Contadores de uso para límites de plan, derivados del cache existente.
 * Cero requests extra: reacciona cuando productos/ventas ya cargaron otras vistas.
 */
export function usePlanUsageCounts(): PlanUsageCounts {
    const productosTotal = useCachedQueryPaginationTotal(
        encargadoQueryKeys.productosSucursal
    );
    const comprasTotal = useCachedQueryPaginationTotal(
        encargadoQueryKeys.comprasHistorial
    );

    return useMemo(() => {
        const usage: PlanUsageCounts = {};
        if (productosTotal !== undefined) {
            usage.productos_publicados_max = productosTotal;
        }
        if (comprasTotal !== undefined) {
            usage.compras_mes_max = comprasTotal;
        }
        return usage;
    }, [productosTotal, comprasTotal]);
}
