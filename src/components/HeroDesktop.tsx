"use client";

import { Store, MapPin, Users, StarIcon } from "lucide-react";
import { m, AnimatePresence } from "framer-motion";
import { Select } from "@/components/ui/inputs/Select";
import GradientCard from "@/components/GradientCard";
import { MarcaSliderItemDesktop } from "@/components/MarcaSliderItemDesktop";
import PuntosCounter from "@/components/PuntosCounter";
import { useUserSidebar } from "@/context/UserSideBarContext";
import { Sucursal } from "@/types/sucursal";
import type { Tarjeta } from "@/types/canje";
import {
    createStaggeredVariant,
    SkeletonBox,
    type LoadedSections,
} from "@/components/heroShared";

interface RestaurantOption {
    value: string;
    label: string;
}

interface HeroDesktopProps {
    loadedSections: LoadedSections;
    restauranteSeleccionado: Sucursal | null;
    tarjetaActual: Tarjeta | null | undefined;
    tituloBloqueMarcas: string;
    descripcionBloqueMarcas: string;
    mostrarCopyExplorar: boolean;
    goToExplorar: () => void;
    sucursalesSlider: Sucursal[];
    sucursalesCount: number;
    restaurantData: RestaurantOption[];
    sucursalesLoading: boolean;
    sucursalesError: unknown;
    handleRestaurantChange: (restaurantId: number | string) => void;
}

