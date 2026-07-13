"use client";

import {
    Activity,
    TrendingUp,
    TrendingDown,
    Wallet,
} from "lucide-react";

interface HistorialTarjetaStatsProps {
    totalTransacciones: number;
    totalPuntos: number;
    totalCanjes: number;
    totalComprasAnuladas: number;
    saldoActual: number;
}

export default function HistorialTarjetaStats({
    totalTransacciones,
    totalPuntos,
    totalCanjes,
    totalComprasAnuladas,
    saldoActual,
}: HistorialTarjetaStatsProps) {
    return (
        <>
            <div className="hidden md:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                <div className="border border-[var(--violet-200)] rounded-lg p-4 text-center bg-gradient-to-br from-green-50 to-green-100">
                    <div className="flex items-center justify-center mb-2">
                        <Activity size={20} className="text-green-600" />
                    </div>
                    <p className="text-2xl font-bold text-green-700">
                        {totalTransacciones}
                    </p>
                    <p className="text-green-600 text-sm">Total Movimientos</p>
                </div>

                <div className="border border-[var(--violet-200)] rounded-lg p-4 text-center bg-gradient-to-br from-blue-50 to-blue-100">
                    <div className="flex items-center justify-center mb-2">
                        <TrendingUp size={20} className="text-blue-600" />
                    </div>
                    <p className="text-2xl font-bold text-blue-700">
                        {totalPuntos}
                    </p>
                    <p className="text-blue-600 text-sm">Puntos Ganados</p>
                </div>

                <div className="border border-[var(--violet-200)] rounded-lg p-4 text-center bg-gradient-to-br from-red-50 to-red-100">
                    <div className="flex items-center justify-center mb-2">
                        <TrendingDown size={20} className="text-red-600" />
                    </div>
                    <p className="text-2xl font-bold text-red-700">{totalCanjes}</p>
                    <p className="text-red-600 text-sm">Canjes Realizados</p>
                </div>

                <div className="border border-[var(--violet-200)] rounded-lg p-4 text-center bg-gradient-to-br from-amber-50 to-amber-100">
                    <div className="flex items-center justify-center mb-2">
                        <Activity size={20} className="text-amber-600" />
                    </div>
                    <p className="text-2xl font-bold text-amber-700">{totalComprasAnuladas}</p>
                    <p className="text-amber-600 text-sm">Compras Anuladas</p>
                </div>

                <div className="border border-[var(--violet-200)] rounded-lg p-4 text-center bg-gradient-to-br from-purple-50 to-purple-100">
                    <div className="flex items-center justify-center mb-2">
                        <Wallet size={20} className="text-purple-600" />
                    </div>
                    <p className="text-2xl font-bold text-purple-700">
                        {saldoActual}
                    </p>
                    <p className="text-purple-600 text-sm">Saldo Actual</p>
                </div>
            </div>

            <div className="md:hidden grid grid-cols-2 gap-3 mb-6">
                <div className="border border-[var(--violet-200)] rounded-lg p-3 text-center bg-gradient-to-br from-green-50 to-green-100">
                    <div className="flex items-center justify-center mb-1">
                        <Activity size={16} className="text-green-600" />
                    </div>
                    <p className="text-lg font-bold text-green-700">
                        {totalTransacciones}
                    </p>
                    <p className="text-green-600 text-xs">Movimientos</p>
                </div>

                <div className="border border-[var(--violet-200)] rounded-lg p-3 text-center bg-gradient-to-br from-blue-50 to-blue-100">
                    <div className="flex items-center justify-center mb-1">
                        <TrendingUp size={16} className="text-blue-600" />
                    </div>
                    <p className="text-lg font-bold text-blue-700">{totalPuntos}</p>
                    <p className="text-blue-600 text-xs">Puntos</p>
                </div>

                <div className="border border-[var(--violet-200)] rounded-lg p-3 text-center bg-gradient-to-br from-red-50 to-red-100">
                    <div className="flex items-center justify-center mb-1">
                        <TrendingDown size={16} className="text-red-600" />
                    </div>
                    <p className="text-lg font-bold text-red-700">{totalCanjes}</p>
                    <p className="text-red-600 text-xs">Canjes</p>
                </div>

                <div className="border border-[var(--violet-200)] rounded-lg p-3 text-center bg-gradient-to-br from-purple-50 to-purple-100">
                    <div className="flex items-center justify-center mb-1">
                        <Wallet size={16} className="text-purple-600" />
                    </div>
                    <p className="text-lg font-bold text-purple-700">
                        {saldoActual}
                    </p>
                    <p className="text-purple-600 text-xs">Saldo</p>
                </div>

                <div className="col-span-2 border border-[var(--violet-200)] rounded-lg p-3 text-center bg-gradient-to-br from-amber-50 to-amber-100">
                    <div className="flex items-center justify-center mb-1">
                        <Activity size={16} className="text-amber-600" />
                    </div>
                    <p className="text-lg font-bold text-amber-700">{totalComprasAnuladas}</p>
                    <p className="text-amber-600 text-xs">Compras Anuladas</p>
                </div>
            </div>
        </>
    );
}
