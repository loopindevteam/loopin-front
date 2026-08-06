"use client";

import { m } from "framer-motion";
import GradientCard from "@/components/GradientCard";
import { MarcaSliderItemDesktop } from "@/components/MarcaSliderItemDesktop";
import type { Sucursal } from "@/types/sucursal";
import {
    createStaggeredVariant,
    SkeletonBox,
    type LoadedSections,
} from "@/components/heroShared";

interface HeroDesktopProps {
    loadedSections: LoadedSections;
    tituloBloqueMarcas: string;
    descripcionBloqueMarcas: string;
    mostrarCopyExplorar: boolean;
    goToExplorar: () => void;
    sucursalesSlider: Sucursal[];
}

export default function HeroDesktop({
    loadedSections,
    tituloBloqueMarcas,
    descripcionBloqueMarcas,
    mostrarCopyExplorar,
    goToExplorar,
    sucursalesSlider,
}: HeroDesktopProps) {
    return (
        <div className="hidden md:block">
            <m.div
                className="space-y-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
            >
                <m.div {...createStaggeredVariant(0)}>
                    <GradientCard>
                        {loadedSections.brands ? (
                            <>
                                {mostrarCopyExplorar ? (
                                    <button
                                        type="button"
                                        onClick={goToExplorar}
                                        className="mb-4 text-left text-base font-semibold text-[var(--lp-color-text)] transition-colors hover:text-[var(--lp-color-action-primary)] sm:text-lg"
                                    >
                                        {tituloBloqueMarcas}
                                    </button>
                                ) : (
                                    <div className="mb-4">
                                        <h3 className="mb-1 text-base font-semibold text-[var(--lp-color-text)] sm:text-lg">
                                            {tituloBloqueMarcas}
                                        </h3>
                                        <p className="text-xs text-[var(--lp-color-text-secondary)] sm:text-sm">
                                            {descripcionBloqueMarcas}
                                        </p>
                                    </div>
                                )}

                                <MarcaSliderItemDesktop sucursalesSlider={sucursalesSlider} />
                            </>
                        ) : (
                            <>
                                <div className="mb-4">
                                    <SkeletonBox className="mb-1.5 h-5 w-40" />
                                    <SkeletonBox className="h-3 w-full" />
                                </div>

                                <div className="relative w-full overflow-hidden">
                                    <div className="flex gap-3">
                                        {[...Array(6)].map((_, i) => (
                                            <div
                                                key={i}
                                                className="w-28 flex-shrink-0 sm:w-32"
                                            >
                                                <SkeletonBox
                                                    className="h-20 w-full"
                                                    rounded="rounded-[var(--lp-radius-md)]"
                                                />
                                                <SkeletonBox className="mt-2 h-2.5 w-full" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </>
                        )}
                    </GradientCard>
                </m.div>
            </m.div>
        </div>
    );
}