export default function HeroDesktop({
    loadedSections,
    restauranteSeleccionado,
    tarjetaActual,
    tituloBloqueMarcas,
    descripcionBloqueMarcas,
    mostrarCopyExplorar,
    goToExplorar,
    sucursalesSlider,
    sucursalesCount,
    restaurantData,
    sucursalesLoading,
    sucursalesError,
    handleRestaurantChange,
}: HeroDesktopProps) {
    const { isExpanded } = useUserSidebar();

    return (
        <div className="hidden md:block">
            <AnimatePresence>
                {loadedSections.desktopCards &&
                    restauranteSeleccionado &&
                    tarjetaActual && (
                        <m.div
                            className={`fixed top-0 right-0 left-0 z-40 flex justify-center transition-[padding-left] duration-300 ${
                                isExpanded ? "md:pl-80" : "md:pl-20"
                            }`}
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.3 }}
                        >
                            <div className="flex items-center gap-3 rounded-b-2xl bg-[var(--violet)] px-6 py-2.5 shadow-xl">
                                <StarIcon className="h-4 w-4 text-yellow-300" fill="currentColor" />
                                <PuntosCounter
                                    tarjetaActual={tarjetaActual}
                                    restauranteSeleccionado={restauranteSeleccionado}
                                >
                                    {(points) => (
                                        <span className="text-sm font-bold text-white">
                                            {points} puntos en {restauranteSeleccionado.suc_nom}
                                        </span>
                                    )}
                                </PuntosCounter>
                            </div>
                        </m.div>
                    )}
            </AnimatePresence>

            <m.div
                className={`space-y-4 transition-all duration-300 ${
                    loadedSections.desktopCards && restauranteSeleccionado && tarjetaActual
                        ? "pt-12"
                        : ""
                }`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
            >
                <m.div {...createStaggeredVariant(0)}>
                    <GradientCard delay={0}>
                        {loadedSections.brands ? (
                            <>
                                {mostrarCopyExplorar ? (
                                    <button
                                        type="button"
                                        onClick={goToExplorar}
                                        className="mb-3 w-full rounded-xl bg-white/70 px-4 py-3 text-left text-base font-bold text-[var(--violet)] transition-colors hover:bg-white sm:text-lg"
                                    >
                                        {tituloBloqueMarcas}
                                    </button>
                                ) : (
                                    <div className="mb-3">
                                        <h3 className="mb-1 text-base font-bold text-[var(--violet)] sm:text-lg">
                                            {tituloBloqueMarcas}
                                        </h3>
                                        <p className="text-xs text-gray-600 sm:text-sm">
                                            {descripcionBloqueMarcas}
                                        </p>
                                    </div>
                                )}

                                <MarcaSliderItemDesktop sucursalesSlider={sucursalesSlider} />

                                <div className="mt-3 text-center">
                                    <p className="text-xs text-gray-600 sm:text-sm">
                                        {Math.floor(sucursalesSlider.length / 2)} comercios
                                        disponibles
                                    </p>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="mb-3">
                                    <SkeletonBox className="mb-1.5 h-5 w-40" />
                                    <SkeletonBox className="h-3 w-full" />
                                </div>

                                <div className="relative w-full overflow-hidden rounded-xl border border-white/60 bg-white/70 p-3">
                                    <div className="flex space-x-3">
                                        {[...Array(6)].map((_, i) => (
                                            <div key={i} className="w-32 flex-shrink-0 px-2 sm:w-36 sm:px-3">
                                                <div className="rounded-xl border border-gray-100 bg-white p-2 shadow-sm">
                                                    <SkeletonBox className="h-6 w-full" />
                                                </div>
                                                <SkeletonBox className="mt-1.5 h-2.5 w-full" />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="mt-3 text-center">
                                    <SkeletonBox className="mx-auto h-3 w-28" />
                                </div>
                            </>
                        )}
                    </GradientCard>
                </m.div>

                {loadedSections.select && (
                    <m.div {...createStaggeredVariant(1)}>
                        <GradientCard delay={0}>
                            <div className="mb-3">
                                <h2 className="mb-1 flex items-center gap-2 text-base font-bold text-[var(--violet)] sm:text-lg">
                                    <Store size={20} className="shrink-0" />
                                    Seleccionar comercio
                                </h2>
                                <p className="text-xs text-gray-600 sm:text-sm">
                                    Elige el comercio donde quieres acumular puntos
                                </p>
                            </div>

                            <div className="rounded-xl border border-white/60 bg-white/70 p-3">
                                {loadedSections.select ? (
                                    <Select
                                        label="Seleccione un comercio"
                                        name="restaurante"
                                        options={restaurantData}
                                        icon={<Store size={18} />}
                                        placeholder="Seleccionar comercio"
                                        value={
                                            restauranteSeleccionado
                                                ? `${restauranteSeleccionado.suc_id}-${restauranteSeleccionado.neg_id}`
                                                : ""
                                        }
                                        onCustomChange={handleRestaurantChange}
                                        variant="desktop"
                                    />
                                ) : sucursalesLoading ? (
                                    <SkeletonBox className="w-full h-12" />
                                ) : sucursalesError ? (
                                    <div className="w-full p-4 bg-red-500/20 rounded-lg border border-red-500/30">
                                        <p className="text-red-600 text-sm">
                                            Error al cargar comercios
                                        </p>
                                    </div>
                                ) : null}
                            </div>
                        </GradientCard>
                    </m.div>
                )}

                {loadedSections.desktopCards &&
                    restauranteSeleccionado &&
                    tarjetaActual && (
                        <m.div
                            className="grid grid-cols-1 gap-3 pb-3 md:grid-cols-2"
                            {...createStaggeredVariant(2)}
                        >
                            <m.div
                                className="rounded-xl bg-[var(--violet-50)] p-4 text-[var(--violet)] shadow-lg transition-all duration-200 hover:shadow-xl"
                                whileHover={{
                                    y: -2,
                                    transition: { duration: 0.2 },
                                }}
                            >
                                <div className="flex items-center gap-2.5">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--violet)]">
                                        <MapPin className="h-5 w-5 text-white" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <h3 className="truncate text-base font-bold">
                                            {restauranteSeleccionado.suc_nom}
                                        </h3>
                                        <p className="text-xs text-[var(--violet-200)]">
                                            Comercio activo
                                        </p>
                                    </div>
                                </div>
                            </m.div>

                            <m.div
                                className="rounded-xl bg-[var(--violet-50)] p-4 text-[var(--violet)] shadow-lg transition-all duration-200 hover:shadow-xl"
                                whileHover={{
                                    y: -2,
                                    transition: { duration: 0.2 },
                                }}
                            >
                                <div className="flex items-center gap-2.5">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--violet-200)]">
                                        <Users className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold">
                                            {sucursalesCount}
                                        </h3>
                                        <p className="text-xs text-[var(--violet-200)]">
                                            Comercios disponibles
                                        </p>
                                    </div>
                                </div>
                            </m.div>
                        </m.div>
                    )}
            </m.div>
        </div>
    );
}
