import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { useCategorias } from '@/hooks/useCategoria';
import { useTiposProducto } from '@/hooks/useTiposProducto';
import { useOpenSession } from '@/hooks/useOpenSession';
import { useHardPlanLimitGate } from '@/hooks/business/useHardPlanLimitGate';
import { PRO_TIPO_PRODUCTO_REGALO } from '@/types/product';
import { PRODUCT_FORM_DEFAULT_VALUES, PRODUCTO_FISICO_ID, SIN_TERMINOS } from './constants';
import {
    buildCreatePayload,
    buildUpdatePayload,
    getFinalTerms,
    isProductoFisico,
    toTipoProductoOptions,
} from './helpers';
import { ProductFormValues, productoSchema } from './schema';
import {
    ProductoForEdit,
    ProductoFormModalProps,
    type ProductSubmitIntent,
} from './types';
import { logger } from '@/utils/logger';
import { resolveProductMutationErrorMessage } from '@/lib/business/publication';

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
    onCloseAnimated,
}: UseProductFormModalParams) => {
    const [previewImage, setPreviewImage] = React.useState<string | null>(null);
    const [hasCustomTerms, setHasCustomTerms] = React.useState<boolean>(false);
    const submitIntentRef = React.useRef<ProductSubmitIntent>('draft');
    const { categorias } = useCategorias();
    const { tiposProducto, isLoading: loadingTipos } = useTiposProducto();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting, isDirty },
        reset,
        setValue,
        setError,
        watch,
    } = useForm<ProductFormValues>({
        resolver: zodResolver(productoSchema),
        defaultValues: PRODUCT_FORM_DEFAULT_VALUES,
    });

    const watchedFile = watch('foto');
    const watchTipoProducto = watch('pro_tip_id');
    const esFisico = isProductoFisico(watchTipoProducto ?? PRODUCTO_FISICO_ID);
    const shouldShowEstadoSelect = isEditing && producto?.pro_activo === 0;

    const cumpleanosLimitGate = useHardPlanLimitGate('productos_cumpleanios_max');
    const isCumpleanosSelected = watchTipoProducto === PRO_TIPO_PRODUCTO_REGALO;
    /** Editar el mismo producto cumpleaños existente no cuenta como uno nuevo. */
    const originalWasCumpleanos = isEditing && producto?.pro_tip_id === PRO_TIPO_PRODUCTO_REGALO;
    const cumpleanosLimitBlockedReason =
        isCumpleanosSelected && cumpleanosLimitGate.isBlocked && !originalWasCumpleanos
            ? `${cumpleanosLimitGate.reason} Ya tenés un producto de cumpleaños activo; renovalo desde Códigos en vez de crear otro.`
            : null;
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
            setValue('pro_puntos_canje', producto.pro_puntos_canje);
            setValue('pro_cantidad_disp', producto.pro_cantidad_disp);

            const tipFromId =
                typeof producto.pro_tip_id === 'number' && producto.pro_tip_id >= 1
                    ? producto.pro_tip_id
                    : undefined;
            if (tipFromId != null) {
                setValue('pro_tip_id', tipFromId);
            } else if (tiposProducto.length && producto.pro_tip_nom) {
                const tipo = tiposProducto.find((t) => t.pro_tip_nom === producto.pro_tip_nom);
                setValue('pro_tip_id', tipo?.pro_tip_id ?? PRODUCTO_FISICO_ID);
            } else {
                setValue('pro_tip_id', PRODUCTO_FISICO_ID);
            }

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
        if (!isEditing || !producto || !tiposProducto.length) return;
        if (typeof producto.pro_tip_id === 'number' && producto.pro_tip_id >= 1) return;
        if (!producto.pro_tip_nom) return;
        const tipo = tiposProducto.find((t) => t.pro_tip_nom === producto.pro_tip_nom);
        if (tipo) setValue('pro_tip_id', tipo.pro_tip_id);
    }, [isEditing, producto, tiposProducto, setValue]);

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

            if (!data.pro_nom || !data.pro_tip_id) {
                throw new Error('Faltan campos obligatorios');
            }

            if (
                isProductoFisico(data.pro_tip_id) &&
                (!data.pro_puntos_canje ||
                    data.pro_cantidad_disp === undefined ||
                    data.pro_cantidad_disp < 0)
            ) {
                throw new Error('Puntos de canje y cantidad disponible son obligatorios para productos físicos');
            }

            const finalTerms = getFinalTerms(hasCustomTerms, data.pro_tyc);

            if (!isEditing) {
                if (cumpleanosLimitBlockedReason) {
                    toast.error(cumpleanosLimitBlockedReason);
                    return;
                }
                if (!data.foto || data.foto.length === 0) {
                    const msg = 'La imagen es obligatoria para crear un producto';
                    setError('foto', { type: 'manual', message: msg });
                    toast.error(msg);
                    return;
                }
                await onSubmit(buildCreatePayload(data, finalTerms), { intent });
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
                    toast.error(
                        'No se pudo obtener la categoría del producto. Recargá la página e intentá de nuevo.'
                    );
                    return;
                }
                await onSubmit(
                    buildUpdatePayload(data, finalTerms, producto!.pro_activo, catTipId),
                    { intent: 'draft' }
                );
            }

            reset();
            setPreviewImage(null);
            onCloseAnimated();

            if (!isEditing) {
                if (intent === 'publish') {
                    // ProductoTable ya muestra éxito/fallo de publicar tras el create.
                } else {
                    toast.success('Producto guardado como borrador');
                }
            } else {
                toast.success('Producto actualizado correctamente');
            }
        } catch (error) {
            logger.error('Error al enviar formulario', error, { category: 'api' });
            toast.error(resolveProductMutationErrorMessage(error));
            throw error;
        }
    };

    return {
        register,
        handleSubmit,
        errors,
        isSubmitting,
        isDirty,
        loadingTipos,
        esFisico,
        shouldShowEstadoSelect,
        previewImage,
        hasCustomTerms,
        setHasCustomTerms,
        prepareSubmitIntent,
        onFormSubmit,
        tiposProductoOptions: toTipoProductoOptions(tiposProducto),
        cumpleanosLimitBlockedReason,
    };
};
