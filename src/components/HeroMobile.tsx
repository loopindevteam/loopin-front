"use client";

import { m } from "framer-motion";
import { Gift, IdCard } from "lucide-react";
import HeroLayout from "@/components/layouts/HeroLayout";
import { MarcaSliderItem } from "@/components/MarcaSliderItem";
import type { Sucursal } from "@/types/sucursal";
import { useAvatarPreference } from "@/hooks/useAvatarPreference";
import { panelGlassBtnClass } from "@/lib/ui/panelChrome";
import {
    createStaggeredVariant,
    SkeletonBox,
    type LoadedSections,
} from "@/components/heroShared";

interface HeroMobileProps {
    loadedSections: LoadedSections;
    clienteNombre: string;
    nombreCompleto: string;
    mostrarCopyExplorar: boolean;
    tituloBloqueMarcas: string;
    sucursalesSlider: Sucursal[];
    goToPerfil: () => void;
    goToCredencials: () => void;
    goToExplorar: () => void;
    handleGiftClick: () => void;
}

export default function HeroMobile({
    loadedSections,
    clienteNombre,
    nombreCompleto,
    mostrarCopyExplorar,
    tituloBloqueMarcas,
    sucursalesSlider,
    goToPerfil,
    goToCredencials,
    goToExplorar,
    handleGiftClick,
}: HeroMobileProps) {
    const { avatarSrc } = useAvatarPreference();

    return (
        <div className="mb-4 md:hidden">
            <HeroLayout>
                <m.div
                    className="flex w-full flex-col items-center justify-between gap-2"
                    {...createStaggeredVariant(0)}
                >
                    <div className="flex w-full items-center justify-between">
                        <div className="flex items-center gap-2">
                            {loadedSections.userData ? (
                                <button
                                    type="button"
                                    className="flex cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-left transition-transform duration-200 hover:scale-103"
                                    onClick={goToPerfil}
                                    aria-label="Ir al perfil"
                                >
                                    <m.img
                                        src={avatarSrc}
                                        alt=""
                                        className="size-11 rounded-full object-cover shadow-md ring-2 ring-white/20 sm:size-12"
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ duration: 0.4 }}
                                    />
                                    <div className="flex flex-col items-start justify-center">
                                        <p className="text-xs text-[var(--violet-100)]">
                                            ¡Bienvenido
                                        </p>
                                        <m.h1
                                            className="text-lg font-bold text-[var(--white)] sm:text-xl"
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
                                    <button
                                        type="button"
                                        onClick={goToCredencials}
                                        className={panelGlassBtnClass("default")}
                                        aria-label="Credenciales"
                                        title="Credenciales"
                                    >
                                        <IdCard size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleGiftClick}
                                        className={panelGlassBtnClass("default")}
                                        aria-label="Tengo un código"
                                        title="Tengo un código"
                                    >
                                        <Gift size={16} />
                                    </button>
                                </>
                            ) : (
                                <>
                                    <SkeletonBox
                                        className="h-9 w-9"
                                        rounded="rounded-[var(--lp-radius-md)]"
                                    />
                                    <SkeletonBox
                                        className="h-9 w-9"
                                        rounded="rounded-[var(--lp-radius-md)]"
                                    />
                                </>
                            )}
                        </span>
                    </div>
                </m.div>

                <div data-hero-expand className="flex w-full flex-col gap-3">
                    <m.div
                        className="flex w-full flex-col items-start justify-between gap-3"
                        {...createStaggeredVariant(1)}
                    >
                        {loadedSections.brands ? (
                            <>
                                {mostrarCopyExplorar ? (
                                    <button
                                        type="button"
                                        onClick={goToExplorar}
                                        className={`${panelGlassBtnClass("default")} rounded-full px-2.5 py-1 text-[11px] font-medium leading-none min-h-0`}
                                    >
                                        {tituloBloqueMarcas}
                                    </button>
                                ) : (
                                    <span
                                        className={`${panelGlassBtnClass("default")} rounded-full px-2.5 py-1 text-[11px] font-medium leading-none min-h-0 pointer-events-none`}
                                    >
                                        {tituloBloqueMarcas}
                                    </span>
                                )}
                                <div className="relative w-full overflow-hidden">
                                    <div className="flex animate-marquee whitespace-nowrap">
                                        {sucursalesSlider.map((sucursal, i) => (
                                            <MarcaSliderItem
                                                key={`${sucursal.suc_id}-${i}`}
                                                marca={sucursal}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </>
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
                </div>
            </HeroLayout>
        </div>
    );
}
