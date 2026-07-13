import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { useCategorias } from '@/hooks/useCategoria';
import { useOpenSession } from '@/hooks/useOpenSession';
import { PRODUCT_FORM_DEFAULT_VALUES, PRODUCTO_FISICO_ID, SIN_TERMINOS } from './constants';
import { buildCreatePayload, buildUpdatePayload, getFinalTerms } from './helpers';
import { ProductFormValues, productoSchema } from './schema';
import {
    ProductoForEdit,
    ProductoFormModalProps,
    type ProductSubmitIntent,
} from './types';
import { logger } from '@/utils/logger';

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
    const submitIntentRef = React.useRef<ProductSubmitIntent>('draft');
    const { categorias } = useCategorias();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting, isDirty },
        reset,
        setValue,
        setError,
        watch
    } = useForm<ProductFormValues>({
        resolver: zodResolver(productoSchema),
        defaultValues: PRODUCT_FORM_DEFAULT_VALUES
    });

    const watchedFile = watch('foto');
    const shouldShowEstadoSelect = isEditing && producto?.pro_activo === 0;
    const openSession = useOpenSession(isOpen);
    const resetKey = `${openSession}:${isEditing ? producto?.pro_id ?? 0 : 'new'}`;
    const prevResetKeyRef = React.useRef(resetKey);

    const prepareSubmitIntent = React.useCallback((intent: ProductSubmitIntent) => {
        submitIntentRef.current = intent;
    }, []);

    if (resetKey !== prevResetKeyRef.current) {
        prevResetKeyRef.current = resetKey;
        submitIntentRef.current = 'draft';

        if (isEditing && producto) {
            setValue('pro_nom', producto.pro_nom);
            setValue('pro_tip_id', PRODUCTO_FISICO_ID);
            setValue('pro_puntos_canje', producto.pro_puntos_canje);
            setValue('pro_cantidad_disp', producto.pro_cantidad_disp);

            const hasExistingCustomTerms = !!(producto.pro_tyc && producto.pro_tyc !== SIN_TERMINOS);
            setHasCustomTerms(hasExistingCustomTerms);
            setValue('pro_tyc', hasExistingCustomTerms ? producto.pro_tyc : '');

            setValue('pro_activo', producto.pro_activo);

            if (producto.pro_url_foto) {
                setPreviewImage(producto.pro_url_foto);
            } else {
                setPreviewImage(null);
            }
        } else {
            reset();
            setValue('pro_tip_id', PRODUCTO_FISICO_ID);
            setHasCustomTerms(false);
            setPreviewImage(null);
        }
    }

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
            const intent = submitIntentRef.current;
            const payloadData: ProductFormValues = {
                ...data,
                pro_tip_id: PRODUCTO_FISICO_ID
            };

            if (!payloadData.pro_nom) {
                throw new Error('Faltan campos obligatorios');
            }

            if (
                !payloadData.pro_puntos_canje ||
                payloadData.pro_cantidad_disp === undefined ||
                payloadData.pro_cantidad_disp < 0
            ) {
                throw new Error('Puntos de canje y cantidad disponible son obligatorios');
            }

            const finalTerms = getFinalTerms(hasCustomTerms, payloadData.pro_tyc);

            if (!isEditing) {
                if (!payloadData.foto || payloadData.foto.length === 0) {
                    const msg = 'La imagen es obligatoria para crear un producto';
                    setError('foto', { type: 'manual', message: msg });
                    toast.error(msg);
                    return;
                }
                await onSubmit(buildCreatePayload(payloadData, finalTerms), { intent });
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
                await onSubmit(
                    buildUpdatePayload(payloadData, finalTerms, producto!.pro_activo, catTipId),
                    { intent: 'draft' }
                );
            }

            reset();
            setPreviewImage(null);
            onCloseAnimated();

            if (!isEditing) {
                toast.success(
                    intent === 'publish'
                        ? 'Producto creado correctamente'
                        : 'Producto guardado como borrador'
                );
            } else {
                toast.success('Producto actualizado correctamente');
            }
        } catch (error) {
            logger.error('Error al enviar formulario', error, { category: 'api' });
            const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
            toast.error(errorMessage);
            throw error;
        }
    };

    return {
        register,
        handleSubmit,
        errors,
        isSubmitting,
        isDirty,
        shouldShowEstadoSelect,
        previewImage,
        hasCustomTerms,
        setHasCustomTerms,
        prepareSubmitIntent,
        onFormSubmit
    };
};
