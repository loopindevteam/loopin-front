"use client";

import { Calendar, Ticket, History } from "lucide-react";
import { formatDateTime } from "@/utils/utils";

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
            <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--violet)] mx-auto mb-4"></div>
                <p className="text-gray-500">Cargando historial de canjes...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <p className="text-red-800 font-medium">
                    Error al cargar el historial
                </p>
                <p className="text-red-600 text-sm mt-1">{error}</p>
            </div>
        );
    }

    if (canjes.length === 0) {
        return (
            <div className="text-center py-12">
                <History size={48} className="text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-600 mb-2">
                    {searchTerm
                        ? "No se encontraron resultados"
                        : "Sin canjes registrados"}
                </h3>
                <p className="text-gray-500 text-sm">
                    {searchTerm
                        ? "Intenta con otros términos de búsqueda"
                        : "Tus canjes aparecerán aquí cuando realices alguno"}
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Canjes realizados ({canjes.length})
            </h3>

            <div className="space-y-3 w-full">
                {canjes.map((canje) => (
                    <div
                        key={`${canje.can_nro_ticket ?? "canje"}-${canje.can_fecha_canje}`}
                        className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow flex items-center justify-between w-full"
                    >
                        <div className="flex items-start justify-between w-full">
                            <div className="flex-1">
                                <h4 className="font-semibold text-gray-800 mb-1">
                                    {canje.pro_nom}
                                </h4>
                                <div className="flex items-center gap-4 text-sm text-gray-600">
                                    <div className="flex items-center gap-1">
                                        <Calendar size={14} />
                                        <span>
                                            {formatDateTime(canje.can_fecha_canje, "es-ES")}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Ticket size={14} />
                                        <span>{canje.can_nro_ticket}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                                    Completado
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
