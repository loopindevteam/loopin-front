import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { useCategorias } from '@/hooks/useCategoria';
import { useTiposProducto } from '@/hooks/useTiposProducto';
import { useOpenSession } from '@/hooks/useOpenSession';
import { PRODUCT_FORM_DEFAULT_VALUES, PRODUCTO_FISICO_ID, SIN_TERMINOS } from './constants';
import {
    buildCreatePayload,
    buildUpdatePayload,
    getFinalTerms,
    isProductoFisico,
} from './helpers';
import { fileListFromFile } from './cropImageToFile';
import { ProductFormValues, productoSchema } from './schema';
import {
    ProductoForEdit,
    ProductoFormModalProps,
    type ProductSubmitIntent,
} from './types';
import { logger } from '@/utils/logger';
import { resolveProductMutationErrorMessage } from '@/lib/business/publication';
import { applyServerErrors } from '@/lib/forms/applyServerErrors';

/** Campos del producto que el back puede rechazar y el formulario muestra. */
const PRODUCT_SERVER_FIELDS = {
    pro_nom: 'pro_nom',
    pro_puntos_canje: 'pro_puntos_canje',
    pro_cantidad_disp: 'pro_cantidad_disp',
    pro_tyc: 'pro_tyc',
    foto: 'foto',
} as const;

const ACCEPTED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg']);
const MAX_IMAGE_BYTES = 5_000_000;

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
    const [cropOpen, setCropOpen] = React.useState(false);
    const [cropSourceUrl, setCropSourceUrl] = React.useState<string | null>(null);
    const [cropFileName, setCropFileName] = React.useState('producto.jpg');
    const cropSourceOwnedRef = React.useRef(false);
    const cropSourceUrlRef = React.useRef<string | null>(null);
    const submitIntentRef = React.useRef<ProductSubmitIntent>('draft');
    const { categorias } = useCategorias();
    const { tiposProducto } = useTiposProducto();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting, isDirty },
        reset,
        setValue,
        setError,
        clearErrors,
        watch,
    } = useForm<ProductFormValues>({
        resolver: zodResolver(productoSchema),
        defaultValues: PRODUCT_FORM_DEFAULT_VALUES,
    });

    const watchedFile = watch('foto');
    const watchTipoProducto = watch('pro_tip_id');
    const watchNombre = watch('pro_nom');
    const watchPuntos = watch('pro_puntos_canje');
    // Alta: siempre canje. Edición: respetar tipo existente (p. ej. cumpleaños ya creado).
    const esFisico = isEditing
        ? isProductoFisico(watchTipoProducto ?? PRODUCTO_FISICO_ID)
        : true;
    const shouldShowEstadoSelect = isEditing && producto?.pro_activo === 0;

    const openSession = useOpenSession(isOpen);
    const resetKey = `${openSession}:${isEditing ? producto?.pro_id ?? 0 : 'new'}`;
    const prevResetKeyRef = React.useRef(resetKey);

    const revokeOwnedCropSource = React.useCallback(() => {
        if (cropSourceOwnedRef.current && cropSourceUrlRef.current?.startsWith('blob:')) {
            URL.revokeObjectURL(cropSourceUrlRef.current);
        }
        cropSourceOwnedRef.current = false;
        cropSourceUrlRef.current = null;
        setCropSourceUrl(null);
    }, []);

    const prepareSubmitIntent = React.useCallback((intent: ProductSubmitIntent) => {
        submitIntentRef.current = intent;
    }, []);

    const applyCroppedFile = React.useCallback(
        (file: File) => {
            setValue('foto', fileListFromFile(file), {
                shouldDirty: true,
                shouldValidate: true,
            });
            clearErrors('foto');
            revokeOwnedCropSource();
            setCropOpen(false);
        },
        [clearErrors, revokeOwnedCropSource, setValue]
    );

    const openCropWithSrc = React.useCallback(
        (src: string, fileName: string, owned: boolean) => {
            revokeOwnedCropSource();
            cropSourceOwnedRef.current = owned;
            cropSourceUrlRef.current = src;
            setCropSourceUrl(src);
            setCropFileName(fileName);
            setCropOpen(true);
        },
        [revokeOwnedCropSource]
    );

    const handlePickPhoto = React.useCallback(
        (fileList: FileList | null) => {
            const file = fileList?.[0];
            if (!file) return;

            if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
                const msg = 'Solo se permiten archivos PNG y JPG';
                setError('foto', { type: 'manual', message: msg });
                toast.error(msg);
                return;
            }
            if (file.size > MAX_IMAGE_BYTES) {
                const msg = 'El archivo debe ser menor a 5MB';
                setError('foto', { type: 'manual', message: msg });
                toast.error(msg);
                return;
            }

            clearErrors('foto');
            const objectUrl = URL.createObjectURL(file);
            openCropWithSrc(objectUrl, file.name || 'producto.jpg', true);
        },
        [clearErrors, openCropWithSrc, setError]
    );

    const handleAdjustCrop = React.useCallback(() => {
        if (!previewImage) return;
        openCropWithSrc(previewImage, 'producto.jpg', false);
    }, [openCropWithSrc, previewImage]);

    const handleCloseCrop = React.useCallback(() => {
        setCropOpen(false);
        revokeOwnedCropSource();
    }, [revokeOwnedCropSource]);

    if (resetKey !== prevResetKeyRef.current) {
        prevResetKeyRef.current = resetKey;
        submitIntentRef.current = 'draft';
        setCropOpen(false);
        if (cropSourceOwnedRef.current && cropSourceUrlRef.current?.startsWith('blob:')) {
            URL.revokeObjectURL(cropSourceUrlRef.current);
        }
        cropSourceOwnedRef.current = false;
        cropSourceUrlRef.current = null;
        setCropSourceUrl(null);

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
            setValue('foto', undefined);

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

    React.useEffect(() => {
        return () => {
            if (cropSourceOwnedRef.current && cropSourceUrlRef.current?.startsWith('blob:')) {
                URL.revokeObjectURL(cropSourceUrlRef.current);
            }
        };
    }, []);

    const onFormSubmit = async (data: ProductFormValues) => {
        try {
            const intent = submitIntentRef.current;

            if (!data.pro_nom) {
                throw new Error('Faltan campos obligatorios');
            }

            const tipForValidation = isEditing
                ? data.pro_tip_id
                : PRODUCTO_FISICO_ID;

            if (
                isProductoFisico(tipForValidation) &&
                (!data.pro_puntos_canje ||
                    data.pro_cantidad_disp === undefined ||
                    data.pro_cantidad_disp < 0)
            ) {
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
            // Si el back marcó un dato, el formulario lo muestra: sin toast.
            if (!applyServerErrors(error, setError, PRODUCT_SERVER_FIELDS)) {
                toast.error(resolveProductMutationErrorMessage(error));
            }
            throw error;
        }
    };

    return {
        register,
        handleSubmit,
        errors,
        isSubmitting,
        isDirty,
        esFisico,
        shouldShowEstadoSelect,
        previewImage,
        previewName: watchNombre ?? '',
        previewPoints: Number(watchPuntos) || 0,
        hasCustomTerms,
        setHasCustomTerms,
        prepareSubmitIntent,
        onFormSubmit,
        crop: {
            isOpen: cropOpen,
            imageSrc: cropSourceUrl,
            fileName: cropFileName,
            onClose: handleCloseCrop,
            onConfirm: applyCroppedFile,
            onPickPhoto: handlePickPhoto,
            onAdjust: handleAdjustCrop,
        },
    };
};
