import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { useTiposProducto } from '@/hooks/useTiposProducto';
import { useCategorias } from '@/hooks/useCategoria';
import { PRODUCT_FORM_DEFAULT_VALUES, SIN_TERMINOS } from './constants';
import { buildCreatePayload, buildUpdatePayload, getFinalTerms, isProductoFisico, toTipoProductoOptions } from './helpers';
import { ProductFormValues, productoSchema } from './schema';
import { ProductoForEdit, ProductoFormModalProps } from './types';

type UseProductFormModalParams = Pick<ProductoFormModalProps, 'onSubmit'> & {
    isOpen: boolean;
    isEditing: boolean;
    producto?: ProductoForEdit;
    onCloseAnimated: () => void;
};

export const useProductFormModal = ({
    isOpen,
    isEditing,
    producto,
    onSubmit,
    onCloseAnimated
}: UseProductFormModalParams) => {
    const [previewImage, setPreviewImage] = React.useState<string | null>(null);
    const [hasCustomTerms, setHasCustomTerms] = React.useState<boolean>(false);
    const { tiposProducto, isLoading: loadingTipos } = useTiposProducto();
    const { categorias } = useCategorias();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
        setValue,
        setError,
        watch
    } = useForm<ProductFormValues>({
        resolver: zodResolver(productoSchema),
        defaultValues: PRODUCT_FORM_DEFAULT_VALUES
    });

    const watchedFile = watch('foto');
    const watchTipoProducto = watch('pro_tip_id');
    const esFisico = isProductoFisico(watchTipoProducto);
    const shouldShowEstadoSelect = isEditing && producto?.pro_activo === 0;

    React.useEffect(() => {
        if (isOpen && producto) {
            setValue('pro_nom', producto.pro_nom);
            setValue('pro_puntos_canje', producto.pro_puntos_canje);
            setValue('pro_cantidad_disp', producto.pro_cantidad_disp);

            const hasExistingCustomTerms = !!(producto.pro_tyc && producto.pro_tyc !== SIN_TERMINOS);
            setHasCustomTerms(hasExistingCustomTerms);
            setValue('pro_tyc', hasExistingCustomTerms ? producto.pro_tyc : '');

            if (tiposProducto && producto.pro_tip_nom) {
                const tipo = tiposProducto.find((tipoProducto) => tipoProducto.pro_tip_nom === producto.pro_tip_nom);
                if (tipo) {
                    setValue('pro_tip_id', tipo.pro_tip_id);
                }
            }

            setValue('pro_activo', producto.pro_activo);

            if (producto.pro_url_foto) {
                setPreviewImage(producto.pro_url_foto);
            }
        } else if (isOpen && !producto) {
            reset();
            setHasCustomTerms(false);
            setPreviewImage(null);
        }
    }, [isOpen, producto, setValue, reset, tiposProducto]);

    React.useEffect(() => {
        if (watchedFile && watchedFile.length > 0) {
            const file = watchedFile[0];
            const objectUrl = URL.createObjectURL(file);
            setPreviewImage(objectUrl);

            return () => URL.revokeObjectURL(objectUrl);
        }
    }, [watchedFile]);

    const onFormSubmit = async (data: ProductFormValues) => {
        try {
            const esFisicoPayload = isProductoFisico(data.pro_tip_id);
            if (!data.pro_nom || !data.pro_tip_id) {
                throw new Error('Faltan campos obligatorios');
            }

            if (esFisicoPayload && (!data.pro_puntos_canje || data.pro_cantidad_disp === undefined || data.pro_cantidad_disp < 0)) {
                throw new Error('Puntos de canje y cantidad disponible son obligatorios para productos físicos');
            }

            const finalTerms = getFinalTerms(hasCustomTerms, data.pro_tyc);

            if (!isEditing) {
                if (!data.foto || data.foto.length === 0) {
                    const msg = 'La imagen es obligatoria para crear un producto';
                    setError('foto', { type: 'manual', message: msg });
                    toast.error(msg);
                    return;
                }
                await onSubmit(buildCreatePayload(data, finalTerms));
            } else {
                let catTipId =
                    typeof producto!.cat_tip_id === 'number' && producto!.cat_tip_id >= 1
                        ? producto!.cat_tip_id
                        : undefined;
                if (catTipId == null && categorias?.length && producto!.cat_tip_nom) {
                    const match = categorias.find((c) => c.cat_tip_nom === producto!.cat_tip_nom);
                    catTipId = match?.cat_tip_id;
                }
                if (catTipId == null || catTipId < 1) {
                    toast.error('No se pudo obtener la categoría del producto. Recargá la página e intentá de nuevo.');
                    return;
                }
                await onSubmit(buildUpdatePayload(data, finalTerms, producto!.pro_activo, catTipId));
            }

            reset();
            setPreviewImage(null);
            onCloseAnimated();
            toast.success(isEditing ? 'Producto actualizado correctamente' : 'Producto creado correctamente');
        } catch (error) {
            console.error('Error al enviar formulario:', error);
            const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
            toast.error(errorMessage);
        }
    };

    return {
        register,
        handleSubmit,
        errors,
        isSubmitting,
        loadingTipos,
        esFisico,
        shouldShowEstadoSelect,
        previewImage,
        hasCustomTerms,
        setHasCustomTerms,
        onFormSubmit,
        tiposProductoOptions: toTipoProductoOptions(tiposProducto)
    };
};
