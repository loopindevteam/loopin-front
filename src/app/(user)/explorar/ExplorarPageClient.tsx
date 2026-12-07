"use client";
import CardRest from "@/components/CardRest";
import HeroRest from "@/components/HeroRest";
import MobileLayout from "@/components/layouts/MobileLayout";
import ModalConfirmation from "@/components/modals/ModalConfirmation";
import ModalAgregarRestBody from "@/components/modals/templates/BodyAgregarRestaurante";
import Section from "@/components/Section";
import Button from "@/components/ui/buttons/Button";
import { useModalStore } from "@/stores/useModalStore";
import { Sucursal } from "@/types/sucursal";
import { useSucursales, useSucursalesCliente } from "@/hooks/useSucursales";
import { CATALOG_LIMITE } from "@/hooks/useProductos";
import { useUserSearchParams } from "@/lib/client/UserSearchParamsContext";
import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import DesktopLayout from "@/components/layouts/LayoutContent";
import { ChevronDown, ChevronUp, Store } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import { cn } from "@/utils/utils";
import QueryErrorState from '@/components/ui/QueryErrorState';

const PAGE_SIZE = CATALOG_LIMITE;

type ScopeFilter = "all" | "mine";

function filterAndSortSucursales(
    sucursales: Sucursal[],
    searchTerm: string,
    nameOrder: "none" | "asc" | "desc",
    categoria: number | null,
    isAdherida?: (sucId: number, negId: number) => boolean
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

    resultado.sort((a, b) => {
        if (isAdherida) {
            const aMine = isAdherida(a.suc_id, a.neg_id) ? 0 : 1;
            const bMine = isAdherida(b.suc_id, b.neg_id) ? 0 : 1;
            if (aMine !== bMine) return aMine - bMine;
        }

        if (nameOrder === "none") return 0;

        const nameA = a.suc_nom.toLowerCase();
        const nameB = b.suc_nom.toLowerCase();
        if (nameOrder === "asc") return nameA.localeCompare(nameB);
        return nameB.localeCompare(nameA);
    });

    return resultado;
}

export default function ExplorarPageClient() {
    const {
        sucursales: todasLasSucursales,
        loading: loadingTodas,
        error: errorTodas,
        refresh: refreshTodas,
    } = useSucursales();

    const {
        loading: loadingCliente,
        error: errorCliente,
        refresh: refreshCliente,
        isAdherida,
    } = useSucursalesCliente();

    const { searchTerm, nameOrder, categoria } = useUserSearchParams();
    const modalType = useModalStore((s) => s.modalType);
    const searchParams = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();

    const [scope, setScope] = useState<ScopeFilter>(
        searchParams.get("mine") === "1" ? "mine" : "all"
    );
    const [visibleCountBase, setVisibleCountBase] = useState(PAGE_SIZE);

    useEffect(() => {
        setScope(searchParams.get("mine") === "1" ? "mine" : "all");
    }, [searchParams]);

    const setScopeFilter = useCallback(
        (next: ScopeFilter) => {
            setScope(next);
            const params = new URLSearchParams(searchParams.toString());
            if (next === "mine") params.set("mine", "1");
            else params.delete("mine");
            const qs = params.toString();
            router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
        },
        [pathname, router, searchParams]
    );

    const filterResetKey = `${searchTerm}|${nameOrder}|${categoria ?? ""}|${scope}|${PAGE_SIZE}`;
    const [storedFilterResetKey, setStoredFilterResetKey] = useState(filterResetKey);

    if (filterResetKey !== storedFilterResetKey) {
        setStoredFilterResetKey(filterResetKey);
        setVisibleCountBase(PAGE_SIZE);
    }

    const baseFiltradas = useMemo(
        () =>
            filterAndSortSucursales(
                todasLasSucursales,
                searchTerm,
                nameOrder,
                categoria,
                scope === "all" ? isAdherida : undefined
            ),
        [todasLasSucursales, searchTerm, nameOrder, categoria, scope, isAdherida]
    );

    const sucursalesFiltradas = useMemo(() => {
        if (scope !== "mine") return baseFiltradas;
        return baseFiltradas.filter((s) => isAdherida(s.suc_id, s.neg_id));
    }, [baseFiltradas, scope, isAdherida]);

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
                <div className="flex min-h-[50vh] items-center justify-center">
                    <p className="text-lg text-gray-500">Cargando...</p>
                </div>
            </DesktopLayout>
        );
    }

    if (error) {
        return (
            <DesktopLayout>
                <div className="mx-auto flex min-h-[50vh] max-w-xl items-center px-4">
                    <QueryErrorState
                        title="No pudimos cargar los comercios"
                        error={error}
                        onRetry={() => {
                            void refreshTodas();
                            void refreshCliente();
                        }}
                        className="w-full"
                    />
                </div>
            </DesktopLayout>
        );
    }

    return (
        <>
            <HeroRest title="Comercios disponibles" hasItems={todasLasSucursales.length > 0} />
            <MobileLayout className="!pt-2">
                <div className="mb-3 flex w-full gap-2">
                    <button
                        type="button"
                        onClick={() => setScopeFilter("all")}
                        className={cn(
                            "min-h-9 flex-1 rounded-[var(--lp-radius-md)] px-3 text-sm font-semibold transition-colors",
                            scope === "all"
                                ? "bg-[var(--lp-color-action-primary)] text-[var(--lp-color-action-on-primary)]"
                                : "border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] text-[var(--lp-color-text)]"
                        )}
                    >
                        Todas
                    </button>
                    <button
                        type="button"
                        onClick={() => setScopeFilter("mine")}
                        className={cn(
                            "min-h-9 flex-1 rounded-[var(--lp-radius-md)] px-3 text-sm font-semibold transition-colors",
                            scope === "mine"
                                ? "bg-[var(--lp-color-action-primary)] text-[var(--lp-color-action-on-primary)]"
                                : "border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] text-[var(--lp-color-text)]"
                        )}
                    >
                        Mis comercios
                    </button>
                </div>

                <Section>
                    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-2">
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
                                    scope === "mine"
                                        ? "Todavía no te adheriste a ningún comercio."
                                        : searchTerm
                                          ? `No se encontraron comercios que coincidan con "${searchTerm}"`
                                          : categoria !== null
                                            ? "No se encontraron comercios para el filtro seleccionado"
                                            : "No hay comercios disponibles en este momento. Volvé a mirar más tarde."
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
                    if (modalType === "addRest") {
                        return <ModalAgregarRestBody handleClose={handleClose} />;
                    }
                    return null;
                }}
            </ModalConfirmation>
        </>
    );
}
