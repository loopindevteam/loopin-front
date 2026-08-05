"use client";
import Icon from "@/components/ui/Icon";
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

    return (
        <>
            <div className="md:hidden">
                <HeroLayout>
                    <div className="flex items-center justify-between w-full">
                        <BackButton />
                    </div>

                    <div className="flex items-start justify-between w-full flex-col gap-3">
                        <h3 className="text-2xl font-semibold text-white">{title}</h3>

                        {hasItems && (
                            <>
                                <div className="flex items-center justify-between w-full gap-2">
                                    <Input
                                        name="buscar"
                                        type="text"
                                        placeholder="Busque un comercio aquí"
                                        icon={<Search />}
                                        value={searchTerm}
                                        onChange={handleChange}
                                        allowOnlyLetters
                                    />
                                    <span title={getSortTooltip()}>
                                        <Icon
                                            name={nameOrder === 'asc' ? 'up' : 'down'}
                                            backgroundColor="var(--violet-200)"
                                            ariaLabel={getSortTooltip()}
                                            onClick={toggleNameOrder}
                                        />
                                    </span>
                                </div>

                                {hasCategoryFilter && (
                                    <div className="w-full">
                                        <Select
                                            options={selectOptions}
                                            value={selectedValue}
                                            onCustomChange={handleCategoryChange}
                                            aria-label="Categoría"
                                            compact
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
                            </>
                        )}
                    </div>
                </HeroLayout>
            </div>

            <div className="hidden md:block">
                <GradientCard>
                    <div className="flex flex-col gap-4">
                        <BackButton />
                        <h1 className="text-[var(--violet)] text-2xl font-semibold">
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
                                        className={`flex items-center gap-2 px-4 py-2 border rounded-lg transition-colors ${nameOrder !== 'none'
                                                ? 'bg-[var(--violet)] text-white border-[var(--violet)]'
                                                : 'bg-white border-[var(--violet-100)] text-[var(--violet)] hover:bg-[var(--violet-50)]'
                                            }`}
                                        onClick={toggleNameOrder}
                                        title={getSortTooltip()}
                                    >
                                        {nameOrder === 'asc' && <ArrowUp size={16} />}
                                        {nameOrder === 'desc' && <ArrowDown size={16} />}
                                        {nameOrder === 'none' && <ArrowUpDown size={16} />}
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
                                                variant="desktop"
                                                compact
                                            />
                                        </div>
                                    )}
                                </div>

                                {(searchTerm || nameOrder !== 'none' || selectedValue !== 0) && (
                                    <div className="flex flex-wrap gap-2 text-sm">
                                        {searchTerm && (
                                            <span className="bg-[var(--violet-50)] text-[var(--violet)] px-2 py-1 rounded text-xs">
                                                Buscando: &quot;{searchTerm}&quot;
                                            </span>
                                        )}
                                        {nameOrder !== 'none' && (
                                            <span className="bg-[var(--violet-50)] text-[var(--violet)] px-2 py-1 rounded text-xs">
                                                Orden: {nameOrder === 'asc' ? 'A-Z' : 'Z-A'}
                                            </span>
                                        )}
                                        {selectedValue !== 0 && selectedCategoryLabel && (
                                            <span className="bg-[var(--violet-50)] text-[var(--violet)] px-2 py-1 rounded text-xs">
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
