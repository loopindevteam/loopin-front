"use client";

import React from 'react';
import { X, AlertTriangle, Check, DollarSign, Receipt, Award, ArrowLeft } from 'lucide-react';
import Button from '../ui/buttons/Button';
import SpinnerLoader from '../ui/SpinerLoader';
import { maskDNI, formatPuntos } from '@/utils/utils';

interface ConfirmacionVentaModalProps {
    visibility: {
        open: boolean;
        mounted: boolean;
        closing: boolean;
    };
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
    busy?: boolean;
}


export const ConfirmacionVentaModal: React.FC<ConfirmacionVentaModalProps> = ({
    visibility,
    onClose,
    onBack,
    onConfirm,
    ventaData,
    busy = false
}) => {
    const { open, mounted, closing } = visibility;
    if (!open && !mounted) return null;

    return (
        <div
            className={`fixed inset-0 z-[10001] flex items-center justify-center backdrop-blur-sm bg-black/60 transition-opacity duration-300 ease-out ${mounted && !closing ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
            <button
                type="button"
                aria-label="Cerrar"
                className="absolute inset-0 w-full h-full border-0 p-0 backdrop-blur-sm bg-black/60 cursor-default"
                onClick={onClose}
            />
            <div
                className={`relative bg-[var(--violet)] text-[var(--white)] rounded-2xl p-4 sm:p-8 w-[90%] max-w-md max-h-[90dvh] overflow-y-auto shadow-xl transition-all duration-300 ${mounted && !closing
                    ? "opacity-100 scale-100 translate-y-0"
                    : "opacity-0 scale-95 translate-y-8"
                    }`}
            >
                <button type="button"
                        aria-label="Cerrar"
                    className="absolute top-4 right-4 text-[var(--white)] hover:scale-110 transition-transform active:scale-90"
                    onClick={onClose}
                >
                    <X size={24} className="hover:rotate-90 transition-transform duration-200" />
                </button>

                <div className="flex flex-col gap-5">
                    {/* Header */}
                    <div className="flex items-center justify-start gap-3 text-left">
                        <div className="flex-shrink-0">
                            <AlertTriangle size={32} className="text-[var(--violet-100)]" />
                        </div>
                        <span
                            className={`bg-[var(--violet-200)] text-[var(--violet-100)] px-4 py-1.5 rounded-lg font-bold text-lg transition-all duration-500 delay-100 ${mounted && !closing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
                                }`}
                        >
                            CONFIRMAR VENTA
                        </span>
                    </div>

                    {/* Mensaje principal */}
                    <div
                        className={`text-center text-md text-[var(--violet-100)] px-2 transition-all duration-500 delay-150 ${mounted && !closing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
                            }`}
                    >
                        ¿Estás seguro de que deseas registrar esta venta?
                    </div>

                    {/* Detalles de la venta */}
                    {ventaData && (
                        <div
                            className={`bg-[var(--violet-600)] rounded-lg p-5 transition-all duration-500 delay-200 ${mounted && !closing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
                                }`}
                        >
                            <div className="space-y-4">
                                <div className="flex items-center justify-between gap-4 py-1">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <Receipt size={18} className="text-[var(--violet-100)] flex-shrink-0" />
                                        <span className="text-sm font-medium text-[var(--violet-100)]">DNI del cliente</span>
                                    </div>
                                    <span className="font-bold text-lg text-white truncate">{maskDNI(ventaData.usu_cli_dni)}</span>
                                </div>

                                <div className="flex items-center justify-between gap-4 py-1">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <Receipt size={18} className="text-[var(--violet-100)] flex-shrink-0" />
                                        <span className="text-sm font-medium text-[var(--violet-100)]">Nº Ticket</span>
                                    </div>
                                    <span className="font-bold text-lg text-white truncate">{ventaData.com_nro_ticket}</span>
                                </div>

                                <div className="flex items-center justify-between gap-4 py-1">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <DollarSign size={18} className="text-[var(--violet-100)] flex-shrink-0" />
                                        <span className="text-sm font-medium text-[var(--violet-100)]">Monto</span>
                                    </div>
                                    <span className="font-bold text-lg text-white">
                                        ${ventaData.com_monto.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </span>
                                </div>
                            </div>

                            {/* Separador */}
                            <div className="border-t border-[var(--violet-400)] my-4" />

                            {/* Relación de conversión */}
                            {ventaData.relacion_puntos && (
                                <div className="flex items-center justify-between gap-4 py-1 mb-4">
                                    <span className="text-sm font-medium text-[var(--violet-100)]">Relación de conversión</span>
                                    <span className="text-sm font-medium text-white">
                                        ${(1 / ventaData.relacion_puntos).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} = 1 punto
                                    </span>
                                </div>
                            )}

                            {/* Puntos a asignar - misma estructura simétrica */}
                            <div className="flex items-center justify-between gap-4 bg-[var(--violet-200)]/20 rounded-lg px-4 py-4 border border-[var(--violet-200)]/30">
                                <div className="flex items-center gap-2 min-w-0">
                                    <Award size={18} className="text-[var(--violet-100)] flex-shrink-0" />
                                    <span className="text-sm font-semibold text-[var(--violet-100)]">Puntos a asignar</span>
                                </div>
                                <span className="font-black text-2xl text-white">
                                    {formatPuntos(ventaData.puntos_asignar)}
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Advertencia */}
                    <div
                        className={`bg-amber-50 border border-amber-200 rounded-lg p-4 transition-all duration-500 delay-250 ${mounted && !closing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
                            }`}
                    >
                        <div className="flex items-start space-x-2">
                            <div className="flex-shrink-0 mt-0.5">
                                <AlertTriangle size={16} className="text-amber-800" />
                            </div>
                            <div className="text-left">
                                <div className="text-sm text-amber-700 leading-relaxed">
                                    Verifica que el monto y los puntos sean correctos.
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Botones */}
                    <div
                        className={`flex gap-3 pt-2 transition-all duration-500 delay-300 ${mounted && !closing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
                            }`}
                    >
                        <Button
                            onClick={onBack}
                            variant="modalQuiet"
                            className="flex-1 flex items-center justify-center gap-2"
                        >
                            <ArrowLeft size={16} className="shrink-0" />
                            Volver
                        </Button>
                        <Button
                            onClick={onConfirm}
                            variant="success"
                            className="flex-1 flex items-center justify-center gap-2"
                            disabled={busy}
                        >
                            {busy ? (
                                <>
                                    <SpinnerLoader />
                                    Confirmando...
                                </>
                            ) : (
                                <>
                                    <Check size={16} />
                                    Confirmar venta
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}