"use client";

import { ArrowDown, ArrowUp, History } from "lucide-react";
import { formatDateShort, formatTime, getTipoTransaccion } from "@/utils/utils";

interface TransaccionItem {
    his_tar_fecha_trans: string;
    tra_tip_nom: string;
    his_tar_saldo_anterior: number;
    his_tar_saldo_nuevo: number;
    his_tar_puntos_trans: number;
}

interface HistorialTarjetaTransactionListProps {
    historial: TransaccionItem[];
    searchTerm: string;
    loading: boolean;
    error: string | null;
}

export default function HistorialTarjetaTransactionList({
    historial,
    searchTerm,
    loading,
    error,
}: HistorialTarjetaTransactionListProps) {
    if (loading) {
        return (
            <div className="space-y-3 py-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div
                        key={i}
                        className="h-[4.5rem] animate-pulse rounded-2xl bg-[var(--lp-color-surface-elevated,#F1EFF6)]"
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

    if (historial.length === 0) {
        return (
            <div className="py-12 text-center">
                <History size={40} className="mx-auto mb-3 text-gray-300" />
                <h3 className="mb-1 text-base font-medium text-gray-600">
                    {searchTerm
                        ? "No se encontraron resultados"
                        : "Sin movimientos registrados"}
                </h3>
                <p className="text-sm text-gray-500">
                    {searchTerm
                        ? "Intenta con otros términos de búsqueda"
                        : "Los movimientos de tu tarjeta aparecerán aquí"}
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {historial.map((transaccion) => {
                const tipoTransaccion = getTipoTransaccion(
                    transaccion.his_tar_saldo_anterior,
                    transaccion.his_tar_saldo_nuevo
                );
                const esSuma = tipoTransaccion === "suma";
                const puntosMostrar = esSuma
                    ? Math.abs(transaccion.his_tar_puntos_trans)
                    : -Math.abs(transaccion.his_tar_puntos_trans);
                const pointsLabel = `${puntosMostrar > 0 ? "+" : ""}${puntosMostrar.toLocaleString("es-AR")} pts`;

                return (
                    <div
                        key={`${transaccion.his_tar_fecha_trans}-${transaccion.tra_tip_nom}-${transaccion.his_tar_saldo_nuevo}`}
                        className="flex items-center gap-3 rounded-2xl border border-[var(--lp-color-border,#E5E1EB)] bg-white p-3 shadow-[0_2px_8px_rgba(27,24,32,0.04)]"
                    >
                        <div
                            className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
                                esSuma ? "bg-[var(--lp-color-success-surface)]" : "bg-[var(--lp-color-danger-surface)]"
                            }`}
                        >
                            {esSuma ? (
                                <ArrowDown
                                    size={18}
                                    className="text-[var(--lp-color-success,#167A56)]"
                                />
                            ) : (
                                <ArrowUp
                                    size={18}
                                    className="text-[var(--lp-color-danger,#BA2744)]"
                                />
                            )}
                        </div>

                        <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-[var(--lp-color-text,#1B1820)]">
                                        {transaccion.tra_tip_nom}
                                    </p>
                                    <p className="text-xs text-[var(--lp-color-text-muted,#726B7A)]">
                                        {formatDateShort(transaccion.his_tar_fecha_trans)} ·{" "}
                                        {formatTime(transaccion.his_tar_fecha_trans)}
                                    </p>
                                </div>
                                <span
                                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
                                        esSuma
                                            ? "bg-[var(--lp-color-success-surface)] text-[var(--lp-color-success,#167A56)]"
                                            : "bg-[var(--lp-color-danger-surface)] text-[var(--lp-color-danger,#BA2744)]"
                                    }`}
                                >
                                    {pointsLabel}
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-[var(--lp-color-text-muted,#726B7A)]">
                                Saldo {transaccion.his_tar_saldo_nuevo.toLocaleString("es-AR")} pts
                            </p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
