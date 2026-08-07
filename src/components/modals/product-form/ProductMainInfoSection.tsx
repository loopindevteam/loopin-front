import React, { useId } from 'react';
import { FieldErrors, UseFormRegister } from 'react-hook-form';
import { DollarSign, Hash, Package } from 'lucide-react';
import Input from '@/components/ui/inputs/Input';
import { Select } from '@/components/ui/inputs/Select';
import { ProductFormValues } from './schema';
import { SelectOption } from './types';
import { cn } from '@/utils/utils';

interface ProductMainInfoSectionProps {
    register: UseFormRegister<ProductFormValues>;
    errors: FieldErrors<ProductFormValues>;
    isMounted: boolean;
    isClosing: boolean;
    esFisico: boolean;
    hasCustomTerms: boolean;
    setHasCustomTerms: React.Dispatch<React.SetStateAction<boolean>>;
    tiposProductoOptions: SelectOption[];
    loadingTipos: boolean;
    cumpleanosLimitBlockedReason?: string | null;
}

export const ProductMainInfoSection: React.FC<ProductMainInfoSectionProps> = ({
    register,
    errors,
    isMounted,
    isClosing,
    esFisico,
    hasCustomTerms,
    setHasCustomTerms,
    tiposProductoOptions,
    loadingTipos,
    cumpleanosLimitBlockedReason = null,
}) => {
    const termsTextareaId = useId();

    return (
        <div
            className={`space-y-4 transition-all duration-500 delay-200 ${isMounted && !isClosing ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}
        >
            <Input
                label="Nombre del producto *"
                variant="desktop"
                compact
                {...register('pro_nom')}
                error={errors.pro_nom?.message}
                placeholder="Ingrese el nombre del producto"
                icon={<Package size={16} />}
            />

            <Select
                label="Tipo de producto *"
                icon={<Package size={16} />}
                variant="desktop"
                compact
                placeholder="Seleccione un tipo"
                options={tiposProductoOptions}
                {...register('pro_tip_id', { valueAsNumber: true })}
                error={errors.pro_tip_id?.message}
                disabled={loadingTipos}
            />

            {cumpleanosLimitBlockedReason ? (
                <p
                    role="alert"
                    className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-warning-border)] bg-[var(--lp-color-warning-surface)] p-3 text-sm text-[var(--lp-color-warning)]"
                >
                    {cumpleanosLimitBlockedReason}
                </p>
            ) : null}

            {esFisico && (
                <>
                    <Input
                        label="Puntos de canje *"
                        variant="desktop"
                        compact
                        type="number"
                        {...register('pro_puntos_canje', { valueAsNumber: true })}
                        error={errors.pro_puntos_canje?.message}
                        placeholder="1000"
                        icon={<DollarSign size={16} />}
                        allowOnlyNumbers={true}
                    />

                    <Input
                        label="Cantidad en stock *"
                        variant="desktop"
                        compact
                        type="number"
                        {...register('pro_cantidad_disp', { valueAsNumber: true })}
                        error={errors.pro_cantidad_disp?.message}
                        placeholder="50"
                        icon={<Hash size={16} />}
                        allowOnlyNumbers={true}
                    />
                </>
            )}

            <div className="space-y-2">
                <div className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        id="hasCustomTerms"
                        checked={hasCustomTerms}
                        onChange={(e) => setHasCustomTerms(e.target.checked)}
                        className="h-4 w-4 rounded border border-[var(--lp-color-border)] text-[var(--lp-color-action-primary)] focus:ring-[var(--lp-color-action-primary)]"
                    />
                    <label
                        htmlFor="hasCustomTerms"
                        className="text-sm font-medium text-[var(--lp-color-text)]"
                    >
                        Agregar términos y condiciones personalizados
                    </label>
                </div>

                <div
                    className={cn(
                        'grid transition-[grid-template-rows] duration-300 ease-out',
                        hasCustomTerms ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    )}
                >
                    <div className="min-h-0 overflow-hidden">
                        <div className="space-y-2 pt-2">
                            <label
                                htmlFor={termsTextareaId}
                                className="block text-sm font-medium text-[var(--lp-color-text)]"
                            >
                                Términos y condiciones *
                            </label>
                            <textarea
                                id={termsTextareaId}
                                {...register('pro_tyc')}
                                placeholder="Describe los términos y condiciones del producto..."
                                className="w-full resize-none rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] px-3 py-2 text-sm text-[var(--lp-color-text)] placeholder:text-[var(--lp-color-text-secondary)] placeholder:opacity-45 focus:border-[var(--lp-color-action-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--lp-color-action-primary)]/20"
                                rows={4}
                                tabIndex={hasCustomTerms ? undefined : -1}
                                aria-hidden={!hasCustomTerms}
                            />
                            {errors.pro_tyc ? (
                                <p className="text-sm text-[var(--lp-color-danger)]">
                                    {errors.pro_tyc.message}
                                </p>
                            ) : null}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
