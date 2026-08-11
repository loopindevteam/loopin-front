"use client";

import { History } from "lucide-react";
import { formatDateTime } from "@/utils/utils";
import { CouponTicketCard } from "@joapozzo/ui-client";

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
                    <CouponTicketCard
                        key={`${canje.can_nro_ticket ?? "canje"}-${canje.can_fecha_canje}`}
                        variant="points"
                        status="redeemed"
                        productName={canje.pro_nom || "Producto canjeado"}
                        code={canje.can_nro_ticket || "—"}
                        appliedLabel={`Canjeado el ${dateLabel}`}
                    />
                );
            })}
        </div>
    );
}
