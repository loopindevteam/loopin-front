"use client";

import { Store, StarIcon } from "lucide-react";
import { m, AnimatePresence } from "framer-motion";
import Icon from "@/components/ui/Icon";
import HeroRestaurantSelect from "@/components/HeroRestaurantSelect";
import TextShadow from "@/components/ui/textShadow";
import HeroLayout from "@/components/layouts/HeroLayout";
import { MarcaSliderItem } from "@/components/MarcaSliderItem";
import PuntosCounter from "@/components/PuntosCounter";
import { Sucursal } from "@/types/sucursal";
import type { Tarjeta } from "@/types/canje";
import {
    ANIMATION_CONFIG,
    createStaggeredVariant,
    SkeletonBox,
    type LoadedSections,
} from "@/components/heroShared";

interface RestaurantOption {
    value: string;
    label: string;
}

interface HeroMobileProps {
    loadedSections: LoadedSections;
    restauranteSeleccionado: Sucursal | null;
    tarjetaActual: Tarjeta | null | undefined;
    clienteNombre: string;
    nombreCompleto: string;
    mostrarCopyExplorar: boolean;
    tituloBloqueMarcas: string;
    sucursalesSlider: Sucursal[];
    restaurantData: RestaurantOption[];
    sucursalesLoading: boolean;
    sucursalesError: unknown;
    goToPerfil: () => void;
    goToCredencials: () => void;
    goToExplorar: () => void;
    handleGiftClick: () => void;
    handleRestaurantChange: (restaurantId: number | string) => void;
}

