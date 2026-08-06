"use client";

import React from 'react';
import {
    AlertTriangle,
    Check,
    DollarSign,
    Receipt,
    CreditCard,
    Award,
    ArrowLeft,
    User,
    type LucideIcon,
} from 'lucide-react';
import { formatPuntos } from '@/utils/utils';
import { formatRelacionPuntosLabel } from '@/lib/business/commerce';
import type { ClienteCompraSearchResult } from '@/types/venta';
import {
    FlowModalBody,
    FlowModalFooter,
    FlowModalHeader,
    FlowModalShell,
} from '@/components/modals/FlowModalShell';
import { panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';
import SpinnerLoader from '../ui/SpinerLoader';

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
        usu_cli_dni?: string;
        cliente: ClienteCompraSearchResult;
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
        <div className="flex items-center justify-between gap-3 border-b border-[var(--lp-color-border)] py-3 last:border-b-0">
            <div className="flex min-w-0 items-center gap-2">
                <Icon size={16} className="shrink-0 text-[var(--lp-color-text-secondary)]" />
                <span className="text-sm text-[var(--lp-color-text-secondary)]">{label}</span>
            </div>
            <span className="truncate text-right text-sm font-semibold text-[var(--lp-color-text)]">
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

    if (!open && !mounted) return null;

    const clienteLabel = ventaData
        ? `${ventaData.cliente.cli_nom} ${ventaData.cliente.cli_ape} · ···${ventaData.cliente.dni_ultimos_3}`
        : '';

    return (
        <FlowModalShell
            isMounted={mounted}
            isClosing={closing}
            onClose={onClose}
            label="Confirmar venta"
            closeOnEscape={!busy}
            zClass="z-[10001]"
        >
            <FlowModalHeader
                title="Confirmar venta"
                subtitle="Revisá los datos antes de confirmar"
                icon={<AlertTriangle className="size-4" strokeWidth={2} aria-hidden />}
                accent="warning"
                onClose={onClose}
                closeDisabled={busy}
            />

            <FlowModalBody className="space-y-4">
                {ventaData ? (
                    <>
                        <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] px-3">
                            <DetailRow icon={User} label="Cliente" value={clienteLabel} />
                            {ventaData.usu_cli_dni ? (
                                <DetailRow
                                    icon={CreditCard}
                                    label="DNI"
                                    value={`·······${ventaData.usu_cli_dni.slice(-3)}`}
                                />
                            ) : (
                                <DetailRow
                                    icon={CreditCard}
                                    label="Nº cliente"
                                    value={String(ventaData.cliente.cli_id)}
                                />
                            )}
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

                        <div className="flex items-center justify-between gap-4 rounded-[var(--lp-radius-md)] border border-[var(--lp-color-action-secondary)] bg-[var(--lp-color-action-secondary)] px-4 py-3">
                            <span className="text-sm font-semibold text-[var(--lp-color-action-on-secondary)]">
                                Puntos a asignar
                            </span>
                            <span className="text-2xl font-bold text-[var(--lp-color-action-primary)]">
                                {formatPuntos(ventaData.puntos_asignar)}
                            </span>
                        </div>
                    </>
                ) : null}

                <p className="text-sm text-[var(--lp-color-text-secondary)]">
                    Verificá que el monto y los puntos sean correctos.
                </p>
            </FlowModalBody>

            <FlowModalFooter>
                <button
                    type="button"
                    onClick={onBack}
                    disabled={busy}
                    className={cn(panelToolbarBtnClass('quiet'), 'gap-1.5')}
                >
                    <ArrowLeft className="size-4 shrink-0" aria-hidden />
                    Volver
                </button>
                <button
                    type="button"
                    onClick={onConfirm}
                    disabled={busy}
                    className={cn(panelToolbarBtnClass('primary'), 'gap-1.5')}
                >
                    {busy ? (
                        <>
                            <SpinnerLoader size="h-4 w-4" color="text-white" />
                            Confirmando...
                        </>
                    ) : (
                        <>
                            <Check className="size-4" aria-hidden />
                            Confirmar venta
                        </>
                    )}
                </button>
            </FlowModalFooter>
        </FlowModalShell>
    );
};
