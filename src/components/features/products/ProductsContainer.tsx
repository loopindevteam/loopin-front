import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { SearchX, AlertCircle, UtensilsCrossed, PackageOpen, ChevronDown, ChevronUp } from "lucide-react";
import Product from "./Product";
import Button from "@/components/ui/buttons/Button";
import ProductsContainerSkeleton from "@/components/skeletons/ProductsContainerSkeleton";
import { useProductsCatalog } from "@/hooks/useProductsCatalog";
import { useProductFilters } from "@/hooks/useProductFilters";

interface ProductsContainerProps {
    sucursalId?: number;
    negocioId?: number;
    /** When listing a single commerce, hide the branch badge (redundant). Default: hide if scoped. */
    showCommerceBadge?: boolean;
}

function ProductsEmptyState({
    icon: Icon,
    title,
    description,
    action,
}: {
    icon: LucideIcon;
    title: string;
    description?: string;
    action?: ReactNode;
}) {
    return (
        <div className="col-span-full flex flex-col items-center justify-center px-4 py-14 text-center">
            <div className="mb-4 rounded-full bg-[var(--lp-color-surface-subtle)] p-4">
                <Icon
                    className="size-8 text-[var(--lp-color-text-secondary)]"
                    aria-hidden
                />
            </div>
            <h3 className="text-base font-semibold text-[var(--lp-color-text)]">
                {title}
            </h3>
            {description ? (
                <p className="mt-1 max-w-xs text-sm text-[var(--lp-color-text-secondary)]">
                    {description}
                </p>
            ) : null}
            {action ? <div className="mt-4">{action}</div> : null}
        </div>
    );
}

export default function ProductsContainer({
    sucursalId,
    negocioId,
    showCommerceBadge = !(sucursalId != null && negocioId != null),
}: ProductsContainerProps) {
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
    const { clearFilters } = useProductFilters();

    if (loading) {
        return <ProductsContainerSkeleton />;
    }

    if (error) {
        return (
            <div className="col-span-full flex flex-col items-center justify-center px-4 py-14 text-center">
                <div className="mb-4 rounded-full bg-[var(--rose)]/10 p-4">
                    <AlertCircle className="size-8 text-[var(--rose)]" aria-hidden />
                </div>
                <h3 className="text-base font-semibold text-[var(--rose)]">
                    Error al cargar productos
                </h3>
                <p className="mt-1 max-w-xs text-sm text-[var(--lp-color-text-secondary)]">
                    {error}
                </p>
            </div>
        );
    }

    if (totalProducts === 0) {
        if (searchTerm || selectedCategoryId || pointsSortOrder !== "none") {
            return (
                <ProductsEmptyState
                    icon={SearchX}
                    title="Sin resultados"
                    description="Probá otra búsqueda o limpiá los filtros"
                    action={
                        <Button
                            variant="secondary"
                            size="sm"
                            rounded="md"
                            onClick={clearFilters}
                        >
                            Limpiar filtros
                        </Button>
                    }
                />
            );
        }

        if (restaurantSelected) {
            return (
                <ProductsEmptyState
                    icon={UtensilsCrossed}
                    title="Sin productos en este comercio"
                    description="Este lugar todavía no tiene productos cargados"
                />
            );
        }

        return (
            <ProductsEmptyState
                icon={PackageOpen}
                title="No hay productos disponibles"
                description="Volvé más tarde o explorá otro comercio"
            />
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
                        showCommerceBadge={showCommerceBadge}
                    />
                ))}
            </div>

            <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-4 items-stretch gap-4">
                {visibleProducts.map((product) => (
                    <Product
                        key={product.pro_id}
                        product={product}
                        puntos={puntosDisponibles}
                        hasRestaurantSelected={hasRestaurantSelected}
                        showCommerceBadge={showCommerceBadge}
                    />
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
                                rounded="full"
                                onClick={() => void handleLoadMore()}
                                disabled={isFetchingNextCatalogPage}
                                className="!flex !items-center !gap-1.5 !border !border-[var(--violet-100)] !bg-[var(--violet-50)] !px-4 !py-1.5 !text-xs !font-semibold !text-[var(--violet)] hover:!bg-[var(--violet-100)]"
                            >
                                <span>{isFetchingNextCatalogPage ? 'Cargando…' : 'Ver más'}</span>
                                <ChevronDown size={14} className="shrink-0" />
                            </Button>
                        )}

                        {canShowLess && (
                            <Button
                                variant="secondary"
                                size="sm"
                                rounded="full"
                                onClick={handleShowLess}
                                className="!flex !items-center !gap-1.5 !border !border-[var(--violet-100)] !bg-[var(--violet-50)] !px-4 !py-1.5 !text-xs !font-semibold !text-[var(--violet)] hover:!bg-[var(--violet-100)]"
                            >
                                <span>Ver menos</span>
                                <ChevronUp size={14} className="shrink-0" />
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
