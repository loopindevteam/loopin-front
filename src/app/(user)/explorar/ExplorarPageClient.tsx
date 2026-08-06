"use client";
import CardRest from "@/components/CardRest";
import HeroRest from "@/components/HeroRest";
import MobileLayout from "@/components/layouts/MobileLayout";
import ModalConfirmation from "@/components/modals/ModalConfirmation";
import ModalAgregarRestBody from "@/components/modals/templates/BodyAgregarRestaurante";
import ModalConfirmationBody from "@/components/modals/templates/BodyEliminarRestaurante";
import Section from "@/components/Section";
import Button from "@/components/ui/buttons/Button";
import { useModalStore } from "@/stores/useModalStore";
import { Sucursal } from "@/types/sucursal";
import { useSucursales, useSucursalesCliente } from "@/hooks/useSucursales";
import { CATALOG_LIMITE } from "@/hooks/useProductos";
import { useUserSearchParams } from "@/lib/client/UserSearchParamsContext";
import { useCallback, useMemo, useState } from "react";
import DesktopLayout from "@/components/layouts/LayoutContent";
import { ChevronDown, ChevronUp, Store } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";

const PAGE_SIZE = CATALOG_LIMITE;

function filterAndSortSucursales(
    sucursales: Sucursal[],
    searchTerm: string,
    nameOrder: 'none' | 'asc' | 'desc',
    categoria: number | null
): Sucursal[] {
    let resultado = [...sucursales];

    if (searchTerm.trim()) {
        resultado = resultado.filter((sucursal) =>
            sucursal.suc_nom.toLowerCase().includes(searchTerm.toLowerCase().trim())
        );
    }

    if (categoria !== null) {
        resultado = resultado.filter((sucursal) => sucursal.rub_id === categoria);
    }

    if (nameOrder !== 'none') {
        resultado.sort((a, b) => {
            const nameA = a.suc_nom.toLowerCase();
            const nameB = b.suc_nom.toLowerCase();
            if (nameOrder === 'asc') return nameA.localeCompare(nameB);
            return nameB.localeCompare(nameA);
        });
    }

    return resultado;
}

export default function ExplorarPageClient() {
    const {
        sucursales: todasLasSucursales,
        loading: loadingTodas,
        error: errorTodas
    } = useSucursales();

    const {
        loading: loadingCliente,
        error: errorCliente,
        isAdherida
    } = useSucursalesCliente();

    const { searchTerm, nameOrder, categoria } = useUserSearchParams();
    const modalType = useModalStore((s) => s.modalType);

    const [visibleCountBase, setVisibleCountBase] = useState(PAGE_SIZE);

    const filterResetKey = `${searchTerm}|${nameOrder}|${categoria ?? ''}|${PAGE_SIZE}`;
    const [storedFilterResetKey, setStoredFilterResetKey] = useState(filterResetKey);

    if (filterResetKey !== storedFilterResetKey) {
        setStoredFilterResetKey(filterResetKey);
        setVisibleCountBase(PAGE_SIZE);
    }

    const sucursalesFiltradas = useMemo(
        () => filterAndSortSucursales(todasLasSucursales, searchTerm, nameOrder, categoria),
        [todasLasSucursales, searchTerm, nameOrder, categoria]
    );

    const totalSucursales = sucursalesFiltradas.length;
    const visibleCount =
        totalSucursales > 0 ? Math.min(visibleCountBase, totalSucursales) : visibleCountBase;

    const visibleSucursales = useMemo(
        () => sucursalesFiltradas.slice(0, visibleCount),
        [sucursalesFiltradas, visibleCount]
    );

    const hasMore = visibleCount < totalSucursales;
    const canShowLess = visibleCount > PAGE_SIZE;
    const showPaginationControls = totalSucursales > PAGE_SIZE || canShowLess;

    const handleLoadMore = useCallback(() => {
        setVisibleCountBase((prev) => Math.min(prev + PAGE_SIZE, totalSucursales));
    }, [totalSucursales]);

    const handleShowLess = useCallback(() => {
        setVisibleCountBase(PAGE_SIZE);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, []);

    const loading = loadingTodas || loadingCliente;
    const error = errorTodas || errorCliente;

    if (loading) {
        return (
            <DesktopLayout>
                <div className="flex items-center justify-center min-h-[50vh]">
                    <p className="text-gray-500 text-lg">Cargando...</p>
                </div>
            </DesktopLayout>
        );
    }

    if (error) {
        return (
            <DesktopLayout>
                <div className="flex items-center justify-center min-h-[50vh]">
                    <p className="text-red-500 text-lg">Error: {error}</p>
                </div>
            </DesktopLayout>
        );
    }

    return (
        <>
            <HeroRest title="Comercios disponibles" hasItems={todasLasSucursales.length > 0} />
            <MobileLayout>
                <Section>
                    <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-2 gap-3 w-full">
                        {totalSucursales > 0 ? (
                            visibleSucursales.map((sucursal) => (
                                <CardRest
                                    key={sucursal.suc_id + sucursal.neg_id}
                                    restaurant={sucursal}
                                    selected={isAdherida(sucursal.suc_id, sucursal.neg_id)}
                                />
                            ))
                        ) : (
                            <EmptyState
                                className="col-span-full"
                                icon={Store}
                                message={
                                    searchTerm
                                        ? `No se encontraron comercios que coincidan con "${searchTerm}"`
                                        : categoria !== null
                                            ? "No se encontraron comercios para el filtro seleccionado"
                                            : "No hay comercios disponibles en este momento. Intenta más tarde."
                                }
                            />
                        )}
                    </div>

                    {showPaginationControls && (
                        <div className="flex flex-col items-center gap-3 py-5">
                            <div className="text-center text-xs text-gray-600 sm:text-sm">
                                <span className="font-medium">
                                    Mostrando {visibleSucursales.length} de {totalSucursales}
                                </span>
                            </div>

                            <div className="flex gap-2">
                                {hasMore && (
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        rounded="full"
                                        onClick={handleLoadMore}
                                        className="!flex !items-center !gap-1.5 !border !border-[var(--lp-color-border)] !bg-[var(--lp-color-surface)] !px-4 !py-1.5 !text-xs !font-semibold !text-[var(--lp-color-text)] hover:!bg-[var(--lp-color-surface-subtle)]"
                                    >
                                        <span>Ver más</span>
                                        <ChevronDown size={14} className="shrink-0" />
                                    </Button>
                                )}

                                {canShowLess && (
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        rounded="full"
                                        onClick={handleShowLess}
                                        className="!flex !items-center !gap-1.5 !border !border-[var(--lp-color-border)] !bg-[var(--lp-color-surface)] !px-4 !py-1.5 !text-xs !font-semibold !text-[var(--lp-color-text)] hover:!bg-[var(--lp-color-surface-subtle)]"
                                    >
                                        <span>Ver menos</span>
                                        <ChevronUp size={14} className="shrink-0" />
                                    </Button>
                                )}
                            </div>
                        </div>
                    )}
                </Section>
            </MobileLayout>

            <ModalConfirmation>
                {(handleClose) => {
                    if (modalType === "confirmDelete") {
                        return <ModalConfirmationBody handleClose={handleClose} />;
                    }
                    if (modalType === "addRest") {
                        return <ModalAgregarRestBody handleClose={handleClose} />;
                    }
                    return null;
                }}
            </ModalConfirmation>
        </>
    );
}
