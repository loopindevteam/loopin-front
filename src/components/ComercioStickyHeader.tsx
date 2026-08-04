"use client";

import { StarIcon } from "lucide-react";
import { useUserSidebar } from "@/context/UserSideBarContext";
import { SafeImage } from "@/components/ui/SafeImage";
import { getCleanUrl } from "@/data/utils";
import { fixedSizePx } from "@/lib/next-image/imageSizes";

interface ComercioStickyHeaderProps {
    logoUrl: string;
    nombre: string;
    puntos: number;
}

// Header fijo del comercio en desktop: reemplaza el PuntosCounter flotante
// (no conectado a nada) por una barra pegada arriba, "conectada" al sidebar
// igual que AccountStatusStrip en el panel de encargado (mismo truco:
// pl-80/pl-20 coinciden con los anchos reales del sidebar, w-80/w-20 en
// LayoutContent.tsx).
export default function ComercioStickyHeader({
    logoUrl,
    nombre,
    puntos,
}: ComercioStickyHeaderProps) {
    const { isExpanded } = useUserSidebar();

    return (
        <div
            className={`fixed top-0 right-0 left-0 z-40 hidden md:block transition-[padding-left] duration-300 ${
                isExpanded ? "md:pl-80" : "md:pl-20"
            }`}
        >
            <div className="flex items-center gap-3 border-b border-[var(--violet-100)] bg-white/90 px-8 py-3 shadow-sm backdrop-blur-sm">
                <SafeImage
                    src={getCleanUrl(logoUrl)}
                    alt={`Logo de ${nombre}`}
                    className="h-10 w-10 shrink-0 rounded-full border border-gray-100 bg-white object-contain"
                    width={40}
                    height={40}
                    sizes={fixedSizePx(40)}
                />
                <span className="truncate font-semibold text-[var(--violet)]">{nombre}</span>
                <div className="ml-auto flex shrink-0 items-center gap-2 rounded-full bg-[var(--violet-50)] px-4 py-1.5">
                    <StarIcon className="h-5 w-5 text-[var(--violet)]" fill="currentColor" />
                    <span className="text-lg font-bold leading-none text-[var(--violet)]">
                        {puntos}
                    </span>
                    <span className="text-xs text-gray-500">puntos</span>
                </div>
            </div>
        </div>
    );
}
