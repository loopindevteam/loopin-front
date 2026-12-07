'use client';
import React, { useId, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { LIMITS, maxLengthMessage } from '@/lib/validation/limits';
import { ArrowLeft, Cake, Hash, Shuffle, Users } from 'lucide-react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useAdjustOnOpen } from '@/hooks/useAdjustOnOpen';
import { useOpenSession } from '@/hooks/useOpenSession';
import type { Product } from '@/types/product';
import { logger } from '@/utils/logger';
import Input from '@/components/ui/inputs/Input';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import {
    FlowModalBody,
    FlowModalFooter,
    FlowModalHeader,
    FlowModalShell,
} from '@/components/modals/FlowModalShell';
import { PANEL_CONTROL_RADIUS, panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';
import { applyServerErrors } from '@/lib/forms/applyServerErrors';
import { CUMPLEANOS_SERVER_FIELDS } from '@/lib/business/promotions/couponServerFields';

const altaSchema = z.object({
    cod_prom_publico: z
        .string()
        .trim()
        .min(3, 'El código debe tener al menos 3 caracteres')
        .max(50, 'Máximo 50 caracteres')
        .regex(/^[A-Z0-9-]+$/, 'Solo mayúsculas, números y guion'),
    cod_prom_uso_max: z
        .number({ invalid_type_error: 'Ingresá una cantidad válida' })
        .int('Debe ser un número entero')
        .positive('Debe ser mayor que cero')
        .max(100000, 'Máximo 100.000 usos'),
    cod_prom_nom: z
        .string()
        .trim()
        .min(1, 'Ingresá un nombre')
        .max(120, 'Máximo 120 caracteres'),
    cod_prom_desc: z
        .string()
        .trim()
        .min(1, 'Ingresá una descripción')
        .max(50, 'Máximo 50 caracteres'),
    cod_prom_tyc: z
        .string()
        .max(LIMITS.promoTerms, maxLengthMessage('Los términos y condiciones', LIMITS.promoTerms))
        .optional(),
});

type FormData = z.infer<typeof altaSchema>;

export type CumpleanosAltaConfigPayload = {
    cod_prom_publico: string;
    cod_prom_uso_max: number;
    cod_prom_nom: string;
    cod_prom_desc: string;
    cod_prom_tyc: string;
};

export interface CumpleanosAltaConfigModalProps {
    isOpen: boolean;
    onClose: () => void;
    onBack: () => void;
    onConfirm: (data: CumpleanosAltaConfigPayload) => Promise<void>;
    producto: Product | null;
    isLoading?: boolean;
}

function nextYearJan1Label(): string {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1, 0, 1);
    return d.toLocaleDateString('es-AR');
}

function generateCumpleCode(): string {
    const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `CUMPLE${randomPart}`.slice(0, 50);
}

export const CumpleanosAltaConfigModal: React.FC<CumpleanosAltaConfigModalProps> = ({
    isOpen,
    onClose,
    onBack,
    onConfirm,
    producto,
    isLoading = false,
}) => {
    const { isMounted, isClosing: hookIsClosing } = useAnimatedModal(isOpen, onClose);
    const openSession = useOpenSession(isOpen);
    const [isClosing] = useAdjustOnOpen(isOpen);
    const termsTextareaId = useId();
    const [hasCustomTerms, setHasCustomTerms] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
        setValue,
        setError,
        watch,
    } = useForm<FormData>({
        resolver: zodResolver(altaSchema),
        defaultValues: {
            cod_prom_publico: '',
            cod_prom_uso_max: 100,
            cod_prom_nom: 'Regalo de cumpleaños',
            cod_prom_desc: 'Beneficio de cumpleaños',
            cod_prom_tyc: '',
        },
    });

    const codigoValue = watch('cod_prom_publico');
    const usosValue = watch('cod_prom_uso_max');
    const nomValue = watch('cod_prom_nom');
    const descValue = watch('cod_prom_desc');
    const expiryLabel = nextYearJan1Label();

    const resetKey = `${openSession}:${producto?.pro_id ?? 0}`;
    const prevResetKeyRef = useRef(resetKey);
    if (resetKey !== prevResetKeyRef.current) {
        prevResetKeyRef.current = resetKey;
        setHasCustomTerms(false);
        reset({
            cod_prom_publico: '',
            cod_prom_uso_max: 100,
            cod_prom_nom: 'Regalo de cumpleaños',
            cod_prom_desc: producto?.pro_nom
                ? producto.pro_nom.slice(0, 50)
                : 'Beneficio de cumpleaños',
            cod_prom_tyc: '',
        });
    }

    const effectiveIsClosing = isClosing || hookIsClosing;
    const busy = isSubmitting || isLoading;

    const handleGenerateCode = () => {
        setValue('cod_prom_publico', generateCumpleCode(), { shouldValidate: true });
    };

    const handleFormSubmit = async (data: FormData) => {
        try {
            await onConfirm({
                cod_prom_publico: data.cod_prom_publico.trim().toUpperCase(),
                cod_prom_uso_max: data.cod_prom_uso_max,
                cod_prom_nom: data.cod_prom_nom.trim(),
                cod_prom_desc: data.cod_prom_desc.trim(),
                cod_prom_tyc:
                    hasCustomTerms && data.cod_prom_tyc?.trim()
                        ? data.cod_prom_tyc.trim()
                        : '',
            });
            onClose();
        } catch (error) {
            logger.error('Error al crear cupón de cumpleaños', error, {
                category: 'api',
            });
            // El panel no muestra toast si el error es de un campo: se marca acá.
            applyServerErrors(error, setError, CUMPLEANOS_SERVER_FIELDS);
        }
    };

    if (!isOpen && !isMounted) return null;

    return (
        <FlowModalShell
            isMounted={isMounted}
            isClosing={effectiveIsClosing}
            onClose={onClose}
            label="Configurar cupón de cumpleaños"
            closeOnEscape={!busy}
            zClass="z-[9999]"
        >
            <FlowModalHeader
                step="PASO 2"
                title="Configurar cupón de cumpleaños"
                subtitle={
                    producto ? (
                        <span className="cupon-modal-product-pill" title={producto.pro_nom}>
                            {producto.pro_nom}
                        </span>
                    ) : undefined
                }
                icon={<Cake className="size-4" strokeWidth={2} aria-hidden />}
                accent="reward"
                onClose={onClose}
                closeDisabled={busy}
            />

            <FlowModalBody>
                <form
                    id="cumpleanos-alta-form"
                    onSubmit={handleSubmit(handleFormSubmit)}
                    className="grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,1.2fr)_minmax(12rem,0.8fr)] sm:items-start"
                >
                    <div className="flex min-w-0 flex-col gap-5">
                        <div
                            className={cn(
                                'flex w-full min-w-0 flex-col gap-4 transition-all duration-500 delay-150',
                                isMounted && !effectiveIsClosing
                                    ? 'translate-y-0 opacity-100'
                                    : '-translate-y-4 opacity-0'
                            )}
                        >
                            <p className="cupon-modal-section-label">Código y beneficio</p>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-[var(--lp-color-text)]">
                                    Código del cupón *
                                </label>
                                <div className="flex items-stretch gap-2">
                                    <div className="min-w-0 flex-1">
                                        <Input
                                            variant="desktop"
                                            compact
                                            icon={<Hash size={16} />}
                                            placeholder="CUMPLE2026"
                                            disabled={busy}
                                            className="uppercase"
                                            maxLength={50}
                                            {...register('cod_prom_publico')}
                                            onChange={(e) => {
                                                const value = e.target.value
                                                    .toUpperCase()
                                                    .replace(/[^A-Z0-9-]/g, '');
                                                setValue('cod_prom_publico', value, {
                                                    shouldValidate: true,
                                                });
                                            }}
                                            error={errors.cod_prom_publico?.message}
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleGenerateCode}
                                        disabled={busy}
                                        aria-label="Generar código aleatorio"
                                        title="Generar código"
                                        className={cn(
                                            'inline-flex h-9 shrink-0 items-center justify-center gap-1.5 border border-[var(--lp-color-reward-border)] bg-[var(--lp-color-reward-surface)] px-3 text-sm font-semibold text-[var(--lp-color-reward)] transition-colors',
                                            'hover:opacity-90 disabled:pointer-events-none disabled:opacity-50',
                                            PANEL_CONTROL_RADIUS
                                        )}
                                    >
                                        <Shuffle size={18} strokeWidth={2.25} aria-hidden />
                                        <span className="hidden sm:inline">Generar</span>
                                    </button>
                                </div>
                                <p className="mt-0.5 text-xs text-[var(--lp-color-text-secondary)]">
                                    Solo mayúsculas, números y guion · 3 a 50 caracteres
                                </p>
                            </div>

                            <Input
                                label="Nombre del beneficio *"
                                variant="desktop"
                                compact
                                disabled={busy}
                                {...register('cod_prom_nom')}
                                error={errors.cod_prom_nom?.message}
                            />

                            <div className="w-full min-w-0">
                                <label
                                    htmlFor="cumpleanos-alta-desc"
                                    className="mb-1.5 block text-sm font-medium text-[var(--lp-color-text)]"
                                >
                                    Descripción *
                                </label>
                                <textarea
                                    id="cumpleanos-alta-desc"
                                    disabled={busy}
                                    rows={2}
                                    maxLength={50}
                                    className="w-full resize-none rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] px-3 py-2 text-sm text-[var(--lp-color-text)] focus:border-[var(--lp-color-action-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--lp-color-action-primary)]/20 disabled:opacity-60"
                                    {...register('cod_prom_desc')}
                                />
                                {errors.cod_prom_desc ? (
                                    <p className="mt-1 text-sm text-[var(--lp-color-danger)]">
                                        {errors.cod_prom_desc.message}
                                    </p>
                                ) : null}
                            </div>
                        </div>

                        <div
                            className={cn(
                                'w-full min-w-0 space-y-4 transition-all duration-500 delay-300',
                                isMounted && !effectiveIsClosing
                                    ? 'translate-y-0 opacity-100'
                                    : '-translate-y-4 opacity-0'
                            )}
                        >
                            <p className="cupon-modal-section-label">Vigencia y condiciones</p>

                            <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] px-3 py-2.5">
                                <p className="text-sm font-medium text-[var(--lp-color-text)]">
                                    Expiración automática
                                </p>
                                <p className="mt-0.5 text-xs text-[var(--lp-color-text-secondary)]">
                                    El sistema fija la vigencia al 1/1 del año siguiente (
                                    {expiryLabel}).
                                </p>
                            </div>

                            <div className="w-full min-w-0 [&>div]:w-full">
                                <Input
                                    label="Usos máximos *"
                                    variant="desktop"
                                    compact
                                    type="number"
                                    min="1"
                                    max="100000"
                                    disabled={busy}
                                    {...register('cod_prom_uso_max', { valueAsNumber: true })}
                                    error={errors.cod_prom_uso_max?.message}
                                    placeholder="100"
                                    icon={<Users size={16} />}
                                />
                                <p className="cupon-modal-hint-muted mt-1.5">
                                    Veces que el cupón puede usarse.
                                </p>
                            </div>

                            <div className="w-full min-w-0">
                                <div className="flex items-center gap-2.5">
                                    <input
                                        type="checkbox"
                                        id="cumpleanos-hasCustomTerms"
                                        checked={hasCustomTerms}
                                        disabled={busy}
                                        onChange={(e) => setHasCustomTerms(e.target.checked)}
                                        className="h-4 w-4 shrink-0 rounded border border-[var(--lp-color-border)] text-[var(--lp-color-action-primary)] focus:ring-[var(--lp-color-action-primary)]"
                                    />
                                    <label
                                        htmlFor="cumpleanos-hasCustomTerms"
                                        className="text-sm font-medium text-[var(--lp-color-text)]"
                                    >
                                        Términos personalizados
                                    </label>
                                </div>

                                {hasCustomTerms ? (
                                    <div className="mt-3 w-full min-w-0">
                                        <label
                                            htmlFor={termsTextareaId}
                                            className="mb-1.5 block text-sm font-medium text-[var(--lp-color-text)]"
                                        >
                                            Términos y condiciones
                                        </label>
                                        <textarea
                                            id={termsTextareaId}
                                            disabled={busy}
                                            rows={4}
                                            placeholder="Describe los términos y condiciones del cupón..."
                                            className="w-full rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] px-3 py-2 text-sm text-[var(--lp-color-text)] placeholder:text-[var(--lp-color-text-secondary)] placeholder:opacity-45 focus:border-[var(--lp-color-action-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--lp-color-action-primary)]/20 disabled:opacity-60"
                                            {...register('cod_prom_tyc')}
                                        />
                                        {errors.cod_prom_tyc ? (
                                            <p className="mt-1 text-sm text-[var(--lp-color-danger)]">
                                                {errors.cod_prom_tyc.message}
                                            </p>
                                        ) : null}
                                    </div>
                                ) : null}

                                <p className="cupon-modal-hint-muted mt-1.5">
                                    {hasCustomTerms
                                        ? 'Texto específico para este cupón.'
                                        : 'Se usarán términos generales por defecto.'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <aside
                        className={cn(
                            'min-w-0 transition-opacity duration-300',
                            isMounted && !effectiveIsClosing ? 'opacity-100' : 'opacity-0'
                        )}
                    >
                        <p className="cupon-modal-section-label">Resumen</p>
                        <div className="w-full rounded-[var(--lp-radius-md)] border border-[var(--lp-color-reward-border)] bg-[var(--lp-color-reward-surface)] p-4">
                            <div className="flex items-baseline justify-between gap-3">
                                <span className="truncate font-mono text-lg font-bold tracking-tight text-[var(--lp-color-reward)]">
                                    {codigoValue.trim() || 'TUCODIGO'}
                                </span>
                                <span className="shrink-0 text-xs font-semibold uppercase tracking-wide text-[var(--lp-color-reward)]/70">
                                    Cumpleaños
                                </span>
                            </div>
                            <p className="mt-2 truncate text-sm font-medium text-[var(--lp-color-text)]">
                                {nomValue.trim() || 'Regalo de cumpleaños'}
                            </p>
                            <p className="mt-0.5 truncate text-sm text-[var(--lp-color-text-secondary)]">
                                {descValue.trim() || producto?.pro_nom || '—'}
                            </p>
                            {producto ? (
                                <p className="mt-2 truncate text-xs text-[var(--lp-color-text-secondary)]">
                                    Plantilla: {producto.pro_nom}
                                </p>
                            ) : null}
                            <div className="mt-3 space-y-1 border-t border-[var(--lp-color-border)] pt-3 text-xs text-[var(--lp-color-text-secondary)]">
                                <p>Hasta {expiryLabel}</p>
                                {usosValue != null ? <p>{usosValue} usos máximos</p> : null}
                                <p>Se envía a revisión al crear</p>
                            </div>
                        </div>
                    </aside>
                </form>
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

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={busy}
                        className={panelToolbarBtnClass('quiet')}
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        form="cumpleanos-alta-form"
                        disabled={busy}
                        className={cn(panelToolbarBtnClass('primary'), 'gap-1.5')}
                    >
                        {busy ? (
                            <>
                                <SpinnerLoader size="h-4 w-4" color="text-white" />
                                Creando...
                            </>
                        ) : (
                            <>
                                <Cake className="size-4" aria-hidden />
                                Crear cupón
                            </>
                        )}
                    </button>
                </div>
            </FlowModalFooter>
        </FlowModalShell>
    );
};
