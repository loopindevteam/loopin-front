import React from 'react';
import Image from 'next/image';
import { FieldErrors, UseFormRegister } from 'react-hook-form';
import { FileImage, Power } from 'lucide-react';
import { Select } from '@/components/ui/inputs/Select';
import { ProductFormValues } from './schema';
import { ModalTransition, ProductFormMode, SelectOption } from './types';

interface ProductConfigSectionProps {
    register: UseFormRegister<ProductFormValues>;
    errors: FieldErrors<ProductFormValues>;
    transition: ModalTransition;
    mode: ProductFormMode;
    showEstadoSelect: boolean;
    estadoOptions: SelectOption[];
    previewImage: string | null;
}

export const ProductConfigSection: React.FC<ProductConfigSectionProps> = ({
    register,
    errors,
    transition,
    mode,
    showEstadoSelect,
    estadoOptions,
    previewImage,
}) => {
    const { mounted, closing } = transition;
    const isEditing = mode === 'edit';
    const fileInputId = React.useId();
    const hasPhoto = Boolean(previewImage);

    return (
        <div
            className={`space-y-4 transition-opacity duration-300 ${
                mounted && !closing ? 'opacity-100' : 'opacity-0'
            }`}
        >
            {showEstadoSelect ? (
                <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-3">
                    <div className="mb-2 flex items-center gap-2 text-[var(--lp-color-text)]">
                        <Power size={16} className="shrink-0 text-[var(--lp-color-text-secondary)]" />
                        <span className="text-sm font-semibold">Cambiar estado</span>
                    </div>
                    <p className="cupon-modal-hint-muted mb-3">
                        Este producto está inactivo. Podés activarlo seleccionando &quot;Activo&quot;.
                    </p>
                    <Select
                        label="Estado del producto *"
                        icon={<Power size={16} />}
                        variant="desktop"
                        compact
                        placeholder="Seleccione el estado"
                        options={estadoOptions}
                        {...register('pro_activo', { valueAsNumber: true })}
                        error={errors.pro_activo?.message}
                    />
                </div>
            ) : null}

            <div className="space-y-2">
                <p className="cupon-modal-section-label">Archivo</p>
                <label
                    htmlFor={fileInputId}
                    className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[var(--lp-color-text)]"
                >
                    <FileImage size={16} className="shrink-0 text-[var(--lp-color-text-secondary)]" />
                    Imagen del producto {!isEditing && '*'}
                </label>
                <div className="group relative flex min-h-11 w-full items-center gap-3 rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] px-3 py-2">
                    <input
                        id={fileInputId}
                        type="file"
                        accept="image/png,image/jpeg,image/jpg"
                        {...register('foto')}
                        className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                        aria-label={
                            hasPhoto ? 'Cambiar foto del producto' : 'Seleccionar imagen del producto'
                        }
                    />
                    <span
                        className="pointer-events-none relative z-0 shrink-0 rounded-[var(--lp-radius-md)] bg-[var(--lp-color-action-secondary)] px-3 py-1.5 text-sm font-semibold text-[var(--lp-color-action-on-secondary)]"
                        aria-hidden
                    >
                        {hasPhoto ? 'Cambiar foto' : 'Seleccionar'}
                    </span>
                    <span className="pointer-events-none relative z-0 min-w-0 text-sm text-[var(--lp-color-text-secondary)]">
                        {hasPhoto
                            ? 'Elegí un archivo nuevo para reemplazar'
                            : 'Todavía no elegiste ninguna imagen'}
                    </span>
                </div>
                {errors.foto ? (
                    <p className="text-sm text-[var(--lp-color-danger)]">
                        {errors.foto.message as string}
                    </p>
                ) : null}
                <p className="cupon-modal-hint-muted">
                    PNG o JPG · máx. 5MB
                    {isEditing ? ' (vacío mantiene la actual)' : ''}
                </p>
            </div>

            {previewImage ? (
                <div className="space-y-2">
                    <p className="cupon-modal-section-label">Vista previa</p>
                    <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-2">
                        <Image
                            src={previewImage}
                            alt="Vista previa del producto"
                            width={400}
                            height={128}
                            className="h-28 w-full rounded object-contain"
                            unoptimized
                        />
                    </div>
                </div>
            ) : null}
        </div>
    );
};
