import React from 'react';
import { FieldErrors, UseFormRegister } from 'react-hook-form';
import { Crop, FileImage, Power } from 'lucide-react';
import { Select } from '@/components/ui/inputs/Select';
import { ProductCanje } from '@/components/features/products/ProductCanje';
import type { Product } from '@/types/product';
import { panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';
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
    previewName: string;
    previewPoints: number;
    onPickPhoto: (files: FileList | null) => void;
    onAdjustCrop: () => void;
}

function buildPreviewProduct(name: string, points: number, image: string | null): Product {
    return {
        pro_id: 0,
        suc_id: 0,
        neg_id: 0,
        pro_nom: name.trim() || 'Nombre del producto',
        pro_puntos_canje: Number.isFinite(points) && points > 0 ? points : 0,
        pro_cantidad_disp: 1,
        pro_url_foto: image ?? '',
        pro_activo: 1,
        suc_nom: '',
        pro_tip_nom: '',
        cat_tip_nom: '',
        public_url: '',
    };
}

export const ProductConfigSection: React.FC<ProductConfigSectionProps> = ({
    register,
    errors,
    transition,
    mode,
    showEstadoSelect,
    estadoOptions,
    previewImage,
    previewName,
    previewPoints,
    onPickPhoto,
    onAdjustCrop,
}) => {
    const { mounted, closing } = transition;
    const isEditing = mode === 'edit';
    const fileInputId = React.useId();
    const hasPhoto = Boolean(previewImage);
    const previewProduct = buildPreviewProduct(previewName, previewPoints, previewImage);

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
                        className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                        aria-label={
                            hasPhoto ? 'Cambiar foto del producto' : 'Seleccionar imagen del producto'
                        }
                        onChange={(e) => {
                            onPickPhoto(e.target.files);
                            // Permite re-elegir el mismo archivo luego.
                            e.target.value = '';
                        }}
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
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="cupon-modal-section-label mb-0">Vista previa</p>
                        <button
                            type="button"
                            className={cn(panelToolbarBtnClass('quiet'), 'gap-1.5')}
                            onClick={onAdjustCrop}
                        >
                            <Crop className="size-3.5" aria-hidden />
                            Ajustar encuadre
                        </button>
                    </div>
                    <p className="cupon-modal-hint-muted">
                        Así se ve en el home (misma card y proporción).
                    </p>
                    <div className="flex justify-center rounded-[var(--lp-radius-md)] border border-dashed border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-4">
                        <div className="w-full max-w-[11.5rem]">
                            <ProductCanje
                                interactive={false}
                                product={previewProduct}
                                puntos={previewProduct.pro_puntos_canje}
                                hasRestaurantSelected
                            />
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    );
};
