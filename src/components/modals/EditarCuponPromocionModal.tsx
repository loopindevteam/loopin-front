"use client";
import React, { useMemo, useReducer, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Calendar, Hash, Pencil, Tag } from 'lucide-react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useAdjustOnOpen } from '@/hooks/useAdjustOnOpen';
import { useOpenSession } from '@/hooks/useOpenSession';
import type { CuponView, PatchCodigoPromocionRequest } from '@/types/codigos';
import type { Product } from '@/types/product';
import { logger } from '@/utils/logger';
import { buildCodPromNom, resolvePromoProductDisplayName } from '@/utils/imageUrl';
import Input from '@/components/ui/inputs/Input';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import {
    FlowModalBody,
    FlowModalFooter,
    FlowModalHeader,
    FlowModalShell,
} from '@/components/modals/FlowModalShell';
import { panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';
import { applyServerErrors, serverFieldMessage } from '@/lib/forms/applyServerErrors';
import {
    PROMOCION_BENEFICIO_SERVER_FIELDS,
    PROMOCION_EDICION_SERVER_FIELDS,
} from '@/lib/business/promotions/couponServerFields';
import { CuponModalStep3BenefitSection } from '@/components/modals/cupon-step3-promocion/CuponModalStep3BenefitSection';
import {
    benefitFormReducer,
    buildCodPromDescFromState,
    initialBenefitFormState,
    sanitizeNx1Digits,
    sanitizePercentDigits,
} from '@/components/modals/cupon-step3-promocion/benefitFormState';

const editSchema = z.object({
    cod_prom_tyc: z
        .string()
        .optional()
        .refine((val) => {
            if (val && val.trim().length > 0) {
                return val.trim().length >= 5 && val.trim().length <= 500;
            }
            return true;
        }, {
            message: 'Los términos y condiciones deben tener entre 5 y 500 caracteres',
        }),
    cod_prom_cant_def: z
        .number({ invalid_type_error: 'Ingresá una capacidad válida' })
        .int('Debe ser un número entero')
        .min(1, 'Mínimo 1')
        .max(2_147_483_647, 'Capacidad demasiado alta'),
    cod_prom_fecha_expiracion: z
        .string()
        .min(1, 'La fecha de expiración es requerida')
        .refine((date) => {
            const parsed = new Date(date);
            return !Number.isNaN(parsed.getTime()) && parsed > new Date();
        }, 'La fecha debe ser futura'),
});

type FormData = z.infer<typeof editSchema>;

function pad2(n: number) {
    return String(n).padStart(2, '0');
}

function toDatetimeLocalValue(isoOrLocal: string): string {
    const d = new Date(isoOrLocal);
    if (Number.isNaN(d.getTime())) return '';
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function valuesFromCupon(cupon: CuponView): FormData {
    const capacidad =
        cupon.cod_prom_cant_def != null && cupon.cod_prom_cant_def > 0
            ? cupon.cod_prom_cant_def
            : cupon.uso_maximo;

    return {
        cod_prom_tyc: cupon.cod_prom_tyc?.trim() || '',
        cod_prom_cant_def: capacidad,
        cod_prom_fecha_expiracion: toDatetimeLocalValue(cupon.fecha_expiracion),
    };
}

export interface EditarCuponPromocionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (data: PatchCodigoPromocionRequest) => Promise<void>;
    cupon: CuponView | null;
    /** Catálogo para resolver el nombre legible del producto vinculado. */
    productos?: Product[];
    isLoading?: boolean;
}

export const EditarCuponPromocionModal: React.FC<EditarCuponPromocionModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    cupon,
    productos = [],
    isLoading = false,
}) => {
    const { isMounted, isClosing: hookIsClosing } = useAnimatedModal(isOpen, onClose);
    const openSession = useOpenSession(isOpen);
    const [isClosing] = useAdjustOnOpen(isOpen);

    const [benefitState, dispatchBenefit] = useReducer(
        benefitFormReducer,
        initialBenefitFormState
    );

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
        setError,
    } = useForm<FormData>({
        resolver: zodResolver(editSchema),
        defaultValues: cupon ? valuesFromCupon(cupon) : undefined,
    });

    const lockedProductName = useMemo(() => {
        if (!cupon) return '';
        return resolvePromoProductDisplayName({
            cod_prom_nom: cupon.producto_nombre,
            cod_prom_desc: cupon.cod_prom_desc,
            pro_url_foto: cupon.pro_url_foto,
            productos,
        });
    }, [cupon, productos]);

    const prevOpenSessionRef = useRef(openSession);
    if (openSession !== prevOpenSessionRef.current) {
        prevOpenSessionRef.current = openSession;
        if (cupon) {
            reset(valuesFromCupon(cupon));
            dispatchBenefit({ type: 'hydrateFromDesc', desc: cupon.cod_prom_desc });
        }
    }

    const effectiveIsClosing = isClosing || hookIsClosing;
    const busy = isSubmitting || isLoading;

    const previewDescResult = buildCodPromDescFromState(benefitState);
    const previewDesc = previewDescResult.ok ? previewDescResult.value : '—';

    const handleFormSubmit = async (data: FormData) => {
        if (!cupon) return;

        const descResult = buildCodPromDescFromState(benefitState);
        if (!descResult.ok) {
            dispatchBenefit({ type: 'setBenefitError', value: descResult.message });
            return;
        }
        if (!lockedProductName.trim()) {
            dispatchBenefit({
                type: 'setBenefitError',
                value: 'No se pudo resolver el producto vinculado al cupón',
            });
            return;
        }
        dispatchBenefit({ type: 'setBenefitError', value: null });

        const tycTrimmed = data.cod_prom_tyc?.trim() ?? '';
        const payload: PatchCodigoPromocionRequest = {
            cod_prom_nom: buildCodPromNom(descResult.value, lockedProductName),
            cod_prom_desc: descResult.value,
            cod_prom_tyc: tycTrimmed.length > 0 ? tycTrimmed : null,
            cod_prom_cant_def: data.cod_prom_cant_def,
            cod_prom_fecha_expiracion: data.cod_prom_fecha_expiracion,
        };

        try {
            await onConfirm(payload);
            onClose();
        } catch (error) {
            logger.error('Error al editar cupón promocional', error, { category: 'api' });
            // El flujo no muestra toast si el error es de un campo: se marca acá.
            applyServerErrors(error, setError, PROMOCION_EDICION_SERVER_FIELDS);
            const benefitMessage = serverFieldMessage(error, PROMOCION_BENEFICIO_SERVER_FIELDS);
            if (benefitMessage) {
                dispatchBenefit({ type: 'setBenefitError', value: benefitMessage });
            }
        }
    };

    if (!isOpen && !isMounted) return null;

    return (
        <FlowModalShell
            isMounted={isMounted}
            isClosing={effectiveIsClosing}
            onClose={onClose}
            label="Editar cupón promocional"
            closeOnEscape={!busy}
            zClass="z-[9999]"
            size="content"
        >
            <FlowModalHeader
                title="Editar promoción"
                subtitle={cupon ? `Código ${cupon.codigo_publico}` : undefined}
                icon={<Pencil className="size-4" strokeWidth={2} aria-hidden />}
                accent="brand"
                onClose={onClose}
                closeDisabled={busy}
            />

            <FlowModalBody>
                {cupon ? (
                    <form
                        id="editar-cupon-promocion-form"
                        onSubmit={handleSubmit(handleFormSubmit)}
                        className="space-y-4"
                    >
                        <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-4 text-sm">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <span className="text-xs text-[var(--lp-color-text-secondary)]">
                                        Usos restantes
                                    </span>
                                    <p className="font-semibold text-[var(--lp-color-text)]">
                                        {cupon.uso_maximo}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-xs text-[var(--lp-color-text-secondary)]">
                                        Capacidad actual
                                    </span>
                                    <p className="font-semibold text-[var(--lp-color-text)]">
                                        {cupon.cod_prom_cant_def ?? cupon.uso_maximo}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <CuponModalStep3BenefitSection
                            animate={false}
                            benefitKind={benefitState.benefitKind}
                            percentChoice={benefitState.percentChoice}
                            percentOtherStr={benefitState.percentOtherStr}
                            bundleChoice={benefitState.bundleChoice}
                            bundleNx1Str={benefitState.bundleNx1Str}
                            onBenefitKindChange={(value) =>
                                dispatchBenefit({ type: 'setBenefitKind', value })
                            }
                            onPercentChoiceChange={(value) =>
                                dispatchBenefit({ type: 'setPercentChoice', value })
                            }
                            onPercentOtherStrChange={(value) =>
                                dispatchBenefit({ type: 'setPercentOtherStr', value })
                            }
                            onBundleChoiceChange={(value) =>
                                dispatchBenefit({ type: 'setBundleChoice', value })
                            }
                            onBundleNx1StrChange={(value) =>
                                dispatchBenefit({ type: 'setBundleNx1Str', value })
                            }
                            onBenefitErrorClear={() =>
                                dispatchBenefit({ type: 'setBenefitError', value: null })
                            }
                            sanitizePercentDigits={sanitizePercentDigits}
                            sanitizeNx1Digits={sanitizeNx1Digits}
                        />
                        {benefitState.benefitError ? (
                            <p className="text-xs text-red-600">{benefitState.benefitError}</p>
                        ) : null}

                        <div className="w-full min-w-0">
                            <p className="cupon-modal-section-label">Producto</p>
                            <div className="flex items-center gap-2 rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] px-3 py-2.5">
                                <Tag
                                    size={16}
                                    className="shrink-0 text-[var(--lp-color-text-secondary)]"
                                    aria-hidden
                                />
                                <span className="truncate text-sm font-medium text-[var(--lp-color-text)]">
                                    {lockedProductName || '—'}
                                </span>
                            </div>
                            <p className="cupon-modal-hint-muted mt-1.5">
                                Fijo al producto del cupón; no se puede cambiar desde acá.
                            </p>
                        </div>

                        <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-reward-border)] bg-[var(--lp-color-reward-surface)] p-3">
                            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--lp-color-reward)]/70">
                                Vista ticket
                            </p>
                            <p className="mt-1 text-xl font-bold tracking-tight text-[var(--lp-color-reward)]">
                                {previewDesc}
                            </p>
                            {lockedProductName ? (
                                <p className="mt-0.5 truncate text-sm text-[var(--lp-color-text-secondary)]">
                                    {lockedProductName}
                                </p>
                            ) : null}
                        </div>

                        <div className="w-full min-w-0 [&>div]:w-full">
                            <Input
                                label="Capacidad total *"
                                variant="desktop"
                                compact
                                type="number"
                                min="1"
                                {...register('cod_prom_cant_def', { valueAsNumber: true })}
                                error={errors.cod_prom_cant_def?.message}
                                placeholder="100"
                                icon={<Hash size={16} />}
                            />
                            <p className="cupon-modal-hint-muted mt-1.5">
                                Capacidad total del cupón (no los usos restantes). Debe ser mayor a los
                                canjes ya realizados.
                            </p>
                        </div>

                        <div className="cupon-modal-datetime w-full min-w-0 [&>div]:w-full">
                            <Input
                                label="Fecha de expiración *"
                                variant="desktop"
                                compact
                                type="datetime-local"
                                {...register('cod_prom_fecha_expiracion')}
                                error={errors.cod_prom_fecha_expiracion?.message}
                                icon={<Calendar size={16} />}
                            />
                        </div>

                        <div className="w-full min-w-0 [&>div]:w-full">
                            <label className="mb-1.5 block text-sm font-medium text-[var(--lp-color-text)]">
                                Términos y condiciones
                            </label>
                            <textarea
                                {...register('cod_prom_tyc')}
                                rows={3}
                                className="w-full rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] px-3 py-2 text-sm text-[var(--lp-color-text)] outline-none focus:border-[var(--lp-color-brand)]"
                                placeholder="Opcional. Vacío limpia los TyC."
                            />
                            {errors.cod_prom_tyc?.message ? (
                                <p className="mt-1 text-xs text-red-600">{errors.cod_prom_tyc.message}</p>
                            ) : (
                                <p className="cupon-modal-hint-muted mt-1.5">
                                    Dejá vacío para quitar los términos.
                                </p>
                            )}
                        </div>
                    </form>
                ) : null}
            </FlowModalBody>

            {cupon ? (
                <FlowModalFooter>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={busy}
                        className={cn(panelToolbarBtnClass('quiet'), 'gap-1.5')}
                    >
                        <ArrowLeft className="size-4 shrink-0" aria-hidden />
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        form="editar-cupon-promocion-form"
                        disabled={busy}
                        className={cn(panelToolbarBtnClass('primary'), 'gap-1.5')}
                    >
                        {busy ? (
                            <>
                                <SpinnerLoader size="h-4 w-4" color="text-white" />
                                Guardando...
                            </>
                        ) : (
                            <>
                                <Pencil className="size-4" aria-hidden />
                                Guardar cambios
                            </>
                        )}
                    </button>
                </FlowModalFooter>
            ) : null}
        </FlowModalShell>
    );
};
