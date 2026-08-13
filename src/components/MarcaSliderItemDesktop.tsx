"use client";

import { Sucursal } from "@/types/sucursal";
import { m } from "framer-motion";
import Link from "next/link";
import { CommerceLogo } from "@/components/ui/CommerceLogo";
import { IMAGE_SIZES } from "@/lib/next-image/imageSizes";
import { PANEL_CONTROL_RADIUS } from "@/lib/ui/panelChrome";
import { cn } from "@/utils/utils";

interface MarcaSliderItemDesktopProps {
    sucursalesSlider: Sucursal[];
}

export const MarcaSliderItemDesktop = ({
    sucursalesSlider,
}: MarcaSliderItemDesktopProps) => {
    if (sucursalesSlider.length === 0) {
        return (
            <p className="text-sm text-[var(--lp-color-text-secondary)]">
                No hay comercios para mostrar todavía.
            </p>
        );
    }

    const loop = [...sucursalesSlider, ...sucursalesSlider];

    return (
        <div className="relative w-full overflow-hidden">
            <div
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[var(--lp-color-surface)] to-transparent"
                aria-hidden
            />
            <div
                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[var(--lp-color-surface)] to-transparent"
                aria-hidden
            />
            <m.div
                className="flex animate-marquee gap-3 whitespace-nowrap py-1"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
            >
                {loop.map((sucursal, i) => (
                    <div
                        key={`${sucursal.suc_id}-${i}`}
                        className="w-28 flex-shrink-0 sm:w-32"
                    >
                        <Link
                            href={`/comercios/${sucursal.suc_nom}`}
                            className={cn(
                                "flex flex-col gap-2 border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-2.5 transition-colors hover:border-[var(--lp-color-action-primary)]/40 hover:bg-[var(--lp-color-action-secondary)]/50",
                                PANEL_CONTROL_RADIUS
                            )}
                        >
                            <div
                                className={cn(
                                    "flex h-14 items-center justify-center overflow-hidden bg-[var(--lp-color-surface)] sm:h-16",
                                    PANEL_CONTROL_RADIUS
                                )}
                            >
                                <CommerceLogo
                                    src={sucursal.suc_url_foto}
                                    name={sucursal.suc_nom}
                                    shape="rounded"
                                    size={{ width: 96, height: 48 }}
                                    className="border-0"
                                    sizes={IMAGE_SIZES.brandSliderDesktop}
                                />
                            </div>
                            <p className="truncate text-center text-xs font-medium text-[var(--lp-color-text)]">
                                {sucursal.suc_nom}
                            </p>
                        </Link>
                    </div>
                ))}
            </m.div>
        </div>
    );
};
