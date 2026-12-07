import { useCallback, useMemo, useState } from 'react';

import { useTarjetas } from '@/hooks/useTarjetas';

import { useProductos, CATALOG_LIMITE } from '@/hooks/useProductos';

import { useSelectedRestaurant } from '@/hooks/useSelectedRestaurant';

import { useUserSearchParamsOptional } from '@/lib/client/UserSearchParamsContext';

import { useRestauranteSeleccionadoStore } from '@/stores/useRestaurantSeleccionado';

interface UseProductsCatalogOptions {
    sucursalId?: number;
    negocioId?: number;
}

export function useProductsCatalog({ sucursalId, negocioId }: UseProductsCatalogOptions) {
    const urlParams = useUserSearchParamsOptional();

    const searchTerm = urlParams?.searchTerm ?? '';
    const selectedCategoryId = urlParams?.categoria ?? null;
    const pointsSortOrder = urlParams?.pointsSortOrder ?? 'none';

    const restaurantSelected = useSelectedRestaurant();
    const restauranteSeleccionado = useRestauranteSeleccionadoStore((s) => s.restauranteSeleccionado);

    const [visibleCountBase, setVisibleCountBase] = useState(CATALOG_LIMITE);

    const {
        tableConfig,
        hasNextCatalogPage,
        fetchNextCatalogPage,
        isFetchingNextCatalogPage,
        catalogTotalCount,
        catalogLimite,
        refresh,
    } = useProductos({
        mode: negocioId && sucursalId ? 'by_sucursal_id' : restauranteSeleccionado ? 'by_sucursal_id' : 'general',
        negocioId: negocioId || restauranteSeleccionado?.neg_id,
        sucursalId: sucursalId || restauranteSeleccionado?.suc_id,
        controlledSearch: searchTerm,
        controlledCategory: selectedCategoryId,
    });

    const { getTarjetaBySucursal } = useTarjetas();

    const tarjetaActual = useMemo(() => {
        if (restauranteSeleccionado) {
            return getTarjetaBySucursal(restauranteSeleccionado.suc_id, restauranteSeleccionado.neg_id);
        }
        if (sucursalId && negocioId) {
            return getTarjetaBySucursal(sucursalId, negocioId);
        }
        return undefined;
    }, [restauranteSeleccionado, getTarjetaBySucursal, sucursalId, negocioId]);

    const { data: productos, loading, error } = tableConfig;
    const pageSize = Math.max(1, catalogLimite);

    const filterResetKey =
        `${searchTerm}|${selectedCategoryId}|${pointsSortOrder}|${restaurantSelected?.suc_id ?? ''}|${pageSize}`;

    const [storedFilterResetKey, setStoredFilterResetKey] = useState(filterResetKey);

    if (filterResetKey !== storedFilterResetKey) {
        setStoredFilterResetKey(filterResetKey);
        setVisibleCountBase(pageSize);
    }

    const puntosDisponibles = useMemo(() => {
        if (sucursalId && negocioId) {
            const tarjetaPaginaActual = getTarjetaBySucursal(sucursalId, negocioId);
            return tarjetaPaginaActual?.tar_puntos_disponibles || 0;
        }
        return tarjetaActual?.tar_puntos_disponibles || 0;
    }, [sucursalId, negocioId, tarjetaActual, getTarjetaBySucursal]);

    // sucursalId/negocioId llegan cuando ya estamos en la página de detalle de
    // ese comercio (ver ComercioDetailPageClient) - ahí el comercio "elegido"
    // es implícito, no hace falta pasar por el selector global.
    const hasRestaurantSelected = !!(restauranteSeleccionado || tarjetaActual || (sucursalId && negocioId));

    const processedProducts = useMemo(() => {
        let filteredProducts = productos;

        if (restaurantSelected) {
            filteredProducts = productos.filter((product) => product.suc_id === restaurantSelected.suc_id);
        }

        if (pointsSortOrder !== 'none') {
            filteredProducts = filteredProducts.toSorted((a, b) => {
                if (pointsSortOrder === 'asc') {
                    return a.pro_puntos_canje - b.pro_puntos_canje;
                }
                return b.pro_puntos_canje - a.pro_puntos_canje;
            });
        }

        return filteredProducts;
    }, [productos, restaurantSelected, pointsSortOrder]);

    const totalProducts = processedProducts.length;
    const visibleCount =
        totalProducts > 0 ? Math.min(visibleCountBase, totalProducts) : visibleCountBase;

    const visibleProducts = useMemo(
        () => processedProducts.slice(0, visibleCount),
        [processedProducts, visibleCount]
    );

    // El modo 'general' no manda search/categoria al backend (ver
    // useProductos) - ese filtro corre 100% client-side sobre lo que ya se
    // trajo. Con un filtro activo, "hay más páginas en el backend" no es lo
    // mismo que "hay más resultados para lo que estás buscando": ofrecer
    // "Ver más" ahí es engañoso (puede traer 20 productos nuevos y ninguno
    // matchear). Solo se ofrece cuando no hay filtro activo, donde cada
    // ítem nuevo SÍ es relevante.
    const isFiltering = Boolean(searchTerm || selectedCategoryId);
    const hasMoreLocal = visibleCount < totalProducts;
    const needsServerPage =
        !isFiltering && Boolean(hasNextCatalogPage) && visibleCount >= totalProducts && totalProducts > 0;
    const hasMore = hasMoreLocal || needsServerPage;
    const canShowLess = visibleCount > pageSize;
    const showPaginationControls = totalProducts > pageSize || canShowLess || needsServerPage;

    const handleLoadMore = useCallback(async () => {
        if (visibleCount < totalProducts) {
            setVisibleCountBase((prev) => Math.min(prev + pageSize, totalProducts));
            return;
        }

        if (!isFiltering && hasNextCatalogPage) {
            await fetchNextCatalogPage();
            setVisibleCountBase((prev) => prev + pageSize);
        }
    }, [visibleCount, totalProducts, pageSize, isFiltering, hasNextCatalogPage, fetchNextCatalogPage]);

    const handleShowLess = useCallback(() => {
        setVisibleCountBase(pageSize);
        const filterSection = document.getElementById('filter-category-section');
        if (filterSection) {
            filterSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [pageSize]);

    /** Forces at least `min` items into the visible slice (e.g. to reveal a specific product to scroll to). */
    const expandVisibleCount = useCallback((min: number) => {
        setVisibleCountBase((prev) => Math.max(prev, min));
    }, []);

    return {
        loading,
        error,
        refresh,
        searchTerm,
        selectedCategoryId,
        pointsSortOrder,
        restaurantSelected,
        puntosDisponibles,
        hasRestaurantSelected,
        processedProducts,
        visibleProducts,
        totalProducts,
        catalogTotalCount,
        isFetchingNextCatalogPage,
        hasMore,
        canShowLess,
        showPaginationControls,
        handleLoadMore,
        handleShowLess,
        expandVisibleCount,
    };
}
