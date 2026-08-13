"use client";

import React from 'react';
import { Calendar, TrendingUp, TrendingDown, History, CreditCard } from 'lucide-react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useHistorialTarjetaEncargado } from '@/hooks/useHistorialTarjetaEncargado';
import { ClienteCompleto } from '@/types/clienteCompleto';
import SpinnerLoader from '../ui/SpinerLoader';
import { formatDateTime } from '@/utils/utils';
import {
    FlowModalBody,
    FlowModalHeader,
    FlowModalShell,
} from '@/components/modals/FlowModalShell';

function esRestaPuntos(item: { his_tar_saldo_anterior: number; his_tar_saldo_nuevo: number }) {
    return item.his_tar_saldo_nuevo < item.his_tar_saldo_anterior;
}

function mostrarRojo(item: { his_tar_saldo_anterior: number; his_tar_saldo_nuevo: number }) {
    return esRestaPuntos(item);
}

function getTipoIcon(item: {
    tra_tip_nom: string;
    his_tar_saldo_anterior: number;
    his_tar_saldo_nuevo: number;
}) {
    if (mostrarRojo(item)) return <TrendingDown size={16} className="text-[var(--lp-color-danger)]" />;
    return <TrendingUp size={16} className="text-[var(--lp-color-success)]" />;
}

interface HistorialTarjetaModalProps {
    isOpen: boolean;
    onClose: () => void;
    cliente: ClienteCompleto | null;
}

export function HistorialTarjetaModal({ isOpen, onClose, cliente }: HistorialTarjetaModalProps) {
    const { isMounted, isClosing, handleClose } = useAnimatedModal(isOpen, onClose);
    const tarjetaId = cliente?.tar_id;

    const { historial, loading, error, totalTransacciones, totalCanjes, totalPuntos } =
        useHistorialTarjetaEncargado({
            enabled: isOpen && !!tarjetaId,
            tarjetaId: tarjetaId,
        });

    if (!isOpen && !isMounted) return null;

    return (
        <FlowModalShell
            isMounted={isMounted}
            isClosing={isClosing}
            onClose={handleClose}
            label="Historial de tarjeta"
            zClass="z-[9996]"
        >
            <FlowModalHeader
                step="Historial"
                title="Historial de tarjeta"
                subtitle={
                    cliente ? `${cliente.cli_nom} ${cliente.cli_ape}` : undefined
                }
                icon={<CreditCard className="size-4" strokeWidth={2} aria-hidden />}
                accent="brand"
                onClose={handleClose}
            />

            <FlowModalBody className="space-y-4">
                <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-2.5 text-center">
                        <p className="text-lg font-bold text-[var(--lp-color-text)]">
                            {totalTransacciones}
                        </p>
                        <p className="text-[10px] text-[var(--lp-color-text-secondary)]">
                            Transacciones
                        </p>
                    </div>
                    <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-success-border)] bg-[var(--lp-color-success-surface)] p-2.5 text-center">
                        <p className="text-lg font-bold text-[var(--lp-color-success)]">
                            {totalPuntos}
                        </p>
                        <p className="text-[10px] text-[var(--lp-color-text-secondary)]">Puntos</p>
                    </div>
                    <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-2.5 text-center">
                        <p className="text-lg font-bold text-[var(--lp-color-text)]">{totalCanjes}</p>
                        <p className="text-[10px] text-[var(--lp-color-text-secondary)]">Canjes</p>
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center gap-2 py-10 text-[var(--lp-color-text-secondary)]">
                        <SpinnerLoader color="text-[var(--lp-color-action-primary)]" />
                        <p className="text-sm">Cargando historial...</p>
                    </div>
                ) : error ? (
                    <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-danger-border)] bg-[var(--lp-color-danger-surface)] p-4 text-center text-sm text-[var(--lp-color-danger)]">
                        <p className="font-medium">Error al cargar el historial</p>
                        <p className="mt-1 text-xs">{error}</p>
                    </div>
                ) : historial.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 py-10 text-center">
                        <History className="size-10 text-[var(--lp-color-icon-muted)]" />
                        <h3 className="text-sm font-semibold text-[var(--lp-color-text)]">
                            Sin transacciones
                        </h3>
                        <p className="max-w-xs text-xs text-[var(--lp-color-text-secondary)]">
                            El historial aparecerá cuando haya movimientos
                        </p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {historial.map((item) => {
                            const esResta = esRestaPuntos(item);
                            const rojo = mostrarRojo(item);
                            return (
                                <div
                                    key={`${item.his_tar_fecha_trans}-${item.tra_tip_nom}`}
                                    className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-3"
                                >
                                    <div className="flex items-start gap-3">
                                        <div
                                            className={`rounded-[var(--lp-radius-md)] p-2 ${
                                                rojo
                                                    ? 'bg-[var(--lp-color-danger-surface)]'
                                                    : 'bg-[var(--lp-color-success-surface)]'
                                            }`}
                                        >
                                            {getTipoIcon(item)}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="mb-1 flex flex-wrap items-center gap-2">
                                                <span
                                                    className={`rounded-[var(--lp-radius-md)] px-2 py-0.5 text-[10px] font-semibold ${
                                                        rojo
                                                            ? 'bg-[var(--lp-color-danger-surface)] text-[var(--lp-color-danger)]'
                                                            : 'bg-[var(--lp-color-success-surface)] text-[var(--lp-color-success)]'
                                                    }`}
                                                >
                                                    {item.tra_tip_nom}
                                                </span>
                                                <span className="inline-flex items-center gap-1 text-[11px] text-[var(--lp-color-text-secondary)]">
                                                    <Calendar size={12} />
                                                    {formatDateTime(item.his_tar_fecha_trans, 'es-ES')}
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-3 gap-2 text-xs">
                                                <div>
                                                    <p className="text-[var(--lp-color-text-secondary)]">
                                                        Puntos
                                                    </p>
                                                    <p
                                                        className={`font-semibold ${
                                                            rojo
                                                                ? 'text-[var(--lp-color-danger)]'
                                                                : 'text-[var(--lp-color-success)]'
                                                        }`}
                                                    >
                                                        {esResta ? '-' : '+'}
                                                        {item.his_tar_puntos_trans}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-[var(--lp-color-text-secondary)]">
                                                        Anterior
                                                    </p>
                                                    <p className="font-semibold text-[var(--lp-color-text)]">
                                                        {item.his_tar_saldo_anterior}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-[var(--lp-color-text-secondary)]">
                                                        Nuevo
                                                    </p>
                                                    <p className="font-semibold text-[var(--lp-color-text)]">
                                                        {item.his_tar_saldo_nuevo}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </FlowModalBody>
        </FlowModalShell>
    );
}
