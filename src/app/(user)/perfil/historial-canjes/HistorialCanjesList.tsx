"use client";

import { History, Ticket } from "lucide-react";
import { formatDateTime } from "@/utils/utils";
import { PROMO_GRADIENT } from "@/components/ui/FlipCouponTicket";
import { CouponTicketShell } from "@/components/ui/CouponTicketShell";
import { promoSlideClass, promoSliderTrackClass } from "@/components/promoSliderClasses";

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
            <div className={promoSliderTrackClass}>
                {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className={promoSlideClass}>
                        <div className="h-36 animate-pulse rounded-2xl bg-[var(--lp-color-surface-elevated,#F1EFF6)]" />
                    </div>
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
        <div className={promoSliderTrackClass}>
            {canjes.map((canje) => {
                const dateLabel = formatDateTime(canje.can_fecha_canje, "es-AR");
                const ticketValue = canje.can_nro_ticket?.trim() || null;
                return (
                    <div
                        key={`${canje.can_nro_ticket ?? "canje"}-${canje.can_fecha_canje}`}
                        className={promoSlideClass}
                    >
                        <CouponTicketShell
                            background={PROMO_GRADIENT}
                            className="relative flex h-36 w-full flex-col justify-start gap-1 px-4 py-3 shadow-lg"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex min-w-0 items-center gap-1 text-[10px] font-bold text-white/90">
                                    <Ticket size={12} aria-hidden className="shrink-0" />
                                    <span className="truncate">CANJEADO</span>
                                </span>
                                <span className="shrink-0 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-white/90">
                                    Completado
                                </span>
                            </div>

                            <div className="h-11">
                                <h4 className="line-clamp-2 text-base font-bold leading-snug">
                                    {canje.pro_nom || "Producto canjeado"}
                                </h4>
                            </div>

                            <div className="mt-auto w-full">
                                <p className="mb-0.5 text-center text-[10px] font-semibold tracking-wider text-white/75">
                                    {ticketValue ? "TICKET" : "ESTADO"}
                                </p>
                                <p className="mx-auto max-w-[90%] truncate text-center font-mono text-base font-bold tracking-wider">
                                    {ticketValue ?? "Completado"}
                                </p>
                                <p className="mt-1 truncate text-center text-[10px] leading-snug text-white/80">
                                    Canjeado el {dateLabel}
                                </p>
                            </div>
                        </CouponTicketShell>
                    </div>
                );
            })}
        </div>
    );
}
