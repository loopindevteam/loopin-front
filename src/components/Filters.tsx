"use client";
import { Search } from "lucide-react";
import Icon from "./ui/Icon";
import Input from "./ui/inputs/Input";
import { TOOLBAR_CONTROL_INPUT_CLASS } from "./table/tableToolbarConstants";
import { useProductFilters } from "@/hooks/useProductFilters";

export default function Filters() {
    const {
        searchTerm,
        pointsSortOrder,
        showAdvancedFilters,
        sortIcon,
        sortTitle,
        handleChange,
        togglePointsSort,
        toggleAdvancedFilters,
        clearFilters,
    } = useProductFilters();

    return (
        <div className="w-full">
            <div className="flex w-full items-center justify-between gap-1.5 sm:gap-2">
                <div className="min-w-0 flex-1 sm:flex-1">
                    <Input
                        name="buscar"
                        placeholder="Buscar producto…"
                        icon={<Search className="size-4 shrink-0" />}
                        value={searchTerm}
                        onChange={handleChange}
                        allowOnlyLetters
                        variant="desktop"
                        compact
                        className={TOOLBAR_CONTROL_INPUT_CLASS}
                        aria-label="Buscar producto"
                    />
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                    <Icon
                        name={sortIcon}
                        size="sm"
                        backgroundColor={
                            pointsSortOrder !== "none"
                                ? "var(--lp-color-action-primary)"
                                : "var(--lp-color-surface-subtle)"
                        }
                        iconColor={
                            pointsSortOrder !== "none"
                                ? "var(--lp-color-action-on-primary)"
                                : "var(--lp-color-text-secondary)"
                        }
                        ariaLabel={sortTitle}
                        onClick={togglePointsSort}
                    />

                    <Icon
                        name={showAdvancedFilters ? "check" : "funnel"}
                        size="sm"
                        backgroundColor={
                            showAdvancedFilters
                                ? "var(--lp-color-action-primary)"
                                : "var(--lp-color-surface-subtle)"
                        }
                        iconColor={
                            showAdvancedFilters
                                ? "var(--lp-color-action-on-primary)"
                                : "var(--lp-color-text-secondary)"
                        }
                        ariaLabel={showAdvancedFilters ? 'Limpiar todos los filtros' : 'Mostrar más filtros'}
                        onClick={showAdvancedFilters ? clearFilters : toggleAdvancedFilters}
                    />
                </div>
            </div>

            {showAdvancedFilters && (
                <div className="mt-2 rounded-lg border bg-gray-50 p-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-medium text-gray-700 sm:text-xs">Filtros activos:</span>

                            {searchTerm && (
                                <span className="rounded-full bg-rose-100 px-1.5 py-0.5 text-[10px] text-rose-700 sm:text-xs">
                                    Búsqueda: &quot;{searchTerm}&quot;
                                </span>
                            )}

                            {pointsSortOrder !== 'none' && (
                                <span className="rounded-full bg-blue-100 px-1.5 py-0.5 text-[10px] text-blue-700 sm:text-xs">
                                    Puntos: {pointsSortOrder === 'asc' ? 'Menor a mayor' : 'Mayor a menor'}
                                </span>
                            )}

                            {!searchTerm && pointsSortOrder === 'none' && (
                                <span className="text-xs text-gray-500 italic">
                                    No hay filtros activos
                                </span>
                            )}
                        </div>

                        <button type="button"
                            onClick={clearFilters}
                            className="text-xs text-rose-600 hover:text-rose-800 font-medium"
                        >
                            Limpiar todo
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
