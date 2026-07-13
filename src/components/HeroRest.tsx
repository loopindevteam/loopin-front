"use client";
import Icon from "@/components/ui/Icon";
import Input from "@/components/ui/inputs/Input";
import GradientCard from "./GradientCard";
import { Search, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import HeroLayout from "./layouts/HeroLayout";
import BackButton from "./ui/buttons/BackButton";
import { useUserSearchParams } from "@/lib/client/UserSearchParamsContext";
import { m } from "framer-motion";

interface HeroRestProps {
    title: string;
}

export default function HeroRest({ title }: HeroRestProps) {
    const {
        searchTerm,
        setSearchTerm,
        clearSearchTerm,
        nameOrder,
        toggleNameOrder,
    } = useUserSearchParams();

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
                        <button
                            type="button"
                            onClick={toggleNameOrder}
                            title={getSortTooltip()}
                            aria-label={getSortTooltip()}
                            className="border-0 bg-transparent p-0"
                        >
                            <Icon
                                name={nameOrder === 'asc' ? 'up' : 'down'}
                                backgroundColor="var(--violet-200)"
                                ariaLabel={getSortTooltip()}
                            />
                        </button>
                        </div>

                        {(searchTerm || nameOrder !== 'none') && (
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
                            </div>
                        )}
                    </div>
                </HeroLayout>
            </div>

            <div className="hidden md:block">
                <div className="space-y-6">
                    <GradientCard>
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-start gap-4 flex-col">
                                <BackButton />
                                <h1 className="text-[var(--violet)] text-2xl font-semibold">
                                    {title}
                                </h1>
                            </div>
                        </div>
                    </GradientCard>

                    <GradientCard delay={0.1}>
                        <div className="bg-white/70 rounded-xl p-4 border border-white/60 mb-4">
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

                                <div className="flex gap-2">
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
                                </div>
                            </div>
                        </div>

                        <div>
                            <h2 className="text-[var(--violet)] text-lg font-semibold mb-2">
                                Buscar y ordenar
                            </h2>
                            <p className="text-gray-600 text-sm">
                                Encuentra el comercio que buscas y ordena los resultados
                            </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between text-sm">
                            <div className="flex flex-wrap gap-2">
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
                            </div>
                            <span className="text-[var(--violet)] font-medium">
                                Comercios disponibles
                            </span>
                        </div>
                    </GradientCard>

                    <m.div
                        className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        <div className="flex flex-wrap gap-2 items-center">
                            <span className="text-gray-600 text-sm font-medium mr-3">
                                Acciones rápidas:
                            </span>
                            <button type="button"
                                className="px-3 py-1 bg-[var(--violet-50)] text-[var(--violet)] rounded-full text-sm hover:bg-[var(--violet-100)] transition-colors"
                                onClick={() => clearSearchTerm()}
                            >
                                Limpiar búsqueda
                            </button>
                            <button type="button"
                                className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm hover:bg-gray-200 transition-colors"
                                onClick={toggleNameOrder}
                            >
                                {nameOrder === 'none' ? 'Ordenar A-Z' :
                                    nameOrder === 'asc' ? 'Ordenar Z-A' : 'Quitar orden'}
                            </button>
                        </div>
                    </m.div>
                </div>
            </div>
        </>
    );
}
