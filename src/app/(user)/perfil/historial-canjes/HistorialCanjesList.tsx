"use client";

import { History, Ticket } from "lucide-react";
import { formatDateTime } from "@/utils/utils";
import { PROMO_GRADIENT } from "@/components/ui/FlipCouponTicket";
import { CouponTicketShell } from "@/components/ui/CouponTicketShell";

interface CanjeItem {
    pro_nom?: string;
    can_nro_ticket?: string;
    can_fecha_canje: string;
}

interface HistorialCanjesListProps {
    canjes: CanjeItem[];
    searchTerm: string;
    loading: boolean;
    error: string | null;
}

export default function HistorialCanjesList({
    canjes,
    searchTerm,
    loading,
    error,
}: HistorialCanjesListProps) {
    if (loading) {
        return (
            <div className="space-y-3 py-4">
                {Array.from({ length: 3 }).map((_, i) => (
                    <div
                        key={i}
                        className="h-28 animate-pulse rounded-2xl bg-[var(--lp-color-surface-elevated,#F1EFF6)]"
                    />
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                <p className="font-medium text-red-800">Error al cargar el historial</p>
                <p className="mt-1 text-sm text-red-600">{error}</p>
            </div>
        );
    }

    if (canjes.length === 0) {
        return (
            <div className="py-12 text-center">
                <History size={40} className="mx-auto mb-3 text-gray-300" />
                <h3 className="mb-1 text-base font-medium text-gray-600">
                    {searchTerm ? "No se encontraron resultados" : "Sin canjes registrados"}
                </h3>
                <p className="text-sm text-gray-500">
                    {searchTerm
                        ? "Intenta con otros términos de búsqueda"
                        : "Tus canjes aparecerán aquí cuando realices alguno"}
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {canjes.map((canje) => {
                const dateLabel = formatDateTime(canje.can_fecha_canje, "es-AR");
                return (
                    <CouponTicketShell
                        key={`${canje.can_nro_ticket ?? "canje"}-${canje.can_fecha_canje}`}
                        background={PROMO_GRADIENT}
                        className="relative flex flex-col gap-2 p-3.5 shadow-md"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wide text-white/90">
                                <Ticket size={12} aria-hidden className="shrink-0" />
                                CANJEADO
                            </span>
                            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-white/90">
                                Completado
                            </span>
                        </div>

                        <h4 className="line-clamp-2 text-base font-bold leading-snug">
                            {canje.pro_nom || "Producto canjeado"}
                        </h4>

                        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 text-xs text-white/80">
                            <span>Canjeado el {dateLabel}</span>
                            {canje.can_nro_ticket ? (
                                <span className="font-mono text-white/90">
                                    Ticket {canje.can_nro_ticket}
                                </span>
                            ) : null}
                        </div>
                    </CouponTicketShell>
                );
            })}
        </div>
    );
}
