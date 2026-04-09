import Product from "./Product";
import Button from "./ui/buttons/Button";
import { useSelectedRestaurant } from "@/hooks/useSelectedRestaurant";
import { useSearchStore } from "@/stores/useSearchStore";
import { useProductos, CATALOG_LIMITE } from "@/hooks/useProductos";
import ProductsContainerSkeleton from "./skeletons/ProductsContainerSkeleton";
import { useEffect, useRef, useMemo, useState } from "react";
import { useTarjetas } from "@/hooks/useTarjetas";
import { useRestauranteSeleccionadoStore } from "@/stores/useRestaurantSeleccionado";
import { useQueryClient } from "@tanstack/react-query";
import { SearchX } from "lucide-react";

interface ProductsContainerProps {
    sucursalId?: number;
    negocioId?: number;
}

export default function ProductsContainer({ sucursalId, negocioId }: ProductsContainerProps) {
    const searchTerm = useSearchStore((s) => s.searchTerm);
    const selectedCategoryId = useSearchStore((s) => s.selectedCategoryId);
    const pointsSortOrder = useSearchStore((s) => s.pointsSortOrder);
    const restaurantSelected = useSelectedRestaurant();

    const restauranteSeleccionado = useRestauranteSeleccionadoStore(s => s.restauranteSeleccionado);

    const [visibleCount, setVisibleCount] = useState(CATALOG_LIMITE);

    const lastSearchTerm = useRef<string>("");
    const lastCategoryId = useRef<number | null>(null);

    const queryClient = useQueryClient();

    const {
        tableConfig,
        setSearch,
        setCategory,
        hasNextCatalogPage,
        fetchNextCatalogPage,
        isFetchingNextCatalogPage,
        catalogTotalCount,
        catalogLimite,
    } = useProductos({
        mode: (negocioId && sucursalId) ? 'by_sucursal_id' :
            restauranteSeleccionado ? 'by_sucursal_id' : 'general',
        negocioId: negocioId || restauranteSeleccionado?.neg_id,
        sucursalId: sucursalId || restauranteSeleccionado?.suc_id
    });

    const {
        getTarjetaBySucursal,
    } = useTarjetas();

    const tarjetaActual = useMemo(() => {
        return restauranteSeleccionado
            ? getTarjetaBySucursal(restauranteSeleccionado.suc_id, restauranteSeleccionado.neg_id)
            : (sucursalId && negocioId)
                ? getTarjetaBySucursal(sucursalId, negocioId)
                : undefined;
    }, [restauranteSeleccionado, getTarjetaBySucursal, sucursalId, negocioId]);

    const { data: productos, loading, error } = tableConfig;

    const pageSize = useMemo(() => Math.max(1, catalogLimite), [catalogLimite]);

    useEffect(() => {
        setVisibleCount(pageSize);
    }, [searchTerm, selectedCategoryId, pointsSortOrder, restaurantSelected, pageSize]);

    useEffect(() => {
        if (searchTerm !== lastSearchTerm.current) {
            lastSearchTerm.current = searchTerm;
            setSearch(searchTerm);
        }
    }, [searchTerm, setSearch]);

    useEffect(() => {
        if (selectedCategoryId !== lastCategoryId.current) {
            lastCategoryId.current = selectedCategoryId;
            setCategory(selectedCategoryId);
        }
    }, [selectedCategoryId, setCategory]);

    useEffect(() => {
        if (restauranteSeleccionado) {
            queryClient.invalidateQueries({
                queryKey: ['productos']
            });
        }
    }, [restauranteSeleccionado, queryClient]);

    const getPuntosForProduct = () => {
        // 🔥 PRIORIZAR TARJETA DE LA PÁGINA ACTUAL sobre la del store
        if (sucursalId && negocioId) {
            const tarjetaPaginaActual = getTarjetaBySucursal(sucursalId, negocioId);
            return tarjetaPaginaActual?.tar_puntos_disponibles || 0;
        }

        // Solo usar tarjeta del store si no hay parámetros específicos
        return tarjetaActual?.tar_puntos_disponibles || 0;
    };

    const processedProducts = useMemo(() => {
        let filteredProducts = productos;
        if (restaurantSelected) {
            filteredProducts = productos.filter(product => product.suc_id === restaurantSelected.suc_id);
        }

        if (pointsSortOrder !== 'none') {
            filteredProducts = [...filteredProducts].sort((a, b) => {
                const puntosA = a.pro_puntos_canje;
                const puntosB = b.pro_puntos_canje;

                if (pointsSortOrder === 'asc') {
                    return puntosA - puntosB;
                } else {
                    return puntosB - puntosA;
                }
            });
        }

        return filteredProducts;
    }, [productos, restaurantSelected, pointsSortOrder]);

    const visibleProducts = useMemo(() => {
        return processedProducts.slice(0, visibleCount);
    }, [processedProducts, visibleCount]);

    const totalProducts = processedProducts.length;

    useEffect(() => {
        if (totalProducts === 0) return;
        setVisibleCount((c) => Math.min(c, totalProducts));
    }, [totalProducts]);

    const hasMoreLocal = visibleCount < totalProducts;
    const needsServerPage =
        Boolean(hasNextCatalogPage) &&
        visibleCount >= totalProducts &&
        totalProducts > 0;
    const hasMore = hasMoreLocal || needsServerPage;
    const canShowLess = visibleCount > pageSize;

    const handleLoadMore = async () => {
        if (visibleCount < totalProducts) {
            setVisibleCount((prev) => Math.min(prev + pageSize, totalProducts));
            return;
        }
        if (hasNextCatalogPage) {
            await fetchNextCatalogPage();
            setVisibleCount((prev) => prev + pageSize);
        }
    };

    const handleShowLess = () => {
        setVisibleCount(pageSize);

        const filterSection = document.getElementById('filter-category-section');
        if (filterSection) {
            filterSection.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const renderProducts = () => {
        const productsToRender = visibleProducts;

        if (totalProducts === 0) {
            if (searchTerm || selectedCategoryId || pointsSortOrder !== 'none') {
                return (
                    <div className="col-span-full flex flex-col items-center justify-center py-12">
                        <SearchX size={48} className="mx-auto text-[var(--rose)] mb-4" />
                        <p className="text-center text-[var(--rose)] font-medium text-lg">
                            No se encontraron productos con los filtros aplicados
                        </p>
                        <div className="text-center text-gray-500 mt-2 space-y-1">
                            {searchTerm && (
                                <p>Búsqueda: &quot;{searchTerm}&quot;</p>
                            )}
                                {/* {selectedCategoryId && (
                                    <p>Categoría seleccionada</p>
                                )} */}
                            {pointsSortOrder !== 'none' && (
                                <p>Ordenado por puntos: {pointsSortOrder === 'asc' ? 'Menor a mayor' : 'Mayor a menor'}</p>
                            )}
                        </div>
                        <p className="text-center text-gray-500">
                            Probá con otros términos o quita algunos filtros
                        </p>
                    </div>
                );
            } else if (restaurantSelected) {
                return (
                    <div className="col-span-full flex flex-col items-center justify-center py-12">
                        <div className="text-6xl mb-4">🍽️</div>
                        <p className="text-center text-[var(--rose)] font-medium text-lg">
                            No hay productos disponibles en este restaurante
                        </p>
                    </div>
                );
            } else {
                return (
                    <div className="col-span-full flex flex-col items-center justify-center py-12">
                        <div className="text-6xl mb-4">📋</div>
                        <p className="text-center text-gray-500 font-medium text-lg">
                            No hay productos disponibles
                        </p>
                    </div>
                );
            }
        }

        return productsToRender.map((product) => (
            <Product
                key={product.pro_id}
                product={product}
                puntos={getPuntosForProduct()}
                hasRestaurantSelected={!!restauranteSeleccionado || !!tarjetaActual}
            />
        ));
    };

    const showPaginationControls =
        totalProducts > pageSize ||
        canShowLess ||
        needsServerPage;

    const renderPaginationControls = () => {
        if (!showPaginationControls) {
            return null;
        }

        return (
            <div className="col-span-full flex flex-col items-center gap-3 py-5">
                <div className="text-center text-xs text-gray-600 sm:text-sm">
                    <span className="font-medium">
                        {catalogTotalCount != null
                            ? `Mostrando ${visibleProducts.length} de ${Math.max(catalogTotalCount, visibleProducts.length)}`
                            : `Mostrando ${visibleProducts.length}`}
                    </span>
                </div>

                {/* Botones de control */}
                <div className="flex gap-2">
                    {hasMore && (
                        <Button
                            variant="outline"
                            size="sm"
                            rounded="lg"
                            onClick={() => void handleLoadMore()}
                            disabled={isFetchingNextCatalogPage}
                            className="flex items-center gap-1.5 !px-3 !py-1.5 !text-xs"
                        >
                            <span>{isFetchingNextCatalogPage ? 'Cargando…' : 'Ver más'}</span>
                            <svg
                                className="h-3.5 w-3.5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 9l-7 7-7-7"
                                />
                            </svg>
                        </Button>
                    )}

                    {canShowLess && (
                        <Button
                            variant="outline"
                            size="sm"
                            rounded="lg"
                            onClick={handleShowLess}
                            className="flex items-center gap-1.5 !px-3 !py-1.5 !text-xs"
                        >
                            <span>Ver menos</span>
                            <svg
                                className="h-3.5 w-3.5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M5 15l7-7 7 7"
                                />
                            </svg>
                        </Button>
                    )}
                </div>
            </div>
        );
    };

    if (loading) {
        return <ProductsContainerSkeleton />;
    }

    if (error) {
        return (
            <div className="col-span-full flex flex-col items-center justify-center py-12">
                <div className="text-6xl mb-4">⚠️</div>
                <p className="text-center text-[var(--rose)] font-medium text-lg mb-2">
                    Error al cargar productos
                </p>
                <p className="text-center text-gray-500">
                    {error}
                </p>
            </div>
        );
    }

    //! REVISAR
    return (
        <div className="grid w-full grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 items-stretch">
            {renderProducts()}
            {renderPaginationControls()}
        </div>
    );
}