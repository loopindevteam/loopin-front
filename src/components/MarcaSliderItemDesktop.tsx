"use client";

import { Sucursal } from "@/types/sucursal";
import { m } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { IMAGE_SIZES } from "@/lib/next-image/imageSizes";
import { useState } from "react";
import { getImageSiglas, isValidImageUrl } from "@/utils/imageUrl";
import { isNeutralBrandColor, resolveBrandColor } from "@/lib/business/brand";
import { PANEL_CONTROL_RADIUS } from "@/lib/ui/panelChrome";
import { cn } from "@/utils/utils";

interface MarcaSliderItemDesktopProps {
    sucursalesSlider: Sucursal[];
}

export const MarcaSliderItemDesktop = ({ sucursalesSlider }: MarcaSliderItemDesktopProps) => {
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
                    <MarcaSliderDesktopItem
                        key={`${sucursal.suc_id}-${i}`}
                        sucursal={sucursal}
                    />
                ))}
            </m.div>
        </div>
    );
};

const MarcaSliderDesktopItem = ({ sucursal }: { sucursal: Sucursal }) => {
    const [imageError, setImageError] = useState(false);
    const hasValidImage = isValidImageUrl(sucursal.suc_url_foto) && !imageError;
    const useDefaultFallback = isNeutralBrandColor(sucursal.suc_color);
    const backgroundColor = useDefaultFallback
        ? undefined
        : resolveBrandColor(sucursal.suc_color);

    return (
        <div className="w-28 flex-shrink-0 sm:w-32">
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
                    {hasValidImage ? (
                        <Image
                            src={sucursal.suc_url_foto}
                            alt={sucursal.suc_nom}
                            className="max-h-full max-w-full object-contain p-1.5"
                            width={96}
                            height={48}
                            sizes={IMAGE_SIZES.brandSliderDesktop}
                            onError={() => setImageError(true)}
                        />
                    ) : (
                        <div
                            className={cn(
                                "flex h-full w-full items-center justify-center",
                                PANEL_CONTROL_RADIUS,
                                useDefaultFallback &&
                                    "bg-[var(--lp-color-action-secondary)]"
                            )}
                            style={
                                backgroundColor
                                    ? { backgroundColor }
                                    : undefined
                            }
                        >
                            <span
                                className={cn(
                                    "text-sm font-semibold tracking-wide sm:text-base",
                                    useDefaultFallback
                                        ? "text-[var(--lp-color-action-primary)]"
                                        : "text-white"
                                )}
                            >
                                {getImageSiglas(sucursal.suc_nom, "◆", 2)}
                            </span>
                        </div>
                    )}
                </div>
                <p className="truncate text-center text-xs font-medium text-[var(--lp-color-text)]">
                    {sucursal.suc_nom}
                </p>
            </Link>
        </div>
    );
};
