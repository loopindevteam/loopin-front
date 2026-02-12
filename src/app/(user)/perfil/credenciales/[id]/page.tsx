"use client";
import { useState } from 'react';
import { useParams } from 'next/navigation';
import BackButton from "@/components/ui/buttons/BackButton";
import GradientCard from "@/components/GradientCard";
import MobileLayout from "@/components/layouts/MobileLayout";
import Section from "@/components/Section";
import { useHistorialTarjeta } from "@/hooks/useHistorialTarjeta";
import {
    History,
    Calendar,
    Search,
    TrendingUp,
    TrendingDown,
    CreditCard,
    Activity,
    Wallet
} from "lucide-react";
import Input from '@/components/ui/inputs/Input';
import HeroLayout from '@/components/layouts/HeroLayout';
import { formatDateTime, formatDateShort, formatTime, getTipoTransaccion } from '@/utils/utils';

export default function HistorialTarjetaPage() {
    const params = useParams();
    const tarjetaId = parseInt(params.id as string);
    const [searchTerm, setSearchTerm] = useState('');

    const {
        historial,
        loading,
        error,
        totalTransacciones,
        ultimaTransaccion,
        totalCanjes,
        totalComprasAnuladas,
        totalPuntos
    } = useHistorialTarjeta({
        tarjetaId,
        enabled: !!tarjetaId
    });

    // Filtrar historial por término de búsqueda
    const historialFiltrado = historial.filter(transaccion =>
        transaccion.tra_tip_nom.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <>
            {/* Header para desktop */}
            <div className="hidden md:block mb-6">
                <GradientCard>
                    <div className="flex items-center justify-between">
                        <div className="flex items-start gap-4 flex-col">
                            <BackButton />
                            <div>
                                <h1 className="text-[var(--violet)] text-2xl font-bold">
                                    Historial de Tarjeta
                                </h1>
                                <p className="text-gray-600 text-sm mt-1">
                                    Revisa todos los movimientos de tu tarjeta
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <CreditCard size={24} className="text-[var(--violet)]" />
                        </div>
                    </div>
                </GradientCard>
            </div>

            {/* Header para móvil */}
            <div className="md:hidden">
                <HeroLayout>
                    <div className="flex items-center justify-between w-full">
                        <BackButton />
                        <span className="flex items-center justify-center gap-2">
                            {/* Puedes agregar más iconos aquí si es necesario */}
                        </span>
                    </div>
                    <div className="flex items-center flex-col gap-4 w-full">
                        <div className="flex flex-col items-center justify-center">
                            <CreditCard size={30} className="mb-2" />
                            <h3 className="text-3xl font-bold text-white">
                                Historial de Tarjeta
                            </h3>
                            <p className="text-sm text-white/80">
                                Movimientos de tu tarjeta
                            </p>
                        </div>
                    </div>
                </HeroLayout>
            </div>

            <MobileLayout>
                <Section>
                    {/* Barra de búsqueda */}
                    <div className="mb-6">
                        <div className="relative">
                            <Input
                                type="text"
                                placeholder="Buscar por tipo de transacción..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full py-3 border border-[var(--violet-200)] rounded-lg focus:ring-2 focus:ring-[var(--violet)] focus:border-transparent outline-none"
                                icon={<Search size={20} className="text-[var(--violet)]" />}
                            />
                        </div>
                    </div>

                    {/* Estadísticas rápidas - Solo desktop */}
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
                                {ultimaTransaccion?.his_tar_saldo_nuevo || 0}
                            </p>
                            <p className="text-purple-600 text-sm">Saldo Actual</p>
                        </div>
                    </div>

                    {/* Estadísticas móvil - Grid 2x2 + Compras anuladas */}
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
                                {ultimaTransaccion?.his_tar_saldo_nuevo || 0}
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

                    {/* Contenido principal */}
                    {loading ? (
                        <div className="text-center py-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--violet)] mx-auto mb-4"></div>
                            <p className="text-gray-500">
                                Cargando historial de la tarjeta...
                            </p>
                        </div>
                    ) : error ? (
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
                    ) : historialFiltrado.length === 0 ? (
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
                    ) : (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">
                                Movimientos de la tarjeta ({historialFiltrado.length})
                            </h3>

                            {/* Lista de transacciones */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                                {historialFiltrado.map((transaccion, index) => (
                                    <div
                                        key={`${transaccion.his_tar_fecha_trans}-${index}`}
                                        className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                                    >
                                        <div className="flex items-start justify-between w-full mb-3">
                                            <div className="flex items-center gap-3">
                                                {(() => {
                                                    const tipoTransaccion = getTipoTransaccion(
                                                        transaccion.his_tar_saldo_anterior,
                                                        transaccion.his_tar_saldo_nuevo
                                                    );
                                                    const esSuma = tipoTransaccion === 'suma';
                                                    
                                                    return (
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
                                                    );
                                                })()}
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
                                                                'es-ES'
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="text-right">
                                                {(() => {
                                                    const tipoTransaccion = getTipoTransaccion(
                                                        transaccion.his_tar_saldo_anterior,
                                                        transaccion.his_tar_saldo_nuevo
                                                    );
                                                    const esSuma = tipoTransaccion === 'suma';
                                                    
                                                    const puntosMostrar = esSuma
                                                        ? transaccion.his_tar_puntos_trans
                                                        : -Math.abs(transaccion.his_tar_puntos_trans);
                                                    return (
                                                        <>
                                                            <div
                                                                className={`text-lg font-bold ${
                                                                    esSuma ? "text-green-600" : "text-red-600"
                                                                }`}
                                                            >
                                                                {puntosMostrar > 0 ? "+" : ""}{puntosMostrar}
                                                            </div>
                                                            <div className="text-xs text-gray-500">puntos</div>
                                                        </>
                                                    );
                                                })()}
                                            </div>
                                        </div>

                                        {/* Información adicional */}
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
                                ))}
                            </div>
                        </div>
                    )}
                </Section>
            </MobileLayout>
        </>
    );
}