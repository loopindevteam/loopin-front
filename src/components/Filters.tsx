"use client";
import { Search } from "lucide-react";
import Icon from "./ui/Icon";
import Input from "./ui/inputs/Input";
import { useSearchStore } from "@/stores/useSearchStore";
import { useEffect } from "react";

export default function Filters() {
    const searchTerm = useSearchStore((state) => state.searchTerm);
    const setSearchTerm = useSearchStore((state) => state.setSearchTerm);
    const clearSearchTerm = useSearchStore((state) => state.clearSearchTerm);

    const pointsSortOrder = useSearchStore((state) => state.pointsSortOrder);
    const togglePointsSort = useSearchStore((state) => state.togglePointsSort);
    const showAdvancedFilters = useSearchStore((state) => state.showAdvancedFilters);
    const toggleAdvancedFilters = useSearchStore((state) => state.toggleAdvancedFilters);
    const clearFilters = useSearchStore((state) => state.clearFilters);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
    };

    const getSortIcon = () => {
        switch (pointsSortOrder) {
            case 'asc':
                return 'up';
            case 'desc':
                return 'down';
            default:
                return 'minus';
        }
    };

    useEffect(() => {
        if (searchTerm.length > 0) {
            clearSearchTerm();
        }
    }, []);

    return (
        <div className="w-full">
            <div className="flex w-full items-center justify-between gap-1.5 sm:gap-2">
                {/* Input de búsqueda - toma más espacio en desktop */}
                <div className="min-w-0 flex-1 sm:flex-1">
                    <Input
                        name="buscar"
                        placeholder="Buscar producto…"
                        icon={<Search className="size-4 shrink-0" />}
                        value={searchTerm}
                        onChange={handleChange}
                        allowOnlyLetters
                        compact
                    />
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                    {/* Botón de ordenamiento por puntos */}
                    <button
                        type="button"
                        onClick={togglePointsSort}
                        title={
                            pointsSortOrder === 'asc'
                                ? 'Ordenar por puntos: Mayor a menor'
                                : pointsSortOrder === 'desc'
                                    ? 'Quitar ordenamiento'
                                    : 'Ordenar por puntos: Menor a mayor'
                        }
                    >
                        <Icon
                            name={getSortIcon()}
                            size="sm"
                            backgroundColor={pointsSortOrder !== 'none' ? "var(--rose)" : "var(--violet-50)"}
                            iconColor="var(--white)"
                            onClick={togglePointsSort}
                        />
                    </button>

                    {/* Botón de filtros avanzados / limpiar filtros */}
                    <button
                        type="button"
                        onClick={showAdvancedFilters ? clearFilters : toggleAdvancedFilters}
                        title={showAdvancedFilters ? 'Limpiar todos los filtros' : 'Mostrar más filtros'}
                    >
                        <Icon
                            name={showAdvancedFilters ? "check" : "funnel"}
                            size="sm"
                            backgroundColor={showAdvancedFilters ? "var(--rose)" : "var(--violet-200)"}
                            iconColor="var(--white)"
                            onClick={showAdvancedFilters ? clearFilters : toggleAdvancedFilters}
                        />
                    </button>
                </div>
            </div>

            {/* NUEVO: Panel de filtros avanzados (expandible) */}
            {showAdvancedFilters && (
                <div className="mt-2 rounded-lg border bg-gray-50 p-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-medium text-gray-700 sm:text-xs">Filtros activos:</span>

                            {searchTerm && (
                                <span className="rounded-full bg-rose-100 px-1.5 py-0.5 text-[10px] text-rose-700 sm:text-xs">
                                    Búsqueda: "{searchTerm}"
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

                        <button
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