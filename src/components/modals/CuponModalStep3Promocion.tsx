"use client";
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import Button from '../../components/ui/buttons/Button';
import Input from '../../components/ui/inputs/Input';
import { Users, ArrowLeft, Percent, Gift } from 'lucide-react';
import { Product } from '@/types/product';
import { PromocionSubtipo } from '@/types/codigos';
import SpinnerLoader from '../ui/SpinerLoader';
import { cn } from '@/utils/utils';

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

type BenefitKind = 'percent' | 'bundle';
type PercentPreset = '10' | '20' | '30' | '50' | 'other';
type BundlePreset = '2x1' | '3x2' | 'other';

const PERCENT_PRESETS = [10, 20, 30, 50] as const;

/** Quita no-dígitos y ceros a la izquierda; permite vacío mientras se edita */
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

/** Solo cupones cumpleaños / regalo: 31 dic del año en curso (hora local). */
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
    /** En flujo con subtipo promoción: PASO 4 */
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
    const [isClosing, setIsClosing] = useState(false);
    const [hasCustomTerms, setHasCustomTerms] = useState<boolean>(false);

    const [benefitKind, setBenefitKind] = useState<BenefitKind>('percent');
    const [percentChoice, setPercentChoice] = useState<PercentPreset>('10');
    /** Texto libre para permitir borrar ceros a la izquierda (ej. "05" → "5") */
    const [percentOtherStr, setPercentOtherStr] = useState<string>('15');
    const [bundleChoice, setBundleChoice] = useState<BundlePreset>('2x1');
    const [bundleNx1Str, setBundleNx1Str] = useState<string>('2');
    const [benefitError, setBenefitError] = useState<string | null>(null);

    const fechaValue = watch('cod_prom_fecha_expiracion');
    const usosValue = watch('cod_prom_uso_max');

    React.useEffect(() => {
        if (isOpen) {
            reset();
            setBenefitKind('percent');
            setPercentChoice('10');
            setPercentOtherStr('15');
            setBundleChoice('2x1');
            setBundleNx1Str('2');
            setBenefitError(null);
            const expiryDefault =
                promocionSubtipo === 'cumpleanos'
                    ? defaultExpiryDec31SameYearLocal()
                    : defaultExpiryLocalPlusDays(30);
            setValue('cod_prom_fecha_expiracion', expiryDefault);
            setValue('cod_prom_uso_max', 100);
        }
    }, [isOpen, reset, setValue, productoSeleccionado, promocionSubtipo]);

    React.useEffect(() => {
        if (isOpen && productoSeleccionado) {
            const productHasTerms = productoSeleccionado.pro_tyc &&
                productoSeleccionado.pro_tyc.trim() !== '' &&
                productoSeleccionado.pro_tyc !== 'Sin términos y condiciones';

            setHasCustomTerms(Boolean(productHasTerms));

            if (productHasTerms) {
                setValue('cod_prom_tyc', String(productoSeleccionado.pro_tyc));
            } else {
                setValue('cod_prom_tyc', '');
            }
        }
    }, [isOpen, productoSeleccionado, setValue]);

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

    /** Mismo prefijo que cod_prom_desc; en combos Nx1 la x va en mayúscula (2X1). */
    function benefitPrefixForNom(desc: string): string {
        return desc.replace(/x/g, 'X');
    }

    function normalizeProductNameForCodNom(raw: string): string {
        const stripped = raw
            .normalize('NFD')
            .replace(/\p{M}/gu, '')
            .replace(/\s+/g, '')
            .toUpperCase();
        const alnum = stripped.replace(/[^A-Z0-9]/g, '');
        return alnum || 'PRODUCTO';
    }

    function buildCodPromNom(desc: string, productName: string): string {
        return benefitPrefixForNom(desc) + normalizeProductNameForCodNom(productName);
    }

    const previewDescResult = buildCodPromDesc();
    const previewDesc = previewDescResult.ok ? previewDescResult.value : '—';

    const handleFormSubmit = async (data: FormData) => {
        if (!productoSeleccionado) return;

        const descResult = buildCodPromDesc();
        if (!descResult.ok) {
            setBenefitError(descResult.message);
            return;
        }
        setBenefitError(null);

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
            console.error('Error al crear cupón promoción:', error);
        }
    };

    React.useEffect(() => {
        if (isOpen) {
            setIsClosing(false);
        }
    }, [isOpen]);

    const effectiveIsClosing = isClosing || hookIsClosing;

    if (!isOpen && !isMounted) return null;

    return (
        <div
            className={`fixed inset-0 z-9999 flex items-center justify-center backdrop-blur-sm bg-black/60 transition-opacity duration-300 ease-out ${isMounted && !effectiveIsClosing ? "opacity-100" : "opacity-0 pointer-events-none"}`}
            onClick={onClose}
        >
            <div
                className={`relative bg-[var(--violet)] text-[var(--white)] rounded-2xl p-4 sm:p-8 w-[95%] max-w-6xl max-h-[93dvh] overflow-hidden shadow-xl transition-all duration-300 ${isMounted && !effectiveIsClosing ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-8"}`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className={`mb-4 flex items-center justify-between transition-all duration-500 delay-100 ${isMounted && !effectiveIsClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}>
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className="shrink-0 rounded-lg bg-[var(--violet-200)] p-2 text-[var(--violet-600)]">
                            <Percent size={24} />
                        </div>
                        <div className="min-w-0">
                            <span className="inline-block rounded-lg bg-[var(--violet-200)] px-3 py-1 text-sm font-bold text-[var(--violet-600)]">
                                {stepBadge}
                            </span>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                                <h2 className="text-2xl font-bold text-[var(--white)]">
                                    Configurar cupón promocional
                                </h2>
                                {productoSeleccionado && (
                                    <span className="cupon-modal-product-pill max-w-[min(14rem,55vw)]" title={productoSeleccionado.pro_nom}>
                                        {productoSeleccionado.pro_nom}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                    <button
                        className="shrink-0 text-[var(--white)] hover:scale-110 transition-transform active:scale-90 p-2"
                        onClick={onClose}
                        disabled={isSubmitting || isLoading}
                        type="button"
                        aria-label="Cerrar"
                    >
                        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto pr-1" style={{ maxHeight: 'calc(90vh - 250px)' }}>
                    <form id="promo-cupon-step3-form" onSubmit={handleSubmit(handleFormSubmit)} className="mb-4 grid grid-cols-1 gap-6 p-2 lg:grid-cols-2">
                        <div className={`col-span-1 space-y-2 lg:col-span-2 transition-all duration-500 delay-150 ${isMounted && !effectiveIsClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}>
                            <p className="cupon-modal-section-label">Tipo de beneficio</p>
                            <div className="cupon-modal-benefit-switch">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setBenefitKind('percent');
                                        setBenefitError(null);
                                    }}
                                    className={cn(benefitKind === 'percent' && 'is-active')}
                                >
                                    <Percent size={15} className="shrink-0 opacity-90" />
                                    Descuento %
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setBenefitKind('bundle');
                                        setBenefitError(null);
                                    }}
                                    className={cn(benefitKind === 'bundle' && 'is-active')}
                                >
                                    <Gift size={15} className="shrink-0 opacity-90" />
                                    Por cantidad
                                </button>
                            </div>
                        </div>

                        <div className={`space-y-4 transition-all duration-500 delay-200 ${isMounted && !effectiveIsClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}>
                            {benefitKind === 'percent' && (
                                <div>
                                    <p className="cupon-modal-section-label">Porcentaje de descuento</p>
                                    <div className="flex flex-wrap gap-2">
                                        {PERCENT_PRESETS.map((p) => (
                                            <button
                                                key={p}
                                                type="button"
                                                onClick={() => {
                                                    setPercentChoice(String(p) as PercentPreset);
                                                    setBenefitError(null);
                                                }}
                                                className={cn(
                                                    'cupon-modal-tile',
                                                    percentChoice === String(p) && 'is-selected'
                                                )}
                                            >
                                                {p}%
                                            </button>
                                        ))}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setPercentChoice('other');
                                                setBenefitError(null);
                                            }}
                                            className={cn(
                                                'cupon-modal-tile is-other',
                                                percentChoice === 'other' && 'is-selected'
                                            )}
                                        >
                                            Otro
                                        </button>
                                    </div>
                                    {percentChoice === 'other' && (
                                        <div className="cupon-modal-other-panel transition-opacity duration-200">
                                            <label className="mb-1.5 block text-xs font-medium text-white/90">
                                                Porcentaje (5–100) *
                                            </label>
                                            <Input
                                                variant="modal"
                                                type="text"
                                                inputMode="numeric"
                                                autoComplete="off"
                                                value={percentOtherStr}
                                                onChange={(e) => {
                                                    setPercentOtherStr(sanitizePercentDigits(e.target.value));
                                                    setBenefitError(null);
                                                }}
                                                icon={<Percent size={16} />}
                                            />
                                            <p className="cupon-modal-hint-muted mt-1.5">
                                                Se guarda como texto, ej. &quot;60%&quot;.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {benefitKind === 'bundle' && (
                                <div>
                                    <p className="cupon-modal-section-label">Promoción por cantidad</p>
                                    <div className="flex flex-wrap items-center gap-2">
                                        {(['2x1', '3x2'] as const).map((key) => (
                                            <button
                                                key={key}
                                                type="button"
                                                onClick={() => {
                                                    setBundleChoice(key);
                                                    setBenefitError(null);
                                                }}
                                                className={cn(
                                                    'cupon-modal-tile min-w-[4.25rem] justify-center text-center',
                                                    bundleChoice === key && 'is-selected'
                                                )}
                                            >
                                                {key}
                                            </button>
                                        ))}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setBundleChoice('other');
                                                setBenefitError(null);
                                            }}
                                            className={cn(
                                                'cupon-modal-tile is-other text-sm',
                                                bundleChoice === 'other' && 'is-selected'
                                            )}
                                        >
                                            Otro N×1
                                        </button>
                                    </div>
                                    {bundleChoice === 'other' && (
                                        <div className="cupon-modal-other-panel transition-opacity duration-200">
                                            <label className="mb-1.5 block text-xs font-medium text-white/90">
                                                N en N×1 (2 a 5) *
                                            </label>
                                            <div className="cupon-modal-nx1-row flex-nowrap items-center gap-2">
                                                <div className="w-[4.75rem] shrink-0 [&>div]:w-full">
                                                    <Input
                                                        variant="modal"
                                                        type="text"
                                                        inputMode="numeric"
                                                        autoComplete="off"
                                                        value={bundleNx1Str}
                                                        onChange={(e) => {
                                                            setBundleNx1Str(sanitizeNx1Digits(e.target.value));
                                                            setBenefitError(null);
                                                        }}
                                                    />
                                                </div>
                                                <span className="cupon-modal-nx1-suffix shrink-0">×1</span>
                                                <span className="cupon-modal-hint-muted min-w-0 flex-1 text-left">
                                                    Ej. 4×1 → &quot;4x1&quot;
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className={`transition-all duration-500 delay-300 ${isMounted && !effectiveIsClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}>
                                <p className="cupon-modal-section-label mb-2">Resumen</p>
                                <div className="rounded-lg border border-white/20 bg-white/10 p-3 backdrop-blur-sm">
                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <span className="text-lg font-bold text-white">{previewDesc}</span>
                                        <span className="text-[10px] uppercase tracking-wide text-white/70">cupón</span>
                                    </div>
                                    {productoSeleccionado && (
                                        <p className="mt-1 truncate text-xs text-white/75">{productoSeleccionado.pro_nom}</p>
                                    )}
                                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-white/65">
                                        {fechaValue && (
                                            <span>Hasta {new Date(fechaValue).toLocaleDateString()}</span>
                                        )}
                                        {usosValue != null && <span>· {usosValue} usos máx.</span>}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className={`space-y-5 transition-all duration-500 delay-300 ${isMounted && !effectiveIsClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}>
                            <div>
                                <p className="cupon-modal-section-label mb-3">Vigencia y condiciones</p>

                                {benefitError && (
                                    <p className="mb-3 text-sm text-red-300" role="alert">
                                        {benefitError}
                                    </p>
                                )}

                                <div className="space-y-5">
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-white/95">
                                            Fecha de expiración *
                                        </label>
                                        <div className="cupon-modal-datetime">
                                            <Input
                                                variant="modal"
                                                type="datetime-local"
                                                className="w-full"
                                                {...register('cod_prom_fecha_expiracion')}
                                                error={errors.cod_prom_fecha_expiracion?.message}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-white/95">
                                            Usos máximos *
                                        </label>
                                        <Input
                                            variant="modal"
                                            type="number"
                                            min="1"
                                            max="10000"
                                            {...register('cod_prom_uso_max', { valueAsNumber: true })}
                                            error={errors.cod_prom_uso_max?.message}
                                            placeholder="100"
                                            icon={<Users size={16} />}
                                        />
                                        <p className="cupon-modal-hint-muted mt-1 max-w-none">
                                            Veces que el cupón puede usarse.
                                        </p>
                                    </div>

                                    <div>
                                        <div className="mb-3 flex items-center gap-2">
                                            <input
                                                type="checkbox"
                                                id="hasCustomTerms"
                                                checked={hasCustomTerms}
                                                onChange={(e) => setHasCustomTerms(e.target.checked)}
                                                className="h-4 w-4 rounded border border-white/40 bg-transparent text-[var(--violet-200)] focus:ring-[var(--violet-200)]"
                                            />
                                            <label htmlFor="hasCustomTerms" className="text-sm font-medium text-white/95">
                                                Términos personalizados
                                            </label>
                                        </div>

                                        {hasCustomTerms && (
                                            <>
                                                <label className="mb-1.5 block text-sm font-medium text-white/95">
                                                    Términos y condiciones *
                                                </label>
                                                <textarea
                                                    {...register('cod_prom_tyc')}
                                                    placeholder="Describe los términos y condiciones del cupón..."
                                                    className="w-full rounded-lg border border-white/30 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/40 focus:border-white/50 focus:outline-none"
                                                    rows={4}
                                                />
                                                {errors.cod_prom_tyc && (
                                                    <p className="mt-1 text-sm text-red-300">{errors.cod_prom_tyc.message}</p>
                                                )}
                                            </>
                                        )}

                                        <p className="cupon-modal-hint-muted mt-1 max-w-none">
                                            {hasCustomTerms
                                                ? 'Texto específico para este cupón.'
                                                : 'Se usarán términos generales por defecto.'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>

                <div className={`flex flex-wrap items-center justify-between gap-3 border-t border-[var(--violet-200)] pt-6 transition-all duration-500 delay-500 ${isMounted && !effectiveIsClosing ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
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
                                    Creando Cupón...
                                </div>
                            ) : (
                                <>
                                    <Percent size={16} className="mr-2" />
                                    Crear Cupón
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};
