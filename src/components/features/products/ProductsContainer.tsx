import Product from "./Product";
import Button from "@/components/ui/buttons/Button";
import ProductsContainerSkeleton from "@/components/skeletons/ProductsContainerSkeleton";
import { promoSliderTrackClass, promoSlideClass } from "@/components/promoSliderClasses";
import { SearchX } from "lucide-react";
import { useProductsCatalog } from "@/hooks/useProductsCatalog";

interface ProductsContainerProps {
    sucursalId?: number;
    negocioId?: number;
}

export default function ProductsContainer({ sucursalId, negocioId }: ProductsContainerProps) {
    const {
        loading,
        error,
        searchTerm,
        selectedCategoryId,
        pointsSortOrder,
        restaurantSelected,
        puntosDisponibles,
        hasRestaurantSelected,
        visibleProducts,
        totalProducts,
        catalogTotalCount,
        isFetchingNextCatalogPage,
        hasMore,
        canShowLess,
        showPaginationControls,
        handleLoadMore,
        handleShowLess,
    } = useProductsCatalog({ sucursalId, negocioId });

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
                <p className="text-center text-gray-500">{error}</p>
            </div>
        );
    }

    if (totalProducts === 0) {
        if (searchTerm || selectedCategoryId || pointsSortOrder !== 'none') {
            return (
                <div className="col-span-full flex flex-col items-center justify-center py-12">
                    <SearchX size={48} className="mx-auto text-[var(--rose)] mb-4" />
                    <p className="text-center text-[var(--rose)] font-medium text-lg">
                        No se encontraron productos con los filtros aplicados
                    </p>
                    <div className="text-center text-gray-500 mt-2 space-y-1">
                        {searchTerm && <p>Búsqueda: &quot;{searchTerm}&quot;</p>}
                        {pointsSortOrder !== 'none' && (
                            <p>Ordenado por puntos: {pointsSortOrder === 'asc' ? 'Menor a mayor' : 'Mayor a menor'}</p>
                        )}
                    </div>
                    <p className="text-center text-gray-500">
                        Probá con otros términos o quita algunos filtros
                    </p>
                </div>
            );
        }

        if (restaurantSelected) {
            return (
                <div className="col-span-full flex flex-col items-center justify-center py-12">
                    <div className="text-6xl mb-4">🍽️</div>
                    <p className="text-center text-[var(--rose)] font-medium text-lg">
                        No hay productos disponibles en este restaurante
                    </p>
                </div>
            );
        }

        return (
            <div className="col-span-full flex flex-col items-center justify-center py-12">
                <div className="text-6xl mb-4">📋</div>
                <p className="text-center text-gray-500 font-medium text-lg">
                    No hay productos disponibles
                </p>
            </div>
        );
    }

    return (
        <div className="w-full min-w-0 space-y-2">
            <div className="grid grid-cols-2 items-stretch gap-2 sm:gap-3 md:hidden">
                {visibleProducts.map((product) => (
                    <Product
                        key={product.pro_id}
                        product={product}
                        puntos={puntosDisponibles}
                        hasRestaurantSelected={hasRestaurantSelected}
                    />
                ))}
            </div>

            <div className={`hidden md:flex ${promoSliderTrackClass}`}>
                {visibleProducts.map((product) => (
                    <div key={product.pro_id} className={promoSlideClass}>
                        <Product
                            product={product}
                            puntos={puntosDisponibles}
                            hasRestaurantSelected={hasRestaurantSelected}
                        />
                    </div>
                ))}
            </div>

            {showPaginationControls && (
                <div className="flex flex-col items-center gap-3 py-5">
                    <div className="text-center text-xs text-gray-600 sm:text-sm">
                        <span className="font-medium">
                            {catalogTotalCount != null
                                ? `Mostrando ${visibleProducts.length} de ${Math.max(catalogTotalCount, visibleProducts.length)}`
                                : `Mostrando ${visibleProducts.length}`}
                        </span>
                    </div>

                    <div className="flex gap-2">
                        {hasMore && (
                            <Button
                                variant="secondary"
                                size="sm"
                                rounded="lg"
                                onClick={() => void handleLoadMore()}
                                disabled={isFetchingNextCatalogPage}
                                className="flex items-center gap-1.5 !px-3 !py-1.5 !text-xs"
                            >
                                <span>{isFetchingNextCatalogPage ? 'Cargando…' : 'Ver más'}</span>
                                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </Button>
                        )}

                        {canShowLess && (
                            <Button
                                variant="secondary"
                                size="sm"
                                rounded="lg"
                                onClick={handleShowLess}
                                className="flex items-center gap-1.5 !px-3 !py-1.5 !text-xs"
                            >
                                <span>Ver menos</span>
                                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                                </svg>
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
