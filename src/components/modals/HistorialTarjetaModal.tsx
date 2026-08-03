"use client";

import React from 'react';
import { Calendar, TrendingUp, TrendingDown, History, CreditCard } from 'lucide-react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useModalA11y } from '@/hooks/useModalA11y';
import { useHistorialTarjetaEncargado } from '@/hooks/useHistorialTarjetaEncargado';
import { ClienteCompleto } from '@/types/clienteCompleto';
import SpinnerLoader from '../ui/SpinerLoader';
import { formatDateTime } from '@/utils/utils';

function esRestaPuntos(item: { his_tar_saldo_anterior: number; his_tar_saldo_nuevo: number }) {
    return item.his_tar_saldo_nuevo < item.his_tar_saldo_anterior;
}

function mostrarRojo(item: { his_tar_saldo_anterior: number; his_tar_saldo_nuevo: number }) {
    return esRestaPuntos(item);
}

function getTipoIcon(item: { tra_tip_nom: string; his_tar_saldo_anterior: number; his_tar_saldo_nuevo: number }) {
    if (mostrarRojo(item)) return <TrendingDown size={18} className="text-red-400" />;
    return <TrendingUp size={18} className="text-green-400" />;
}

interface HistorialTarjetaModalProps {
    isOpen: boolean;
    onClose: () => void;
    cliente: ClienteCompleto | null;
}

