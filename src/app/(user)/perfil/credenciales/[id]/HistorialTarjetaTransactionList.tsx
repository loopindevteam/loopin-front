"use client";

import { History, Calendar, TrendingUp, TrendingDown } from "lucide-react";
import { formatDateTime, formatDateShort, formatTime, getTipoTransaccion } from "@/utils/utils";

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
            <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--violet)] mx-auto mb-4"></div>
                <p className="text-gray-500">
                    Cargando historial de la tarjeta...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <div className="text-red-600 mb-2">
                    <svg
                        className="w-8 h-8 mx-auto mb-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                </div>
                <p className="text-red-800 font-medium">
                    Error al cargar el historial
                </p>
                <p className="text-red-600 text-sm mt-1">{error}</p>
            </div>
        );
    }

    if (historial.length === 0) {
        return (
            <div className="text-center py-12">
                <History size={48} className="text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-600 mb-2">
                    {searchTerm
                        ? "No se encontraron resultados"
                        : "Sin movimientos registrados"}
                </h3>
                <p className="text-gray-500 text-sm">
                    {searchTerm
                        ? "Intenta con otros términos de búsqueda"
                        : "Los movimientos de tu tarjeta aparecerán aquí"}
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Movimientos de la tarjeta ({historial.length})
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                {historial.map((transaccion) => {
                    const tipoTransaccion = getTipoTransaccion(
                        transaccion.his_tar_saldo_anterior,
                        transaccion.his_tar_saldo_nuevo
                    );
                    const esSuma = tipoTransaccion === "suma";
                    const puntosMostrar = esSuma
                        ? transaccion.his_tar_puntos_trans
                        : -Math.abs(transaccion.his_tar_puntos_trans);

                    return (
                        <div
                            key={`${transaccion.his_tar_fecha_trans}-${transaccion.tra_tip_nom}`}
                            className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                        >
                            <div className="flex items-start justify-between w-full mb-3">
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`p-2 rounded-full ${
                                            esSuma ? "bg-green-100" : "bg-red-100"
                                        }`}
                                    >
                                        {esSuma ? (
                                            <TrendingUp
                                                size={18}
                                                className="text-green-600"
                                            />
                                        ) : (
                                            <TrendingDown
                                                size={18}
                                                className="text-red-600"
                                            />
                                        )}
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-gray-800">
                                            {transaccion.tra_tip_nom}
                                        </h4>
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <Calendar size={14} />
                                            <span className="md:hidden">
                                                {formatDateShort(
                                                    transaccion.his_tar_fecha_trans
                                                )}{" "}
                                                •{" "}
                                                {formatTime(transaccion.his_tar_fecha_trans)}
                                            </span>
                                            <span className="hidden md:inline">
                                                {formatDateTime(
                                                    transaccion.his_tar_fecha_trans,
                                                    "es-ES"
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="text-right">
                                    <div
                                        className={`text-lg font-bold ${
                                            esSuma ? "text-green-600" : "text-red-600"
                                        }`}
                                    >
                                        {puntosMostrar > 0 ? "+" : ""}{puntosMostrar}
                                    </div>
                                    <div className="text-xs text-gray-500">puntos</div>
                                </div>
                            </div>

                            <div className="bg-gray-50 rounded-lg p-3 mt-3 flex items-center justify-between w-full">
                                <div className="flex items-center w-full justify-between">
                                    <div>
                                        <span className="text-gray-500">
                                            Saldo anterior:
                                        </span>
                                        <span className="ml-2 font-medium text-gray-800">
                                            {transaccion.his_tar_saldo_anterior}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-gray-500">Saldo nuevo:</span>
                                        <span className="ml-2 font-medium text-gray-800">
                                            {transaccion.his_tar_saldo_nuevo}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
