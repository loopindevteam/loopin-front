import React from 'react';
import Image from 'next/image';
import { FieldErrors, UseFormRegister } from 'react-hook-form';
import { FileImage, SlidersHorizontal, Power } from 'lucide-react';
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
    previewImage
}) => {
    const { mounted, closing } = transition;
    const isEditing = mode === 'edit';
    const fileInputId = React.useId();
    const hasPhoto = Boolean(previewImage);

    return (
        <div className={`space-y-5 transition-all duration-500 delay-300 ${mounted && !closing ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
            <div className="flex items-start gap-3">
                <div className="shrink-0 rounded-lg bg-[var(--violet-200)] p-2 text-[var(--violet-600)]">
                    <SlidersHorizontal size={20} aria-hidden />
                </div>
                <div className="min-w-0">
                    <p className="cupon-modal-section-label">Configuración</p>
                    <p className="text-xs text-white/75">Imagen, estado y vista previa</p>
                </div>
            </div>

            {showEstadoSelect && (
                <div className="space-y-2">
                    <div className="rounded-lg border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
                        <div className="mb-2 flex items-center gap-2 text-white">
                            <Power size={18} className="shrink-0 text-white/90" aria-hidden />
                            <span className="text-sm font-semibold">Cambiar estado</span>
                        </div>
                        <p className="cupon-modal-hint-muted mb-3 max-w-none">
                            Este producto está inactivo. Podés activarlo seleccionando &quot;Activo&quot;.
                        </p>
                        <Select
                            label="Estado del producto *"
                            icon={<Power size={16} />}
                            variant="modal"
                            placeholder="Seleccione el estado"
                            options={estadoOptions}
                            {...register('pro_activo', { valueAsNumber: true })}
                            error={errors.pro_activo?.message}
                        />
                    </div>
                </div>
            )}

            <div className="space-y-2">
                <p className="cupon-modal-section-label">Archivo</p>
                <label
                    htmlFor={fileInputId}
                    className="flex cursor-pointer items-center gap-2 text-sm font-medium text-white"
                >
                    <FileImage size={16} className="shrink-0 text-white/90" aria-hidden />
                    Imagen del producto {!isEditing && '*'}
                </label>
                <div className="group relative flex min-h-[2.75rem] w-full items-center gap-3 rounded-lg border border-white/25 bg-white/5 px-3 py-2">
                    <input
                        id={fileInputId}
                        type="file"
                        accept="image/png,image/jpeg,image/jpg"
                        {...register('foto')}
                        className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                        aria-label={hasPhoto ? 'Cambiar foto del producto' : 'Seleccionar imagen del producto'}
                    />
                    <span
                        className="pointer-events-none relative z-0 shrink-0 rounded-lg bg-[var(--violet-200)] px-4 py-2 text-sm font-semibold text-[var(--violet-800)] shadow-sm transition-colors group-hover:bg-white group-hover:text-violet-950 group-hover:shadow-md"
                        aria-hidden
                    >
                        {hasPhoto ? 'Cambiar foto' : 'Seleccionar imagen'}
                    </span>
                    <span className="pointer-events-none relative z-0 min-w-0 text-sm text-white/90">
                        {hasPhoto
                            ? 'Elegí un archivo nuevo para reemplazar la actual'
                            : 'Todavía no elegiste ninguna imagen'}
                    </span>
                </div>
                {errors.foto && (
                    <p className="text-sm text-red-300">{errors.foto.message as string}</p>
                )}
                <p className="cupon-modal-hint-muted max-w-none">
                    Formatos permitidos: PNG, JPG. Tamaño máximo: 5MB
                    {isEditing && ' (opcional: vacío mantiene la imagen actual)'}
                </p>
            </div>

            {previewImage && (
                <div className="space-y-2">
                    <p className="cupon-modal-section-label">Vista previa</p>
                    <div className="rounded-lg border border-white/20 bg-white/5 p-2">
                        <Image
                            src={previewImage}
                            alt="Vista previa del producto"
                            width={400}
                            height={128}
                            className="h-32 w-full rounded object-contain"
                            unoptimized
                        />
                    </div>
                </div>
            )}
        </div>
    );
};
