import React, { useId } from 'react';
import { FieldErrors, UseFormRegister } from 'react-hook-form';
import { DollarSign, Hash, Package } from 'lucide-react';
import Input from '@/components/ui/inputs/Input';
import { Select } from '@/components/ui/inputs/Select';
import { ProductFormValues } from './schema';
import { SelectOption } from './types';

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
}) => {
    const termsTextareaId = useId();

    return (
        <div
            className={`space-y-4 transition-all duration-500 delay-200 ${isMounted && !isClosing ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}
        >
            <div className="flex items-center gap-2 border-b border-[var(--violet-200)] pb-3">
                <Package size={20} className="text-[var(--violet-200)]" />
                <h3 className="text-lg font-semibold text-[var(--violet-100)]">
                    Información del producto
                </h3>
            </div>

            <Input
                label="Nombre del producto *"
                variant="modal"
                {...register('pro_nom')}
                error={errors.pro_nom?.message}
                placeholder="Ingrese el nombre del producto"
                icon={<Package size={16} />}
            />

            <Select
                label="Tipo de producto *"
                icon={<Package size={16} />}
                variant="modal"
                placeholder="Seleccione un tipo"
                options={tiposProductoOptions}
                {...register('pro_tip_id', { valueAsNumber: true })}
                error={errors.pro_tip_id?.message}
                disabled={loadingTipos}
            />

            {esFisico && (
                <>
                    <Input
                        label="Puntos de canje *"
                        variant="modal"
                        type="number"
                        {...register('pro_puntos_canje', { valueAsNumber: true })}
                        error={errors.pro_puntos_canje?.message}
                        placeholder="1000"
                        icon={<DollarSign size={16} />}
                        allowOnlyNumbers={true}
                    />

                    <Input
                        label="Cantidad en stock *"
                        variant="modal"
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
                <div className="flex items-center gap-2 mb-3">
                    <input
                        type="checkbox"
                        id="hasCustomTerms"
                        checked={hasCustomTerms}
                        onChange={(e) => setHasCustomTerms(e.target.checked)}
                        className="w-4 h-4 text-[var(--violet-200)] bg-transparent border border-[var(--violet-200)] rounded focus:ring-[var(--violet-200)]"
                    />
                    <label htmlFor="hasCustomTerms" className="text-sm font-medium text-[var(--violet-100)]">
                        Agregar términos y condiciones personalizados
                    </label>
                </div>

                {hasCustomTerms && (
                    <>
                        <label
                            htmlFor={termsTextareaId}
                            className="block text-sm font-medium text-[var(--violet-100)]"
                        >
                            Términos y condiciones *
                        </label>
                        <textarea
                            id={termsTextareaId}
                            {...register('pro_tyc')}
                            placeholder="Describe los términos y condiciones del producto..."
                            className="w-full px-3 py-2 bg-transparent border border-[var(--violet-200)] rounded-lg text-white placeholder-[var(--violet-200)] focus:border-[var(--violet-200)] focus:outline-none resize-none"
                            rows={4}
                        />
                        {errors.pro_tyc && (
                            <p className="text-red-300 text-sm">{errors.pro_tyc.message}</p>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};
