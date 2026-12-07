'use client';
import React, { useId, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { LIMITS, maxLengthMessage } from '@/lib/validation/limits';
import { ArrowLeft, Cake, Hash, RefreshCw, Shuffle } from 'lucide-react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useAdjustOnOpen } from '@/hooks/useAdjustOnOpen';
import { useOpenSession } from '@/hooks/useOpenSession';
import type { CumpleEncargadoConfig, RenovarCumpleRequest } from '@/types/codigos';
import { logger } from '@/utils/logger';
import Input from '@/components/ui/inputs/Input';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import {
    FlowModalBody,
    FlowModalFooter,
    FlowModalHeader,
    FlowModalShell,
    FlowInfoCallout,
} from '@/components/modals/FlowModalShell';
import { PANEL_CONTROL_RADIUS, panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';
import { applyServerErrors } from '@/lib/forms/applyServerErrors';
import { CUMPLEANOS_SERVER_FIELDS } from '@/lib/business/promotions/couponServerFields';

const renovarSchema = z.object({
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
    cod_prom_nom: z.string().max(120, 'Máximo 120 caracteres').optional(),
    cod_prom_desc: z
        .string()
        .max(LIMITS.promoDescription, maxLengthMessage('La descripción', LIMITS.promoDescription))
        .optional(),
    cod_prom_tyc: z
        .string()
        .max(LIMITS.promoTerms, maxLengthMessage('Los términos y condiciones', LIMITS.promoTerms))
        .optional(),
});

type FormData = z.infer<typeof renovarSchema>;

export interface CumpleanosRenovarModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (data: RenovarCumpleRequest) => Promise<void>;
    config: CumpleEncargadoConfig | null;
    isLoading?: boolean;
}

function buildDefaultValues(config: CumpleEncargadoConfig | null): FormData {
    return {
        cod_prom_publico: config?.cod_prom_publico ?? '',
        cod_prom_uso_max: config?.cod_prom_cant_def ?? 50,
        cod_prom_nom: config?.cod_prom_nom ?? '',
        cod_prom_desc: config?.cod_prom_desc ?? '',
        cod_prom_tyc: config?.cod_prom_tyc ?? '',
    };
}

function generateCumpleCode(): string {
    const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `CUMPLE${randomPart}`.slice(0, 50);
}

/** Vacío en TyC significa limpiar (`null`). Nom/desc vacíos se omiten (conservar). */
function toOptionalKeepOrTyc(
    value: string | undefined,
    options: { allowNullClear: false }
): string | undefined;
function toOptionalKeepOrTyc(
    value: string | undefined,
    options: { allowNullClear: true }
): string | null | undefined;
function toOptionalKeepOrTyc(
    value: string | undefined,
    { allowNullClear }: { allowNullClear: boolean }
): string | null | undefined {
    const trimmed = value?.trim() ?? '';
    if (trimmed === '') {
        return allowNullClear ? null : undefined;
    }
    return trimmed;
}

export const CumpleanosRenovarModal: React.FC<CumpleanosRenovarModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    config,
    isLoading = false,
}) => {
    const { isMounted, isClosing: hookIsClosing } = useAnimatedModal(isOpen, onClose);
    const openSession = useOpenSession(isOpen);
    const [isClosing] = useAdjustOnOpen(isOpen);
    const descTextareaId = useId();
    const tycTextareaId = useId();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
        setValue,
        setError,
    } = useForm<FormData>({
        resolver: zodResolver(renovarSchema),
        defaultValues: buildDefaultValues(config),
    });

    const prevOpenSessionRef = useRef(openSession);
    if (openSession !== prevOpenSessionRef.current) {
        prevOpenSessionRef.current = openSession;
        reset(buildDefaultValues(config));
    }

    const effectiveIsClosing = isClosing || hookIsClosing;
    const busy = isSubmitting || isLoading;

    const handleGenerateCode = () => {
        setValue('cod_prom_publico', generateCumpleCode(), { shouldValidate: true });
    };

    const handleFormSubmit = async (data: FormData) => {
        try {
            const payload: RenovarCumpleRequest = {
                cod_prom_publico: data.cod_prom_publico.trim().toUpperCase(),
                cod_prom_uso_max: data.cod_prom_uso_max,
            };
            const nom = toOptionalKeepOrTyc(data.cod_prom_nom, { allowNullClear: false });
            const desc = toOptionalKeepOrTyc(data.cod_prom_desc, { allowNullClear: false });
            const tyc = toOptionalKeepOrTyc(data.cod_prom_tyc, { allowNullClear: true });
            if (nom !== undefined) payload.cod_prom_nom = nom;
            if (desc !== undefined) payload.cod_prom_desc = desc;
            if (tyc !== undefined) payload.cod_prom_tyc = tyc;
            await onConfirm(payload);
            onClose();
        } catch (error) {
            logger.error('Error al renovar cupón de cumpleaños', error, { category: 'api' });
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
            label="Renovar cupón de cumpleaños"
            closeOnEscape={!busy}
            zClass="z-[9999]"
            size="content"
        >
            <FlowModalHeader
                title="Renovar cupón de cumpleaños"
                subtitle={config?.pro_nom ? `Producto: ${config.pro_nom}` : undefined}
                icon={<Cake className="size-4" strokeWidth={2} aria-hidden />}
                accent="reward"
                onClose={onClose}
                closeDisabled={busy}
            />

            <FlowModalBody>
                <form
                    id="cumpleanos-renovar-form"
                    onSubmit={handleSubmit(handleFormSubmit)}
                    className="space-y-4"
                >
                    <FlowInfoCallout title="Al renovar" tone="brand">
                        Se activa el cupón de inmediato con el nuevo código y usos. La expiración
                        queda fijada al 1/1 del año siguiente. El cliente solo lo ve si el
                        producto está activo y publicado.
                    </FlowInfoCallout>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-[var(--lp-color-text)]">
                            Código público *
                        </label>
                        <div className="flex items-stretch gap-2">
                            <div className="min-w-0 flex-1">
                                <Input
                                    variant="desktop"
                                    compact
                                    icon={<Hash size={16} />}
                                    placeholder="CUMPLE2027"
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

                    <div className="w-full min-w-0 [&>div]:w-full">
                        <Input
                            label="Usos máximos *"
                            variant="desktop"
                            compact
                            type="number"
                            min="1"
                            {...register('cod_prom_uso_max', { valueAsNumber: true })}
                            error={errors.cod_prom_uso_max?.message}
                            placeholder="50"
                            icon={<RefreshCw size={16} />}
                        />
                    </div>

                    <div className="w-full min-w-0 [&>div]:w-full">
                        <Input
                            label="Nombre (opcional)"
                            variant="desktop"
                            compact
                            {...register('cod_prom_nom')}
                            error={errors.cod_prom_nom?.message}
                            placeholder="Cupón de cumpleaños"
                        />
                        <p className="cupon-modal-hint-muted mt-1.5">
                            Dejalo vacío para borrarlo, o no lo toques para conservar el actual.
                        </p>
                    </div>

                    <div className="w-full min-w-0">
                        <label
                            htmlFor={descTextareaId}
                            className="mb-1.5 block text-sm font-medium text-[var(--lp-color-text)]"
                        >
                            Descripción (opcional)
                        </label>
                        <textarea
                            id={descTextareaId}
                            {...register('cod_prom_desc')}
                            placeholder="Descuento especial de cumpleaños"
                            rows={2}
                            className="w-full rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] px-3 py-2 text-sm text-[var(--lp-color-text)] placeholder:text-[var(--lp-color-text-secondary)] placeholder:opacity-45 focus:border-[var(--lp-color-action-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--lp-color-action-primary)]/20"
                        />
                        {errors.cod_prom_desc ? (
                            <p className="mt-1 text-sm text-[var(--lp-color-danger)]">
                                {errors.cod_prom_desc.message}
                            </p>
                        ) : null}
                    </div>

                    <div className="w-full min-w-0">
                        <label
                            htmlFor={tycTextareaId}
                            className="mb-1.5 block text-sm font-medium text-[var(--lp-color-text)]"
                        >
                            Términos y condiciones (opcional)
                        </label>
                        <textarea
                            id={tycTextareaId}
                            {...register('cod_prom_tyc')}
                            placeholder="Válido una vez por cliente, no acumulable."
                            rows={2}
                            className="w-full rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] px-3 py-2 text-sm text-[var(--lp-color-text)] placeholder:text-[var(--lp-color-text-secondary)] placeholder:opacity-45 focus:border-[var(--lp-color-action-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--lp-color-action-primary)]/20"
                        />
                        {errors.cod_prom_tyc ? (
                            <p className="mt-1 text-sm text-[var(--lp-color-danger)]">
                                {errors.cod_prom_tyc.message}
                            </p>
                        ) : null}
                    </div>
                </form>
            </FlowModalBody>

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
                    form="cumpleanos-renovar-form"
                    disabled={busy}
                    className={cn(panelToolbarBtnClass('primary'), 'gap-1.5')}
                >
                    {busy ? (
                        <>
                            <SpinnerLoader size="h-4 w-4" color="text-white" />
                            Renovando...
                        </>
                    ) : (
                        <>
                            <RefreshCw className="size-4" aria-hidden />
                            Renovar cupón
                        </>
                    )}
                </button>
            </FlowModalFooter>
        </FlowModalShell>
    );
};
