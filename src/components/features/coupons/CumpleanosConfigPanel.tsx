'use client';
import React, { useCallback, useId, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { Cake, Camera, Package, RefreshCw } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import {
    useCumpleanosConfig,
    useRenovarCumpleanos,
    useUpdateCumpleanosFoto,
} from '@/hooks/encargado/useCumpleanosConfig';
import { useEncargadoCapabilities } from '@/hooks/auth/useEncargadoCapabilities';
import { CumpleanosRenovarModal } from '@/components/modals/CumpleanosRenovarModal';
import {
    CumpleanosAltaConfigModal,
    type CumpleanosAltaConfigPayload,
} from '@/components/modals/CumpleanosAltaConfigModal';
import { CuponModalStep2Productos } from '@/components/modals/CuponModalStep2Productos';
import { ProductImageCropModal } from '@/components/modals/product-form/ProductImageCropModal';
import { createCumpleanosFromTemplateAction } from '@/actions/encargado/cumpleanos';
import { useToast } from '@/hooks/useToast';
import { getErrorMessage } from '@/types/api-error';
import { unwrapActionResult } from '@/types/api/action-result';
import {
    resolvePlanLimitMutationMessage,
    resolvePlanUpgradeRequiredPrompt,
} from '@/lib/business/plan';
import { resolveImageModerationErrorMessage } from '@/lib/business/images/resolveImageModerationErrorMessage';
import { businessQueryKeys } from '@/lib/react-query/businessQueryKeys';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import PanelFeedback from '@/components/ui/PanelFeedback';
import { panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';
import type { RenovarCumpleRequest } from '@/types/codigos';
import { isProductoTipoCumpleanos, type Product } from '@/types/product';
import {
    CUMPLEANOS_SERVER_FIELDS,
    marksFormField,
} from '@/lib/business/promotions/couponServerFields';

const PRODUCTO_PUBLICADO_EST_ID = 9;
const ACCEPTED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg']);
const MAX_IMAGE_BYTES = 5_000_000;

type AltaStep = 'none' | 'pick' | 'config';

export const CumpleanosConfigPanel: React.FC<{
    className?: string;
    productos?: Product[];
    loadingProductos?: boolean;
}> = ({ className, productos = [], loadingProductos = false }) => {
    const { role } = useEncargadoCapabilities();
    const isEncargado = role === 'encargado';
    const { data: config, isLoading, isError, error, refetch } = useCumpleanosConfig();
    const renovarMutation = useRenovarCumpleanos();
    const updateFotoMutation = useUpdateCumpleanosFoto();
    const queryClient = useQueryClient();
    const { showToast } = useToast();
    const [isRenovarOpen, setIsRenovarOpen] = useState(false);
    const [altaStep, setAltaStep] = useState<AltaStep>('none');
    const [templateProducto, setTemplateProducto] = useState<Product | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const [cropOpen, setCropOpen] = useState(false);
    const [cropSourceUrl, setCropSourceUrl] = useState<string | null>(null);
    const [cropFileName, setCropFileName] = useState('cumpleanos.jpg');
    const cropSourceOwnedRef = useRef(false);
    const fileInputId = useId();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const productosPlantilla = useMemo(
        () => productos.filter((p) => !isProductoTipoCumpleanos(p) && Boolean(p.pro_url_foto)),
        [productos]
    );

    const revokeCropSource = useCallback(() => {
        if (cropSourceOwnedRef.current && cropSourceUrl?.startsWith('blob:')) {
            URL.revokeObjectURL(cropSourceUrl);
        }
        cropSourceOwnedRef.current = false;
        setCropSourceUrl(null);
    }, [cropSourceUrl]);

    const handleCloseCrop = useCallback(() => {
        setCropOpen(false);
        revokeCropSource();
    }, [revokeCropSource]);

    const handlePickPhoto = useCallback(
        (fileList: FileList | null) => {
            const file = fileList?.[0];
            if (!file) return;

            if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
                showToast('Solo se permiten archivos PNG y JPG', 'error');
                return;
            }
            if (file.size > MAX_IMAGE_BYTES) {
                showToast('El archivo debe ser menor a 5MB', 'error');
                return;
            }

            revokeCropSource();
            const objectUrl = URL.createObjectURL(file);
            cropSourceOwnedRef.current = true;
            setCropSourceUrl(objectUrl);
            setCropFileName(file.name || 'cumpleanos.jpg');
            setCropOpen(true);
        },
        [revokeCropSource, showToast]
    );

    const handleConfirmFoto = async (file: File) => {
        if (!config?.pro_id) return;
        try {
            await updateFotoMutation.mutateAsync({ proId: config.pro_id, file });
            showToast('Foto del cupón de cumpleaños actualizada', 'success');
            await refetch();
        } catch (err) {
            showToast(
                resolveImageModerationErrorMessage(err) || getErrorMessage(err),
                'error'
            );
            throw err;
        }
    };

    const handleConfirmRenovar = async (data: RenovarCumpleRequest) => {
        try {
            await renovarMutation.mutateAsync(data);
            showToast('Cupón de cumpleaños renovado correctamente', 'success');
        } catch (err) {
            // Si el error es de un campo, el modal lo marca: sin toast.
            if (!marksFormField(err, CUMPLEANOS_SERVER_FIELDS)) {
                showToast(getErrorMessage(err), 'error');
            }
            throw err;
        }
    };

    const handleConfirmAlta = async (coupon: CumpleanosAltaConfigPayload) => {
        if (!templateProducto) return;
        setIsCreating(true);
        try {
            const result = unwrapActionResult(
                await createCumpleanosFromTemplateAction({
                    template: {
                        pro_nom: templateProducto.pro_nom,
                        pro_url_foto: templateProducto.pro_url_foto,
                        pro_tyc: templateProducto.pro_tyc,
                    },
                    coupon,
                })
            );
            showToast(
                result.mensaje ||
                    (result.enviadoARevision
                        ? 'Cupón de cumpleaños creado y producto enviado a revisión.'
                        : 'Cupón de cumpleaños creado. Mandá el producto a revisión desde Productos.'),
                result.enviadoARevision ? 'success' : 'info'
            );
            setAltaStep('none');
            setTemplateProducto(null);
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: businessQueryKeys.cupones.cumpleanosConfig(),
                }),
                queryClient.invalidateQueries({ queryKey: ['productos'] }),
                queryClient.invalidateQueries({
                    queryKey: businessQueryKeys.business.compliance(),
                }),
                queryClient.invalidateQueries({
                    queryKey: businessQueryKeys.publication.root,
                }),
            ]);
            await refetch();
        } catch (err) {
            const upgrade = resolvePlanUpgradeRequiredPrompt(err, 'producto_cumpleanos');
            if (upgrade) {
                showToast(upgrade.message, 'error');
            } else if (!marksFormField(err, CUMPLEANOS_SERVER_FIELDS)) {
                showToast(
                    resolvePlanLimitMutationMessage(err, 'producto_cumpleanos') ||
                        getErrorMessage(err),
                    'error'
                );
            }
            throw err;
        } finally {
            setIsCreating(false);
        }
    };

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
            <>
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
                                Elegí cualquier producto como base y configurá el cupón acá. No hace
                                falta crear un producto especial.
                            </p>
                        </div>
                    </div>
                    {isEncargado ? (
                        <button
                            type="button"
                            onClick={() => {
                                setTemplateProducto(null);
                                setAltaStep('pick');
                            }}
                            className={cn(panelToolbarBtnClass('primary'), 'gap-1.5 shrink-0')}
                        >
                            <Package className="size-4" aria-hidden />
                            Configurar cupón
                        </button>
                    ) : null}
                </div>

                {isEncargado ? (
                    <>
                        <CuponModalStep2Productos
                            isOpen={altaStep === 'pick'}
                            onClose={() => {
                                setAltaStep('none');
                                setTemplateProducto(null);
                            }}
                            onBack={() => {
                                setAltaStep('none');
                                setTemplateProducto(null);
                            }}
                            onNext={(producto) => {
                                setTemplateProducto(producto);
                                setAltaStep('config');
                            }}
                            productos={productosPlantilla}
                            isLoading={loadingProductos}
                            stepBadge="PASO 1"
                            stepSubtitle="Elegí el producto que querés ofrecer de cumpleaños."
                            emptyListHint="Necesitás al menos un producto con foto para usarlo como plantilla."
                        />
                        <CumpleanosAltaConfigModal
                            isOpen={altaStep === 'config'}
                            onClose={() => {
                                setAltaStep('none');
                                setTemplateProducto(null);
                            }}
                            onBack={() => setAltaStep('pick')}
                            onConfirm={handleConfirmAlta}
                            producto={templateProducto}
                            isLoading={isCreating}
                        />
                    </>
                ) : null}
            </>
        );
    }

    const isPublicadoYActivo =
        config.pro_activo && config.pro_est === PRODUCTO_PUBLICADO_EST_ID;
    const isUploadingFoto = updateFotoMutation.isPending;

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
                        {isUploadingFoto ? (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                <SpinnerLoader size="h-4 w-4" color="text-white" />
                            </div>
                        ) : null}
                    </div>
                    <div className="min-w-0">
                        <p className="flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-[var(--lp-color-text-secondary)]">
                            <Cake className="size-3 shrink-0" aria-hidden />
                            Cupón de cumpleaños
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-semibold text-[var(--lp-color-text)]">
                                {config.pro_nom}
                            </p>
                            <StatusBadge tone={isPublicadoYActivo ? 'success' : 'warning'}>
                                {isPublicadoYActivo ? 'Visible para clientes' : 'No visible aún'}
                            </StatusBadge>
                        </div>
                        <p className="text-sm text-[var(--lp-color-text-secondary)]">
                            Código{' '}
                            <span className="font-mono font-semibold">
                                {config.cod_prom_publico}
                            </span>
                            {' · '}
                            {config.cod_prom_uso_max} usos restantes de {config.cod_prom_cant_def}
                            {' · '}
                            Expira{' '}
                            {new Date(config.cod_prom_fecha_expiracion).toLocaleDateString()}
                        </p>
                        {!isPublicadoYActivo ? (
                            <p className="mt-0.5 text-xs text-[var(--lp-color-warning)]">
                                El cliente solo lo ve cuando el producto está activo y publicado.
                            </p>
                        ) : null}
                    </div>
                </div>
                {isEncargado ? (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <input
                            ref={fileInputRef}
                            id={fileInputId}
                            type="file"
                            accept="image/png,image/jpeg,image/jpg"
                            className="sr-only"
                            aria-label="Cambiar foto del cupón de cumpleaños"
                            disabled={isUploadingFoto}
                            onChange={(e) => {
                                handlePickPhoto(e.target.files);
                                e.target.value = '';
                            }}
                        />
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploadingFoto}
                            className={cn(panelToolbarBtnClass('quiet'), 'gap-1.5')}
                        >
                            <Camera className="size-4" aria-hidden />
                            Cambiar foto
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsRenovarOpen(true)}
                            disabled={isUploadingFoto}
                            className={cn(panelToolbarBtnClass('quiet'), 'gap-1.5')}
                        >
                            <RefreshCw className="size-4" aria-hidden />
                            Renovar
                        </button>
                    </div>
                ) : null}
            </div>

            {isEncargado ? (
                <>
                    <CumpleanosRenovarModal
                        isOpen={isRenovarOpen}
                        onClose={() => setIsRenovarOpen(false)}
                        onConfirm={handleConfirmRenovar}
                        config={config}
                        isLoading={renovarMutation.isPending}
                    />
                    <ProductImageCropModal
                        isOpen={cropOpen}
                        imageSrc={cropSourceUrl}
                        fileName={cropFileName}
                        onClose={handleCloseCrop}
                        onConfirm={(file) => {
                            void handleConfirmFoto(file);
                        }}
                    />
                </>
            ) : null}
        </>
    );
};