export default function HeroMobile({
    loadedSections,
    restauranteSeleccionado,
    tarjetaActual,
    clienteNombre,
    nombreCompleto,
    mostrarCopyExplorar,
    tituloBloqueMarcas,
    sucursalesSlider,
    restaurantData,
    sucursalesLoading,
    sucursalesError,
    goToPerfil,
    goToCredencials,
    goToExplorar,
    handleGiftClick,
    handleRestaurantChange,
}: HeroMobileProps) {
    return (
        <div className="mb-4 md:hidden">
            <AnimatePresence>
                {loadedSections.restaurantHeader &&
                    restauranteSeleccionado &&
                    tarjetaActual && (
                        <m.div
                            className="fixed top-0 left-1/2 -translate-x-1/2 w-[50%] max-w-md bg-[var(--violet)] rounded-b-3xl z-50 flex flex-col items-center justify-center shadow-xl pb-3 z-999"
                            initial={{ opacity: 0, y: -40 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -40 }}
                            transition={ANIMATION_CONFIG.transition}
                        >
                            <h4 className="mt-3 flex items-center gap-2 text-lg font-bold text-white">
                                <StarIcon className="h-3.5 w-3.5 text-yellow-300" />
                                <PuntosCounter
                                    tarjetaActual={tarjetaActual}
                                    restauranteSeleccionado={restauranteSeleccionado}
                                >
                                    {(points) => <span>{points} puntos</span>}
                                </PuntosCounter>
                            </h4>
                            <p className="text-xs text-white/90">
                                en {restauranteSeleccionado.suc_nom}
                            </p>
                        </m.div>
                    )}
            </AnimatePresence>

            <HeroLayout
                className={`${loadedSections.restaurantHeader ? "pt-24" : ""
                    } transition-all duration-300`}
            >
                <m.div
                    className="flex items-center flex-col justify-between w-full gap-2"
                    {...createStaggeredVariant(0)}
                >
                    <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-2">
                            {loadedSections.userData ? (
                                <button
                                    type="button"
                                    className="flex items-center gap-2 cursor-pointer hover:scale-103 transition-transform duration-200 bg-transparent border-0 p-0 text-left"
                                    onClick={goToPerfil}
                                    aria-label="Ir al perfil"
                                >
                                    <m.img
                                        src="/user-default.webp"
                                        alt="perfil del usuario"
                                        className="size-12 rounded-full bg-[var(--violet-100)] p-1.5 sm:size-14 sm:p-2"
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ duration: 0.4 }}
                                    />
                                    <div className="flex flex-col items-start justify-center">
                                        <p className="text-xs text-[var(--violet-100)]">
                                            ¡Bienvenido
                                        </p>
                                        <m.h1
                                            className="text-xl font-bold text-[var(--white)] sm:text-2xl"
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ duration: 0.5, delay: 0.2 }}
                                        >
                                            {clienteNombre || nombreCompleto || "Usuario"}!
                                        </m.h1>
                                    </div>
                                </button>
                            ) : (
                                <>
                                    <SkeletonBox className="size-12" rounded="rounded-full" />
                                    <div className="flex flex-col gap-1">
                                        <SkeletonBox className="h-3 w-16" />
                                        <SkeletonBox className="h-5 w-28" />
                                    </div>
                                </>
                            )}
                        </div>
                        <span className="flex items-center justify-center gap-2">
                            {loadedSections.userData ? (
                                <>
                                    <Icon
                                        name="idcard"
                                        onClick={goToCredencials}
                                        backgroundColor="var(--violet-200)"
                                    />
                                    <Icon
                                        name="gift"
                                        onClick={handleGiftClick}
                                        backgroundColor="var(--rose)"
                                    />
                                </>
                            ) : (
                                <>
                                    <SkeletonBox
                                        className="w-10 h-10"
                                        rounded="rounded-full"
                                    />
                                    <SkeletonBox
                                        className="w-10 h-10"
                                        rounded="rounded-full"
                                    />
                                </>
                            )}
                        </span>
                    </div>
                </m.div>

                <m.div
                    className="flex w-full flex-col items-start justify-between gap-4"
                    {...createStaggeredVariant(1)}
                >
                    {loadedSections.brands ? (
                        mostrarCopyExplorar ? (
                            <button
                                type="button"
                                onClick={goToExplorar}
                                className="rounded-full bg-white/15 px-4 py-2 text-left transition-colors hover:bg-white/25"
                            >
                                <TextShadow>{tituloBloqueMarcas}</TextShadow>
                            </button>
                        ) : (
                            <>
                                <TextShadow>{tituloBloqueMarcas}</TextShadow>
                                <div className="relative w-full overflow-hidden">
                                    <m.div
                                        className="flex animate-marquee whitespace-nowrap"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ duration: 0.5 }}
                                    >
                                        {sucursalesSlider.map((sucursal, i) => (
                                            <MarcaSliderItem
                                                key={`${sucursal.suc_id}-${i}`}
                                                marca={sucursal}
                                            />
                                        ))}
                                    </m.div>
                                </div>
                            </>
                        )
                    ) : (
                        <>
                            <SkeletonBox className="h-5 w-32" />
                            <div className="relative w-full overflow-hidden">
                                <div className="flex space-x-3">
                                    {[...Array(4)].map((_, i) => (
                                        <SkeletonBox
                                            key={i}
                                            className="h-10 w-16 flex-shrink-0"
                                            rounded="rounded-xl"
                                        />
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </m.div>

                <m.div className="w-full min-w-0" {...createStaggeredVariant(2)}>
                    {loadedSections.select ? (
                        <HeroRestaurantSelect
                            label="Seleccione un comercio"
                            options={restaurantData}
                            icon={<Store size={18} />}
                            placeholder="Seleccionar comercio"
                            value={
                                restauranteSeleccionado
                                    ? `${restauranteSeleccionado.suc_id}-${restauranteSeleccionado.neg_id}`
                                    : ""
                            }
                            onChange={handleRestaurantChange}
                        />
                    ) : sucursalesLoading ? (
                        <div className="w-full">
                            <SkeletonBox className="w-32 h-4 mb-2" />
                            <SkeletonBox className="w-full h-12" rounded="rounded-lg" />
                        </div>
                    ) : sucursalesError ? (
                        <div className="w-full p-4 bg-red-500/20 rounded-lg border border-red-500/30">
                            <p className="text-red-300 text-sm">
                                Error al cargar comercios
                            </p>
                        </div>
                    ) : null}
                </m.div>
            </HeroLayout>
        </div>
    );
}