export function HistorialTarjetaModal({ isOpen, onClose, cliente }: HistorialTarjetaModalProps) {
    const { isMounted, isClosing, handleClose } = useAnimatedModal(isOpen, onClose);
    const tarjetaId = cliente?.tar_id;

    const {
        historial,
        loading,
        error,
        totalTransacciones,
        totalCanjes,
        totalPuntos
    } = useHistorialTarjetaEncargado({
        enabled: isOpen && !!tarjetaId,
        tarjetaId: tarjetaId
    });

    const { containerRef } = useModalA11y({
        isOpen: isOpen && isMounted,
        onClose: handleClose,
    });

    if (!isOpen && !isMounted) return null;

    return (
        <div
            className={`fixed inset-0 z-9996 flex items-center justify-center transition-opacity duration-300 ease-out ${
                isMounted && !isClosing ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}>
            <button
                type="button"
                aria-label="Cerrar"
                className="absolute inset-0 w-full h-full border-0 p-0 bg-[var(--lp-color-overlay)] cursor-default"
                onClick={handleClose}
            />
            <div
                ref={containerRef}
                role="dialog"
                aria-modal="true"
                aria-label="Historial de tarjeta"
                tabIndex={-1}
                className={`relative bg-[var(--violet)] text-[var(--white)] rounded-[var(--lp-radius-lg)] p-4 sm:p-8 w-[95%] max-w-4xl max-h-[90dvh] overflow-y-auto shadow-xl transition-all duration-300 ${
                    isMounted && !isClosing
                        ? "opacity-100 scale-100 translate-y-0"
                        : "opacity-0 scale-95 translate-y-8"
                }`}
            >
                {/* Header */}
                <div className={`flex items-center justify-between mb-5 transition-all duration-500 delay-100 ${
                    isMounted && !isClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
                }`}>
                    <div className="flex items-center gap-3">
                        <div className="bg-[var(--violet-200)] text-[var(--violet-600)] p-2.5 rounded-lg">
                            <CreditCard size={28} />
                        </div>
                        <div>
                            <span className="bg-[var(--violet-200)] text-[var(--violet-600)] px-3 py-1.5 rounded-lg font-bold text-base">
                                HISTORIAL
                            </span>
                            <h2 className="text-2xl font-bold mt-1.5">
                                Historial de tarjeta
                            </h2>
                            <p className="text-base text-[var(--violet-100)] mt-0.5">
                                {cliente?.cli_nom} {cliente?.cli_ape}
                            </p>
                        </div>
                    </div>

                    <button type="button"
                        aria-label="Cerrar"
                        className="text-[var(--white)] hover:scale-110 transition-transform active:scale-90 p-2"
                        onClick={handleClose}
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Contenido */}
                <div className={`space-y-6 transition-all duration-500 delay-200 ${
                    isMounted && !isClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
                }`}>
                    {/* Estadísticas */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="bg-[var(--violet-600)] rounded-lg p-3.5 border border-[var(--violet-400)]">
                            <p className="text-2xl font-bold text-[var(--white)]">
                                {totalTransacciones}
                            </p>
                            <p className="text-base text-[var(--violet-100)]">Total transacciones</p>
                        </div>
                        <div className="bg-[var(--violet-600)] rounded-lg p-3.5 border border-[var(--violet-400)]">
                            <p className="text-2xl font-bold text-green-400">
                                {totalPuntos}
                            </p>
                            <p className="text-base text-[var(--violet-100)]">Puntos acumulados</p>
                        </div>
                        <div className="bg-[var(--violet-600)] rounded-lg p-3.5 border border-[var(--violet-400)]">
                            <p className="text-2xl font-bold text-[var(--white)]">
                                {totalCanjes}
                            </p>
                            <p className="text-base text-[var(--violet-100)]">Canjes realizados</p>
                        </div>
                    </div>

                    {/* Lista de transacciones */}
                    {loading ? (
                        <div className="text-center py-12">
                            <SpinnerLoader />
                            <p className="text-[var(--violet-100)] mt-4">Cargando historial...</p>
                        </div>
                    ) : error ? (
                        <div className="bg-red-500/20 border border-red-400 rounded-lg p-6 text-center">
                            <div className="text-red-300 mb-2">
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
                            <p className="text-red-200 font-medium">
                                Error al cargar el historial
                            </p>
                            <p className="text-red-300 text-sm mt-1">{error}</p>
                        </div>
                    ) : historial.length === 0 ? (
                        <div className="text-center py-5">
                            <History size={48} className="text-[var(--violet-200)] mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-[var(--violet-100)] mb-2">
                                Sin transacciones registradas
                            </h3>
                            <p className="text-[var(--violet-100)] text-sm">
                                El historial de transacciones aparecerá aquí cuando se realicen movimientos
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-2.5 max-h-96 overflow-y-auto">
                            {historial.map((item) => {
                                const esResta = esRestaPuntos(item);
                                const rojo = mostrarRojo(item);
                                return (
                                <div
                                    key={`${item.his_tar_fecha_trans}-${item.tra_tip_nom}`}
                                    className="bg-[var(--violet-600)] border border-[var(--violet-400)] rounded-lg p-3.5 hover:shadow-lg transition-all"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-3 flex-1">
                                            <div className={`p-2 rounded-lg shrink-0 ${
                                                rojo ? 'bg-red-500/25 text-red-400' : 'bg-green-500/25 text-green-400'
                                            }`}>
                                                {getTipoIcon(item)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-1.5">
                                                    <span className={`px-2.5 py-1 rounded-full text-sm font-medium ${
                                                        rojo ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'
                                                    }`}>
                                                        {item.tra_tip_nom}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 text-base text-[var(--violet-100)] mb-2">
                                                    <Calendar size={16} />
                                                    <span>{formatDateTime(item.his_tar_fecha_trans, 'es-ES')}</span>
                                                </div>
                                                <div className="grid grid-cols-3 gap-3 text-sm">
                                                    <div>
                                                        <p className="text-[var(--violet-100)] text-base">Puntos</p>
                                                        <p className={`font-semibold text-lg ${rojo ? 'text-red-400' : 'text-green-400'}`}>
                                                            {esResta ? '-' : '+'}{item.his_tar_puntos_trans}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[var(--violet-100)] text-base">Saldo anterior</p>
                                                        <p className="font-semibold text-[var(--white)] text-base">{item.his_tar_saldo_anterior}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[var(--violet-100)] text-base">Saldo nuevo</p>
                                                        <p className="font-semibold text-[var(--white)] text-base">{item.his_tar_saldo_nuevo}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}



