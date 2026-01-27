"use client";

import React from 'react';
import { X, AlertTriangle, Check, DollarSign, Receipt, Award } from 'lucide-react';
import Button from '../ui/buttons/Button';
import SpinnerLoader from '../ui/SpinerLoader';

interface ConfirmacionVentaModalProps {
    isOpen: boolean;
    isMounted: boolean;
    isClosing: boolean;
    onClose: () => void;
    onBack: () => void;
    onConfirm: () => void;
    ventaData: {
        usu_cli_dni: string;
        com_nro_ticket: string;
        com_monto: number;
        puntos_asignar: number;
        relacion_puntos?: number;
    } | null;
    isLoading?: boolean;

}

export const ConfirmacionVentaModal: React.FC<ConfirmacionVentaModalProps> = ({
    isOpen,
    isMounted,
    isClosing,
    onClose,
    onBack,
    onConfirm,
    ventaData,
    isLoading = false
}) => {
    if (!isOpen && !isMounted) return null;

    return (
        <div
            className={`fixed inset-0 z-[10001] flex items-center justify-center transition-all duration-300 ${isMounted ? "opacity-100" : "opacity-0"
                } ${isClosing
                    ? "backdrop-blur-none bg-black/0"
                    : "backdrop-blur-sm bg-black/60"
                }`}
            onClick={onClose}
        >
            <div
                className={`relative bg-[var(--violet)] text-[var(--white)] rounded-2xl p-8 w-[90%] max-w-md shadow-xl transition-all duration-300 ${isMounted && !isClosing
                    ? "opacity-100 scale-100 translate-y-0"
                    : "opacity-0 scale-95 translate-y-8"
                    }`}
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    className="absolute top-4 right-4 text-[var(--white)] hover:scale-110 transition-transform active:scale-90"
                    onClick={onClose}
                >
                    <X size={24} className="hover:rotate-90 transition-transform duration-200" />
                </button>

                <div className="flex flex-col gap-4">
                    {/* Header */}
                    <div className="flex items-center gap-3">
                        <div className="flex-shrink-0">
                            <AlertTriangle size={32} className="text-[var(--violet-200)]" />
                        </div>
                        <span
                            className={`bg-[var(--violet-200)] text-[var(--violet-600)] px-3 py-1 rounded-lg font-bold text-lg transition-all duration-500 delay-100 ${isMounted && !isClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
                                }`}
                        >
                            CONFIRMAR VENTA
                        </span>
                    </div>

                    {/* Mensaje principal */}
                    <div
                        className={`text-center text-md text-[var(--violet-100)] transition-all duration-500 delay-150 ${isMounted && !isClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
                            }`}
                    >
                        ¿Estás seguro de que deseas registrar esta venta?
                    </div>

                    {/* Detalles de la venta */}
                    {ventaData && (
                        <div
                            className={`bg-[var(--violet-600)] rounded-lg p-5 space-y-3 transition-all duration-500 delay-200 ${isMounted && !isClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
                                }`}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-[var(--violet-200)]">
                                    <Receipt size={18} />
                                    <span className="text-sm font-medium">DNI Cliente</span>
                                </div>
                                <span className="font-bold text-lg">{ventaData.usu_cli_dni}</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-[var(--violet-200)]">
                                    <Receipt size={18} />
                                    <span className="text-sm font-medium">Nº Ticket</span>
                                </div>
                                <span className="font-bold">{ventaData.com_nro_ticket}</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-[var(--violet-200)]">
                                    <DollarSign size={18} />
                                    <span className="text-sm font-medium">Monto</span>
                                </div>
                                <span className="font-bold text-lg">
                                    ${ventaData.com_monto.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                            </div>

                            {/* Separador */}
                            <div className="border-t border-[var(--violet-400)] my-2"></div>

                            {/* Relación de conversión */}
                            {ventaData.relacion_puntos && (
                                <div className="bg-[var(--violet-500)]/50 rounded-lg p-3">
                                    <div className="text-xs text-[var(--violet-200)] mb-1">
                                        Relación de conversión
                                    </div>
                                    <div className="text-sm text-white font-medium">
                                        ${(1 / ventaData.relacion_puntos).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} = 1 punto
                                    </div>
                                </div>
                            )}

                            {/* Puntos a asignar - destacado */}
                            <div className="bg-[var(--violet-200)] text-[var(--violet-600)] rounded-lg p-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Award size={20} />
                                        <span className="text-sm font-semibold">Puntos a asignar</span>
                                    </div>
                                    <span className="font-black text-2xl">
                                        {ventaData.puntos_asignar.toLocaleString('es-AR')}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Advertencia */}
                    <div
                        className={`bg-amber-50 border border-amber-200 rounded-lg p-4 transition-all duration-500 delay-250 ${isMounted && !isClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
                            }`}
                    >
                        <div className="flex items-start space-x-2">
                            <div className="flex-shrink-0 mt-0.5">
                                <AlertTriangle size={16} className="text-amber-800" />
                            </div>
                            <div className="text-left">
                                <div className="text-sm text-amber-700 leading-relaxed">
                                    Verifica que el monto y los puntos sean correctos. Esta acción no se puede deshacer.
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Botones */}
                    <div
                        className={`flex gap-3 pt-4 transition-all duration-500 delay-300 ${isMounted && !isClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
                            }`}
                    >
                        <Button
                            onClick={onBack}
                            variant="outline"
                            className="flex-1 border-[var(--violet-200)] text-[var(--violet-200)] hover:bg-[var(--violet-600)] hover:border-[var(--violet-200)] hover:text-white"
                        >
                            Volver
                        </Button>
                        <Button
                            onClick={onConfirm}
                            variant="success"
                            className="flex-1 flex items-center justify-center gap-2"
                            disabled={isLoading} // 🆕 Deshabilitar mientras carga
                        >
                            {isLoading ? ( // 🆕 Mostrar loading
                                <>
                                    <SpinnerLoader />
                                    Confirmando...
                                </>
                            ) : (
                                <>
                                    <Check size={16} />
                                    Confirmar Venta
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}