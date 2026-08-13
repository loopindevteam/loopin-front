"use client";

import { StarIcon } from "lucide-react";
import { useUserSidebar } from "@/context/UserSideBarContext";
import { CommerceLogo } from "@/components/ui/CommerceLogo";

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
            <div className="flex items-center gap-3 border-b border-[var(--lp-color-border)] bg-[var(--lp-color-surface)]/90 px-8 py-3 shadow-sm backdrop-blur-sm">
                <CommerceLogo src={logoUrl} name={nombre} size={40} shape="circle" />
                <span className="truncate font-semibold text-[var(--lp-color-text)]">
                    {nombre}
                </span>
                <div className="ml-auto flex shrink-0 items-center gap-2 rounded-full border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] px-5 py-2">
                    <StarIcon
                        className="h-6 w-6 text-[var(--commerce-brand,var(--lp-color-action-primary))]"
                        fill="currentColor"
                    />
                    <span className="text-2xl font-bold leading-none tabular-nums text-[var(--lp-color-text)]">
                        {puntos.toLocaleString("es-AR")}
                    </span>
                    <span className="text-sm font-semibold text-[var(--lp-color-text-secondary)]">
                        pts
                    </span>
                </div>
            </div>
        </div>
    );
}
