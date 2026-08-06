"use client";
import React, { useReducer, useRef, useId } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { ArrowLeft, Percent } from 'lucide-react';
import { Product } from '@/types/product';
import { PromocionSubtipo } from '@/types/codigos';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import { useAdjustOnOpen } from '@/hooks/useAdjustOnOpen';
import { useOpenSession } from '@/hooks/useOpenSession';
import { logger } from '@/utils/logger';
import { buildCodPromNom } from '@/utils/imageUrl';
import { CuponModalStep3BenefitSection } from '@/components/modals/cupon-step3-promocion/CuponModalStep3BenefitSection';
import { CuponModalStep3Summary } from '@/components/modals/cupon-step3-promocion/CuponModalStep3Summary';
import { CuponModalStep3VigenciaSection } from '@/components/modals/cupon-step3-promocion/CuponModalStep3VigenciaSection';
import {
    FlowModalBody,
    FlowModalFooter,
    FlowModalHeader,
    FlowModalShell,
} from '@/components/modals/FlowModalShell';
import { panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';
import {
    benefitFormReducer,
    type BenefitKind,
    type BundlePreset,
    type PercentPreset,
} from '@/components/modals/cupon-step3-promocion/benefitFormState';

const promocionSchema = z.object({
    cod_prom_fecha_expiracion: z
        .string()
        .min(1, 'La fecha de expiración es requerida')
        .refine((date) => {
            const selectedDate = new Date(date);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            return selectedDate > today;
        }, 'La fecha debe ser posterior a hoy'),
    cod_prom_uso_max: z
        .number()
        .min(1, 'Debe permitir al menos 1 uso')
        .max(10000, 'Máximo 10,000 usos'),
    cod_prom_tyc: z
        .string()
        .optional()
        .refine((val) => {
            if (val && val.trim().length > 0) {
                return val.length >= 5 && val.length <= 500;
            }
            return true;
        }, {
            message: 'Los términos y condiciones deben tener entre 5 y 500 caracteres'
        })
});

type FormData = z.infer<typeof promocionSchema>;

function sanitizePercentDigits(raw: string): string {
    const digits = raw.replace(/\D/g, '');
    if (digits === '') return '';
    const n = parseInt(digits, 10);
    if (Number.isNaN(n)) return '';
    return String(n);
}

function sanitizeNx1Digits(raw: string): string {
    const digits = raw.replace(/\D/g, '');
    if (digits === '') return '';
    let n = parseInt(digits, 10);
    if (Number.isNaN(n)) return '';
    if (n > 5) n = 5;
    return String(n);
}

function pad2(n: number) {
    return String(n).padStart(2, '0');
}

function defaultExpiryLocalPlusDays(days: number): string {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function defaultExpiryDec31SameYearLocal(): string {
    const y = new Date().getFullYear();
    return `${y}-12-31T23:59`;
}

export interface CreateCuponPromocionFormData {
    pro_id: number;
    cod_prom_nom: string;
    cod_prom_desc: string;
    cod_prom_fecha_expiracion: string;
    cod_prom_uso_max: number;
    cod_prom_tyc: string;
}

export interface CuponModalStep3PromocionProps {
    isOpen: boolean;
    onClose: () => void;
    onBack: () => void;
    onSubmit: (data: CreateCuponPromocionFormData) => Promise<void>;
    productoSeleccionado: Product | null;
    /** Define vigencia por defecto (cumpleaños → 31/12; descuento → +30 días) */
    promocionSubtipo?: PromocionSubtipo | null;
    isLoading?: boolean;
    stepBadge?: string;
}

export const CuponModalStep3Promocion: React.FC<CuponModalStep3PromocionProps> = ({
    isOpen,
    onClose,
    onBack,
    onSubmit,
    productoSeleccionado,
    promocionSubtipo = null,
    isLoading = false,
    stepBadge = 'PASO 3'
}) => {

    const { isMounted, isClosing: hookIsClosing } = useAnimatedModal(isOpen, onClose);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
        setValue,
        watch
    } = useForm<FormData>({
        resolver: zodResolver(promocionSchema),
        defaultValues: {
            cod_prom_fecha_expiracion: '',
            cod_prom_uso_max: 100,
            cod_prom_tyc: ''
        }
    });
    const [isClosing] = useAdjustOnOpen(isOpen);
    const openSession = useOpenSession(isOpen);
    const [benefitState, dispatchBenefit] = useReducer(benefitFormReducer, {
        hasCustomTerms: false,
        benefitKind: 'percent' as BenefitKind,
        percentChoice: '10' as PercentPreset,
        percentOtherStr: '15',
        bundleChoice: '2x1' as BundlePreset,
        bundleNx1Str: '2',
        benefitError: null,
    });
    const {
        hasCustomTerms,
        benefitKind,
        percentChoice,
        percentOtherStr,
        bundleChoice,
        bundleNx1Str,
        benefitError,
    } = benefitState;
    const termsTextareaId = useId();

    const fechaValue = watch('cod_prom_fecha_expiracion');
    const usosValue = watch('cod_prom_uso_max');

    const resetKey = `${openSession}:${productoSeleccionado?.pro_id ?? 0}:${promocionSubtipo ?? ''}`;
    const prevResetKeyRef = useRef(resetKey);
    if (resetKey !== prevResetKeyRef.current) {
        prevResetKeyRef.current = resetKey;
        reset();
        dispatchBenefit({
            type: 'reset',
            productHasTerms: Boolean(
                productoSeleccionado?.pro_tyc &&
                productoSeleccionado.pro_tyc.trim() !== '' &&
                productoSeleccionado.pro_tyc !== 'Sin términos y condiciones'
            ),
        });
        const expiryDefault =
            promocionSubtipo === 'cumpleanos'
                ? defaultExpiryDec31SameYearLocal()
                : defaultExpiryLocalPlusDays(30);
        setValue('cod_prom_fecha_expiracion', expiryDefault);
        setValue('cod_prom_uso_max', 100);

        const productHasTerms = productoSeleccionado?.pro_tyc &&
            productoSeleccionado.pro_tyc.trim() !== '' &&
            productoSeleccionado.pro_tyc !== 'Sin términos y condiciones';

        if (productHasTerms) {
            setValue('cod_prom_tyc', String(productoSeleccionado.pro_tyc));
        } else {
            setValue('cod_prom_tyc', '');
        }
    }

    const buildCodPromDesc = (): { ok: true; value: string } | { ok: false; message: string } => {
        if (benefitKind === 'percent') {
            if (percentChoice === 'other') {
                const n = parseInt(percentOtherStr.trim(), 10);
                if (percentOtherStr.trim() === '' || Number.isNaN(n) || n < 5 || n > 100) {
                    return { ok: false, message: 'El descuento debe ser un número entre 5 y 100' };
                }
                return { ok: true, value: `${n}%` };
            }
            return { ok: true, value: `${percentChoice}%` };
        }
        if (bundleChoice === 'other') {
            const n = parseInt(bundleNx1Str.trim(), 10);
            if (bundleNx1Str.trim() === '' || Number.isNaN(n) || n < 2 || n > 5) {
                return { ok: false, message: 'En promos Nx1, N debe ser un entero entre 2 y 5' };
            }
            return { ok: true, value: `${n}x1` };
        }
        return { ok: true, value: bundleChoice };
    };

    const previewDescResult = buildCodPromDesc();
    const previewDesc = previewDescResult.ok ? previewDescResult.value : '—';

    const handleFormSubmit = async (data: FormData) => {
        if (!productoSeleccionado) return;

        const descResult = buildCodPromDesc();
        if (!descResult.ok) {
            dispatchBenefit({ type: 'setBenefitError', value: descResult.message });
            return;
        }
        dispatchBenefit({ type: 'setBenefitError', value: null });

        try {
            const finalTerms = hasCustomTerms && data.cod_prom_tyc
                ? data.cod_prom_tyc
                : 'Sin términos y condiciones';

            const submitData: CreateCuponPromocionFormData = {
                pro_id: productoSeleccionado.pro_id,
                cod_prom_nom: buildCodPromNom(descResult.value, productoSeleccionado.pro_nom),
                cod_prom_desc: descResult.value,
                cod_prom_fecha_expiracion: data.cod_prom_fecha_expiracion,
                cod_prom_uso_max: data.cod_prom_uso_max,
                cod_prom_tyc: finalTerms
            };
            await onSubmit(submitData);
            reset();
            onClose();
        } catch (error) {
            logger.error('Error al crear cupón promoción', error, { category: 'api' });
        }
    };

    const effectiveIsClosing = isClosing || hookIsClosing;

    if (!isOpen && !isMounted) return null;

    const busy = isSubmitting || isLoading;

    return (
        <FlowModalShell
            isMounted={isMounted}
            isClosing={effectiveIsClosing}
            onClose={onClose}
            label="Crear cupón de promoción"
            closeOnEscape={!busy}
            zClass="z-[9999]"
        >
            <FlowModalHeader
                step={stepBadge}
                title="Configurar cupón promocional"
                subtitle={
                    productoSeleccionado ? (
                        <span className="cupon-modal-product-pill" title={productoSeleccionado.pro_nom}>
                            {productoSeleccionado.pro_nom}
                        </span>
                    ) : undefined
                }
                icon={<Percent className="size-4" strokeWidth={2} aria-hidden />}
                accent="reward"
                onClose={onClose}
                closeDisabled={busy}
            />

            <FlowModalBody>
                <form
                    id="promo-cupon-step3-form"
                    onSubmit={handleSubmit(handleFormSubmit)}
                    className="grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,1.2fr)_minmax(12rem,0.8fr)] sm:items-start"
                >
                    <div className="flex min-w-0 flex-col gap-5">
                        <CuponModalStep3BenefitSection
                            isMounted={isMounted}
                            effectiveIsClosing={effectiveIsClosing}
                            benefitKind={benefitKind}
                            percentChoice={percentChoice}
                            percentOtherStr={percentOtherStr}
                            bundleChoice={bundleChoice}
                            bundleNx1Str={bundleNx1Str}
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

                        <CuponModalStep3VigenciaSection
                            isMounted={isMounted}
                            effectiveIsClosing={effectiveIsClosing}
                            register={register}
                            errors={errors}
                            benefitError={benefitError}
                            hasCustomTerms={hasCustomTerms}
                            onHasCustomTermsChange={(value) =>
                                dispatchBenefit({ type: 'setHasCustomTerms', value })
                            }
                            termsTextareaId={termsTextareaId}
                        />
                    </div>

                    <aside className="min-w-0">
                        <CuponModalStep3Summary
                            isMounted={isMounted}
                            effectiveIsClosing={effectiveIsClosing}
                            previewDesc={previewDesc}
                            productoSeleccionado={productoSeleccionado}
                            fechaValue={fechaValue}
                            usosValue={usosValue}
                        />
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
                        form="promo-cupon-step3-form"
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
                                <Percent className="size-4" aria-hidden />
                                Crear cupón
                            </>
                        )}
                    </button>
                </div>
            </FlowModalFooter>
        </FlowModalShell>
    );
};
