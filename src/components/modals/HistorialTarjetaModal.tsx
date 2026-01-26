"use client";

import React from 'react';
import { Calendar, TrendingUp, TrendingDown, History, CreditCard } from 'lucide-react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useHistorialTarjetaEncargado } from '@/hooks/useHistorialTarjetaEncargado';
import { ClienteCompleto } from '@/types/clienteCompleto';
import SpinnerLoader from '../ui/SpinerLoader';
import { formatDateTime } from '@/utils/utils';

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


    const getTipoIcon = (tipo: string) => {
        if (tipo === 'PUNTOS') {
            return <TrendingUp size={16} className="text-green-300" />;
        }
        if (tipo === 'CANJE') {
            return <TrendingDown size={16} className="text-red-300" />;
        }
        return <History size={16} className="text-gray-300" />;
    };

    if (!isOpen && !isMounted) return null;

    return (
        <div
            className={`fixed inset-0 z-9996 flex items-center justify-center transition-all duration-300 ${
                isMounted ? "opacity-100" : "opacity-0"
            } ${
                isClosing ? "backdrop-blur-none bg-black/0" : "backdrop-blur-sm bg-black/60"
            }`}
            onClick={handleClose}
        >
            <div
                className={`relative bg-[var(--violet)] text-[var(--white)] rounded-2xl p-8 w-[95%] max-w-4xl max-h-[90vh] overflow-y-auto shadow-xl transition-all duration-300 ${
                    isMounted && !isClosing
                        ? "opacity-100 scale-100 translate-y-0"
                        : "opacity-0 scale-95 translate-y-8"
                }`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className={`flex items-center justify-between mb-6 transition-all duration-500 delay-100 ${
                    isMounted && !isClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
                }`}>
                    <div className="flex items-center gap-3">
                        <div className="bg-[var(--violet-200)] text-[var(--violet-600)] p-2 rounded-lg">
                            <CreditCard size={24} />
                        </div>
                        <div>
                            <span className="bg-[var(--violet-200)] text-[var(--violet-600)] px-3 py-1 rounded-lg font-bold text-sm">
                                HISTORIAL
                            </span>
                            <h2 className="text-2xl font-bold mt-1">
                                Historial de Tarjeta
                            </h2>
                            <p className="text-sm text-[var(--violet-100)] mt-1">
                                {cliente?.cli_nom} {cliente?.cli_ape}
                            </p>
                        </div>
                    </div>

                    <button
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
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-[var(--violet-600)] rounded-lg p-4 border border-[var(--violet-400)]">
                            <p className="text-2xl font-bold text-[var(--white)]">
                                {totalTransacciones}
                            </p>
                            <p className="text-sm text-[var(--violet-100)]">Total Transacciones</p>
                        </div>
                        <div className="bg-[var(--violet-600)] rounded-lg p-4 border border-[var(--violet-400)]">
                            <p className="text-2xl font-bold text-green-300">
                                {totalPuntos}
                            </p>
                            <p className="text-sm text-[var(--violet-100)]">Puntos Acumulados</p>
                        </div>
                        <div className="bg-[var(--violet-600)] rounded-lg p-4 border border-[var(--violet-400)]">
                            <p className="text-2xl font-bold text-red-300">
                                {totalCanjes}
                            </p>
                            <p className="text-sm text-[var(--violet-100)]">Canjes Realizados</p>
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
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {historial.map((item, index) => (
                                <div
                                    key={index}
                                    className="bg-[var(--violet-600)] border border-[var(--violet-400)] rounded-lg p-4 hover:shadow-lg transition-all"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-3 flex-1">
                                            <div className={`p-2 rounded-lg ${
                                                item.tra_tip_nom === 'PUNTOS' 
                                                    ? 'bg-green-500/20 text-green-300' 
                                                    : item.tra_tip_nom === 'CANJE'
                                                    ? 'bg-red-500/20 text-red-300'
                                                    : 'bg-gray-500/20 text-gray-300'
                                            }`}>
                                                {getTipoIcon(item.tra_tip_nom)}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                        item.tra_tip_nom === 'PUNTOS' 
                                                            ? 'bg-green-500/20 text-green-300' 
                                                            : item.tra_tip_nom === 'CANJE'
                                                            ? 'bg-red-500/20 text-red-300'
                                                            : 'bg-gray-500/20 text-gray-300'
                                                    }`}>
                                                        {item.tra_tip_nom}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-4 text-sm text-[var(--violet-100)] mb-3">
                                                    <div className="flex items-center gap-1">
                                                        <Calendar size={14} />
                                                        <span>{formatDateTime(item.his_tar_fecha_trans, 'es-ES')}</span>
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-3 gap-4 text-xs">
                                                    <div>
                                                        <p className="text-[var(--violet-100)]">Puntos</p>
                                                        <p className={`font-semibold ${
                                                            item.his_tar_puntos_trans >= 0 ? 'text-green-300' : 'text-red-300'
                                                        }`}>
                                                            {item.his_tar_puntos_trans >= 0 ? '+' : ''}{item.his_tar_puntos_trans}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[var(--violet-100)]">Saldo Anterior</p>
                                                        <p className="font-semibold text-[var(--white)]">{item.his_tar_saldo_anterior}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[var(--violet-100)]">Saldo Nuevo</p>
                                                        <p className="font-semibold text-[var(--white)]">{item.his_tar_saldo_nuevo}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}



