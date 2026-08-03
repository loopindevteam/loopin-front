"use client";
import React, { useReducer, useRef, useId } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useModalA11y } from '@/hooks/useModalA11y';
import Button from '@/components/ui/buttons/Button';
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
import { CuponModalStep3Header } from '@/components/modals/cupon-step3-promocion/CuponModalStep3Header';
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

    const { containerRef } = useModalA11y({
        isOpen: isOpen && isMounted,
        onClose,
        closeOnEscape: !isSubmitting && !isLoading,
    });

    if (!isOpen && !isMounted) return null;

    return (
        <div
            className={`fixed inset-0 z-9999 flex items-center justify-center transition-opacity duration-300 ease-out ${isMounted && !effectiveIsClosing ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
            <button
                type="button"
                aria-label="Cerrar"
                className="absolute inset-0 w-full h-full border-0 p-0 bg-[var(--lp-color-overlay)] cursor-default"
                onClick={onClose}
            />
            <div
                ref={containerRef}
                role="dialog"
                aria-modal="true"
                aria-label="Crear cupón de promoción"
                tabIndex={-1}
                className={`relative flex max-h-[93dvh] w-[95%] max-w-5xl flex-col overflow-hidden rounded-2xl bg-[var(--violet)] p-4 text-[var(--white)] shadow-xl transition-all duration-300 sm:p-8 ${
                    isMounted && !effectiveIsClosing
                        ? 'opacity-100 scale-100 translate-y-0'
                        : 'opacity-0 scale-95 translate-y-8'
                }`}
            >
                <CuponModalStep3Header
                    isMounted={isMounted}
                    effectiveIsClosing={effectiveIsClosing}
                    stepBadge={stepBadge}
                    productoSeleccionado={productoSeleccionado}
                    isSubmitting={isSubmitting}
                    isLoading={isLoading}
                    onClose={onClose}
                />

                <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                    <form
                        id="promo-cupon-step3-form"
                        onSubmit={handleSubmit(handleFormSubmit)}
                        className="mb-2 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(16rem,0.85fr)] lg:items-start"
                    >
                        <div className="flex min-w-0 flex-col gap-6">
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

                        <aside className="min-w-0 lg:sticky lg:top-0">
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
                </div>

                <div
                    className={`flex flex-wrap items-center justify-between gap-3 border-t border-[var(--violet-200)] pt-6 transition-all duration-500 delay-500 ${
                        isMounted && !effectiveIsClosing
                            ? 'opacity-100 translate-y-0'
                            : 'opacity-0 translate-y-4'
                    }`}
                >
                    <Button
                        variant="modalQuiet"
                        onClick={onBack}
                        disabled={isSubmitting || isLoading}
                        className="flex items-center"
                        type="button"
                    >
                        <ArrowLeft size={16} className="mr-2 shrink-0" />
                        Volver
                    </Button>

                    <div className="flex flex-wrap items-center gap-3">
                        <Button
                            variant="modalQuiet"
                            onClick={onClose}
                            disabled={isSubmitting || isLoading}
                            type="button"
                        >
                            Cancelar
                        </Button>

                        <Button
                            type="submit"
                            form="promo-cupon-step3-form"
                            disabled={isSubmitting || isLoading}
                            className="flex items-center"
                            variant='light'
                        >
                            {isSubmitting || isLoading ? (
                                <div className="flex items-center gap-2">
                                    <SpinnerLoader />
                                    Creando cupón...
                                </div>
                            ) : (
                                <>
                                    <Percent size={16} className="mr-2" />
                                    Crear cupón
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};
