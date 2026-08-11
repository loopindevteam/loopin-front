"use client";
import Input from "@/components/ui/inputs/Input";
import { Select } from "@/components/ui/inputs/Select";
import GradientCard from "./GradientCard";
import { Search, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import HeroLayout from "./layouts/HeroLayout";
import BackButton from "./ui/buttons/BackButton";
import { useUserSearchParams } from "@/lib/client/UserSearchParamsContext";
import { useFilterCategory } from "@/hooks/useFilterCategory";

interface HeroRestProps {
    title: string;
    /** Si no hay nada para buscar/ordenar (p. ej. 0 comercios adheridos), no tiene sentido mostrar los controles. */
    hasItems?: boolean;
}

export default function HeroRest({ title, hasItems = true }: HeroRestProps) {
    const {
        searchTerm,
        setSearchTerm,
        nameOrder,
        toggleNameOrder,
    } = useUserSearchParams();

    const {
        isLoadingRubros,
        errorRubros,
        selectedValue,
        selectOptions,
        handleCategoryChange,
    } = useFilterCategory();

    const selectedCategoryLabel = selectOptions.find(
        (option) => option.value === selectedValue
    )?.label;
    const hasCategoryFilter =
        !isLoadingRubros && !errorRubros && selectOptions.length > 1;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
    };

    const getSortTooltip = () => {
        switch (nameOrder) {
            case 'asc': return 'Ordenado A-Z (click para Z-A)';
            case 'desc': return 'Ordenado Z-A (click para quitar orden)';
            default: return 'Click para ordenar A-Z';
        }
    };

    const sortIcon =
        nameOrder === 'asc' ? (
            <ArrowUp size={16} aria-hidden />
        ) : nameOrder === 'desc' ? (
            <ArrowDown size={16} aria-hidden />
        ) : (
            <ArrowUpDown size={16} aria-hidden />
        );

    return (
        <>
            <div className="md:hidden">
                <HeroLayout>
                    <div className="flex w-full items-center justify-between">
                        <BackButton />
                    </div>

                    <h3 className="w-full truncate text-center text-xl font-semibold text-white sm:text-2xl">
                        {title}
                    </h3>

                    {hasItems && (
                        <div data-hero-expand className="flex w-full flex-col gap-3">
                                <div className="flex items-center justify-between w-full gap-2">
                                    <Input
                                        name="buscar"
                                        type="text"
                                        placeholder="Busque un comercio aquí"
                                        icon={<Search />}
                                        value={searchTerm}
                                        onChange={handleChange}
                                        allowOnlyLetters
                                        variant="onBrand"
                                    />
                                    <button
                                        type="button"
                                        onClick={toggleNameOrder}
                                        title={getSortTooltip()}
                                        aria-label={getSortTooltip()}
                                        className={`flex shrink-0 items-center gap-1.5 rounded-[var(--lp-radius-md)] border px-3 py-2 text-sm font-medium text-white transition-colors ${
                                            nameOrder !== 'none'
                                                ? 'border-white/40 bg-white/25'
                                                : 'border-white/25 bg-white/15 hover:bg-white/20'
                                        }`}
                                    >
                                        {sortIcon}
                                        Ordenar
                                    </button>
                                </div>

                                {hasCategoryFilter && (
                                    <div className="w-full">
                                        <Select
                                            options={selectOptions}
                                            value={selectedValue}
                                            onCustomChange={handleCategoryChange}
                                            aria-label="Categoría"
                                            variant="onBrand"
                                        />
                                    </div>
                                )}

                                {(searchTerm || nameOrder !== 'none' || selectedValue !== 0) && (
                                    <div className="flex flex-wrap gap-2">
                                        {searchTerm && (
                                            <span className="bg-white/20 text-white text-xs px-2 py-1 rounded-full">
                                                Buscar: &quot;{searchTerm}&quot;
                                            </span>
                                        )}
                                        {nameOrder !== 'none' && (
                                            <span className="bg-white/20 text-white text-xs px-2 py-1 rounded-full">
                                                Orden: {nameOrder === 'asc' ? 'A-Z' : 'Z-A'}
                                            </span>
                                        )}
                                        {selectedValue !== 0 && selectedCategoryLabel && (
                                            <span className="bg-white/20 text-white text-xs px-2 py-1 rounded-full">
                                                Categoría: {selectedCategoryLabel}
                                            </span>
                                        )}
                                    </div>
                                )}
                        </div>
                    )}
                </HeroLayout>
            </div>

            <div className="hidden md:block">
                <GradientCard>
                    <div className="flex flex-col gap-4">
                        <BackButton />
                        <h1 className="text-xl font-semibold text-[var(--lp-color-text)] md:text-2xl">
                            {title}
                        </h1>

                        {hasItems && (
                            <>
                                <div className="flex items-center gap-3">
                                    <div className="flex-1">
                                        <Input
                                            name="buscar"
                                            type="text"
                                            placeholder="Busque un comercio aquí"
                                            icon={<Search />}
                                            value={searchTerm}
                                            onChange={handleChange}
                                            allowOnlyLetters
                                        />
                                    </div>

                                    <button type="button"
                                        className={`flex items-center gap-2 px-4 py-2 border rounded-[var(--lp-radius-md)] transition-colors ${nameOrder !== 'none'
                                                ? 'bg-[var(--lp-color-action-primary)] text-[var(--lp-color-action-on-primary)] border-transparent'
                                                : 'bg-[var(--lp-color-surface)] border-[var(--lp-color-border)] text-[var(--lp-color-text)] hover:bg-[var(--lp-color-surface-subtle)]'
                                            }`}
                                        onClick={toggleNameOrder}
                                        title={getSortTooltip()}
                                    >
                                        {sortIcon}
                                        Ordenar
                                        {nameOrder !== 'none' && (
                                            <span className="text-xs">
                                                {nameOrder === 'asc' ? '(A-Z)' : '(Z-A)'}
                                            </span>
                                        )}
                                    </button>

                                    {hasCategoryFilter && (
                                        <div className="w-56 shrink-0">
                                            <Select
                                                options={selectOptions}
                                                value={selectedValue}
                                                onCustomChange={handleCategoryChange}
                                                aria-label="Categoría"
                                                variant="input"
                                            />
                                        </div>
                                    )}
                                </div>

                                {(searchTerm || nameOrder !== 'none' || selectedValue !== 0) && (
                                    <div className="flex flex-wrap gap-2 text-sm">
                                        {searchTerm && (
                                            <span className="bg-[var(--lp-color-surface-subtle)] text-[var(--lp-color-text)] px-2 py-1 rounded text-xs border border-[var(--lp-color-border)]">
                                                Buscando: &quot;{searchTerm}&quot;
                                            </span>
                                        )}
                                        {nameOrder !== 'none' && (
                                            <span className="bg-[var(--lp-color-surface-subtle)] text-[var(--lp-color-text)] px-2 py-1 rounded text-xs border border-[var(--lp-color-border)]">
                                                Orden: {nameOrder === 'asc' ? 'A-Z' : 'Z-A'}
                                            </span>
                                        )}
                                        {selectedValue !== 0 && selectedCategoryLabel && (
                                            <span className="bg-[var(--lp-color-surface-subtle)] text-[var(--lp-color-text)] px-2 py-1 rounded text-xs border border-[var(--lp-color-border)]">
                                                Categoría: {selectedCategoryLabel}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </GradientCard>
            </div>
        </>
    );
}
