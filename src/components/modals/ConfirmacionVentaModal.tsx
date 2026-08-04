"use client";

import React from 'react';
import {
    X,
    AlertTriangle,
    Check,
    DollarSign,
    Receipt,
    CreditCard,
    Award,
    ArrowLeft,
    type LucideIcon,
} from 'lucide-react';
import Button from '../ui/buttons/Button';
import { useModalA11y } from '@/hooks/useModalA11y';
import { maskDNI, formatPuntos } from '@/utils/utils';
import { formatRelacionPuntosLabel } from '@/lib/business/commerce';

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

function DetailRow({
    icon: Icon,
    label,
    value,
}: {
    icon: LucideIcon;
    label: string;
    value: React.ReactNode;
}) {
    return (
        <div className="flex items-center justify-between gap-3 py-3">
            <div className="flex min-w-0 items-center gap-2">
                <Icon size={18} className="shrink-0 text-[var(--violet-100)]" />
                <span className="text-sm font-medium text-[var(--violet-100)]">
                    {label}
                </span>
            </div>
            <span className="truncate text-right text-base font-semibold text-white">
                {value}
            </span>
        </div>
    );
}

export const ConfirmacionVentaModal: React.FC<ConfirmacionVentaModalProps> = ({
    visibility,
    onClose,
    onBack,
    onConfirm,
    ventaData,
    busy = false,
}) => {
    const { open, mounted, closing } = visibility;

    const { containerRef } = useModalA11y({
        isOpen: open && mounted,
        onClose: onClose,
        closeOnEscape: !busy,
    });

    if (!open && !mounted) return null;

    const visible = mounted && !closing;

    return (
        <div
            className={`fixed inset-0 z-[10001] flex items-center justify-center transition-opacity duration-300 ease-out ${
                visible ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
        >
            <button
                type="button"
                aria-label="Cerrar"
                className="absolute inset-0 h-full w-full cursor-default border-0 bg-[var(--lp-color-overlay)] p-0"
                onClick={onClose}
            />
            <div
                ref={containerRef}
                role="dialog"
                aria-modal="true"
                aria-label="Confirmar venta"
                tabIndex={-1}
                className={`relative max-h-[90dvh] w-[95%] max-w-2xl overflow-y-auto rounded-2xl bg-[var(--violet)] p-4 text-[var(--white)] shadow-xl transition-all duration-300 sm:p-8 ${
                    visible
                        ? 'translate-y-0 scale-100 opacity-100'
                        : 'translate-y-8 scale-95 opacity-0'
                }`}
            >
                <div className="mb-6 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-[var(--violet-200)] p-2 text-[var(--violet-600)]">
                            <AlertTriangle size={24} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold">
                                Confirmar venta
                            </h2>
                            <p className="mt-0.5 text-sm text-[var(--violet-100)]">
                                Revisá los datos antes de confirmar
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        aria-label="Cerrar"
                        className="shrink-0 p-2 text-[var(--white)] transition-transform hover:scale-110 active:scale-90"
                        onClick={onClose}
                        disabled={busy}
                    >
                        <X size={24} />
                    </button>
                </div>

                {ventaData ? (
                    <div className="mb-6">
                        <div className="divide-y divide-white/10">
                            <DetailRow
                                icon={CreditCard}
                                label="DNI del cliente"
                                value={maskDNI(ventaData.usu_cli_dni)}
                            />
                            <DetailRow
                                icon={Receipt}
                                label="Nº Ticket"
                                value={ventaData.com_nro_ticket}
                            />
                            <DetailRow
                                icon={DollarSign}
                                label="Monto"
                                value={`$${ventaData.com_monto.toLocaleString('es-AR', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                })}`}
                            />
                            {ventaData.relacion_puntos ? (
                                <DetailRow
                                    icon={Award}
                                    label="Relación"
                                    value={formatRelacionPuntosLabel(ventaData.relacion_puntos)}
                                />
                            ) : null}
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-4 rounded-lg border border-white/10 bg-white/5 px-4 py-3">
                            <span className="text-sm font-semibold text-[var(--violet-100)]">
                                Puntos a asignar
                            </span>
                            <span className="text-2xl font-black text-white">
                                {formatPuntos(ventaData.puntos_asignar)}
                            </span>
                        </div>
                    </div>
                ) : null}

                <p className="mb-6 text-sm text-[var(--violet-100)]/80">
                    Verificá que el monto y los puntos sean correctos.
                </p>

                <div className="flex gap-3 border-t border-white/10 pt-6">
                    <Button
                        onClick={onBack}
                        variant="modalQuiet"
                        className="flex-1"
                        disabled={busy}
                    >
                        <ArrowLeft size={16} className="shrink-0" />
                        Volver
                    </Button>
                    <Button
                        onClick={onConfirm}
                        variant="primary"
                        className="flex-1"
                        loading={busy}
                        loadingLabel="Confirmando..."
                        disabled={busy}
                    >
                        <Check size={16} />
                        Confirmar venta
                    </Button>
                </div>
            </div>
        </div>
    );
};
