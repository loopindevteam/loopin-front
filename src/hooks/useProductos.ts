"use client";

import {
    useProductosCatalogQuery,
    CATALOG_LIMITE,
} from '@/hooks/useProductosCatalogQuery';
import { useProductosSucursalQuery } from '@/hooks/useProductosSucursalQuery';
import {
    useProductoMutations,
    type ProductoUpdateData,
} from '@/hooks/useProductoMutations';
import type { ProductoEndpoints, ProductoApiResponse } from '@/types/product';
import type { ListSearchParams } from '@/lib/server/page/parseListSearchParams';

export { CATALOG_LIMITE };
export type { ProductoUpdateData };

export interface UseProductosConfig {
    endpoints?: Partial<ProductoEndpoints>;
    initialPageSize?: number;
    mode?: 'general' | 'sucursal' | 'by_sucursal_id';
    sucursalId?: number;
    negocioId?: number;
    enabled?: boolean;
    /** Prefetch RSC — tabla ya procesada para primer render */
    initialServerData?: ProductoApiResponse;
    /** Respuesta cruda del API (sin filtro local) */
    initialApiPage?: ProductoApiResponse;
    initialListParams?: ListSearchParams;
    /** Sincroniza page/search/sort con la URL (encargado /res/productos) */
    syncUrl?: boolean;
    /** Filtros controlados externamente (p. ej. URL del catálogo cliente) */
    controlledSearch?: string;
    controlledCategory?: number | null;
}

/**
 * Composición delgada por `mode`:
 * - `'general'` / `'by_sucursal_id'` → `useProductosCatalogQuery` (catálogo, sin syncUrl).
 * - `'sucursal'` → `useProductosSucursalQuery` (tabla del encargado, con o sin syncUrl).
 * - `useProductoMutations` (create/update/delete) siempre se monta, igual que en el hook
 *   original (que también montaba las 3 mutations sin importar el modo).
 *
 * Ambas queries se montan siempre (cada una gatea su propio `useQuery`/`useInfiniteQuery` con
 * `enabled` según `mode`) — así se comportaba el hook original, que también montaba
 * `useInfiniteQuery` y `useQuery` en simultáneo con `enabled` mutuamente excluyentes.
 */
export const useProductos = (config: UseProductosConfig = {}) => {
    const { mode = 'general' } = config;

    const catalog = useProductosCatalogQuery({
        ...config,
        mode: mode === 'sucursal' ? 'general' : mode,
        enabled: (config.enabled ?? true) && mode !== 'sucursal',
    });

    const sucursal = useProductosSucursalQuery({
        ...config,
        enabled: (config.enabled ?? true) && mode === 'sucursal',
    });

    const mutations = useProductoMutations({ mode });

    if (mode === 'sucursal') {
        return {
            ...sucursal,
            ...mutations,
            mode,
            hasNextCatalogPage: false,
            fetchNextCatalogPage: () => Promise.resolve(),
            isFetchingNextCatalogPage: false,
            catalogTotalCount: undefined as number | undefined,
            catalogLimite: CATALOG_LIMITE,
        };
    }

    return {
        ...catalog,
        ...mutations,
        mode,
    };
};
