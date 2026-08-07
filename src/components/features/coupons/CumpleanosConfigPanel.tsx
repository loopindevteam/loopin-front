"use client";
import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Cake, Package, RefreshCw } from 'lucide-react';
import { useCumpleanosConfig, useRenovarCumpleanos } from '@/hooks/encargado/useCumpleanosConfig';
import { useEncargadoCapabilities } from '@/hooks/auth/useEncargadoCapabilities';
import { CumpleanosRenovarModal } from '@/components/modals/CumpleanosRenovarModal';
import { useToast } from '@/hooks/useToast';
import { getErrorMessage } from '@/types/api-error';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import PanelFeedback from '@/components/ui/PanelFeedback';
import { panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';
import type { RenovarCumpleRequest } from '@/types/codigos';

const PRODUCTO_PUBLICADO_EST_ID = 9;

export const CumpleanosConfigPanel: React.FC<{ className?: string }> = ({ className }) => {
    const { role } = useEncargadoCapabilities();
    const isEncargado = role === 'encargado';
    const { data: config, isLoading, isError, error, refetch } = useCumpleanosConfig();
    const renovarMutation = useRenovarCumpleanos();
    const { showToast } = useToast();
    const [isRenovarOpen, setIsRenovarOpen] = useState(false);

    if (isLoading) {
        return (
            <div
                className={cn(
                    'flex items-center gap-2 rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-4 text-sm text-[var(--lp-color-text-secondary)]',
                    className
                )}
            >
                <SpinnerLoader size="h-4 w-4" />
                Cargando cupón de cumpleaños...
            </div>
        );
    }

    if (isError) {
        return (
            <PanelFeedback
                variant="error"
                icon={Cake}
                title="No pudimos cargar el cupón de cumpleaños"
                description={getErrorMessage(error)}
                action={{ label: 'Reintentar', onClick: () => void refetch() }}
                className={className}
            />
        );
    }

    if (!config) {
        return (
            <div
                className={cn(
                    'flex flex-wrap items-center justify-between gap-3 rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-4',
                    className
                )}
            >
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] text-[var(--lp-color-icon-muted)]">
                        <Cake className="size-5" aria-hidden />
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-[var(--lp-color-text)]">
                            Todavía no tenés un cupón de cumpleaños
                        </p>
                        <p className="text-sm text-[var(--lp-color-text-secondary)]">
                            Creá un producto de tipo cumpleaños primero; el cupón se genera automáticamente.
                        </p>
                    </div>
                </div>
                {isEncargado ? (
                    <Link
                        href="/res/productos"
                        className={cn(panelToolbarBtnClass('primary'), 'gap-1.5 shrink-0')}
                    >
                        <Package className="size-4" aria-hidden />
                        Crear producto
                    </Link>
                ) : null}
            </div>
        );
    }

    const isPublicadoYActivo =
        config.pro_activo && config.pro_est === PRODUCTO_PUBLICADO_EST_ID;

    const handleConfirmRenovar = async (data: RenovarCumpleRequest) => {
        try {
            await renovarMutation.mutateAsync(data);
            showToast('Cupón de cumpleaños renovado correctamente', 'success');
        } catch (err) {
            showToast(getErrorMessage(err), 'error');
            throw err;
        }
    };

    return (
        <>
            <div
                className={cn(
                    'flex flex-wrap items-center justify-between gap-3 rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-4',
                    className
                )}
            >
                <div className="flex min-w-0 items-center gap-3">
                    <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)]">
                        {config.pro_url_foto ? (
                            <Image
                                src={config.pro_url_foto}
                                alt={config.pro_nom}
                                className="h-full w-full object-cover"
                                width={48}
                                height={48}
                            />
                        ) : (
                            <Cake className="size-5 text-[var(--lp-color-icon-muted)]" aria-hidden />
                        )}
                    </div>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-semibold text-[var(--lp-color-text)]">
                                {config.pro_nom}
                            </p>
                            <StatusBadge tone={isPublicadoYActivo ? 'success' : 'warning'}>
                                {isPublicadoYActivo ? 'Visible para clientes' : 'No visible aún'}
                            </StatusBadge>
                        </div>
                        <p className="text-sm text-[var(--lp-color-text-secondary)]">
                            Código <span className="font-mono font-semibold">{config.cod_prom_publico}</span>
                            {' · '}
                            {config.cod_prom_uso_max} usos restantes de {config.cod_prom_cant_def}
                            {' · '}
                            Expira {new Date(config.cod_prom_fecha_expiracion).toLocaleDateString()}
                        </p>
                        {!isPublicadoYActivo ? (
                            <p className="mt-0.5 text-xs text-[var(--lp-color-warning)]">
                                El cliente solo lo ve cuando el producto está activo y publicado.
                            </p>
                        ) : null}
                    </div>
                </div>
                {isEncargado ? (
                    <button
                        type="button"
                        onClick={() => setIsRenovarOpen(true)}
                        className={cn(panelToolbarBtnClass('quiet'), 'gap-1.5 shrink-0')}
                    >
                        <RefreshCw className="size-4" aria-hidden />
                        Renovar
                    </button>
                ) : null}
            </div>

            {isEncargado ? (
                <CumpleanosRenovarModal
                    isOpen={isRenovarOpen}
                    onClose={() => setIsRenovarOpen(false)}
                    onConfirm={handleConfirmRenovar}
                    config={config}
                    isLoading={renovarMutation.isPending}
                />
            ) : null}
        </>
    );
};
