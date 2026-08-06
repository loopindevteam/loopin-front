"use client";

import { useCallback, useState } from 'react';
import { usePublishProduct } from '@/hooks/business/usePublication';
import { useToast } from '@/hooks/useToast';
import { logger } from '@/utils/logger';
import { isFormSubmitData } from '@/utils/imageUrl';
import { TABLE_REFRESH_SUCCESS_TOAST } from '@/components/table/tableRefreshConstants';
import {
    PRODUCT_PUBLICATION_REASONS,
    resolveCreatedProductId,
    resolveProductMutationErrorMessage,
} from '@/lib/business/publication';
import { resolvePlanLimitMutationMessage } from '@/lib/business/plan';
import { ApiDomainError } from '@/types/api/domain-error';
import type { Product, CreateProductResponse } from '@/types/product';
import type { ProductoUpdateData } from '@/hooks/useProductos';
import type { ProductSubmitOptions } from '@/components/modals/product-form/types';

interface ProductFormSubmitData {
    data: {
        pro_nom: string;
        pro_puntos_canje: number;
        pro_cantidad_disp: number;
        pro_tip_id: number;
        cat_tip_id: number;
        pro_tyc: string;
        pro_activo: number;
    };
    foto?: File;
}

export interface UseProductoTableFlowParams {
    createProducto: (data: FormData) => Promise<CreateProductResponse>;
    updateProducto: (id: number, data: ProductoUpdateData) => Promise<void>;
    deleteProducto: (id: number) => Promise<void>;
    refresh: () => Promise<void>;
}

/** Estado de modales, submit de formulario y flujo de publicación de `ProductoTable`. Mismo patrón que `useCuponTableFlow.ts`. */
export function useProductoTableFlow({
    createProducto,
    updateProducto,
    deleteProducto,
    refresh,
}: UseProductoTableFlowParams) {
    const { showToast } = useToast();
    const publishMutation = usePublishProduct();

    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isPublishDialogOpen, setIsPublishDialogOpen] = useState(false);
    const [selectedProducto, setSelectedProducto] = useState<Product | null>(null);
    const [publishTargetId, setPublishTargetId] = useState<number | null>(null);

    const handleCreate = useCallback(() => {
        logger.log('🆕 Iniciando creación de producto');
        setSelectedProducto(null);
        setIsFormModalOpen(true);
    }, []);

    const handleEdit = useCallback((producto: Product) => {
        logger.log('✏️ Iniciando edición de producto:', producto);
        setSelectedProducto(producto);
        setIsFormModalOpen(true);
    }, []);

    const handleDelete = useCallback((producto: Product) => {
        setSelectedProducto(producto);
        setIsDeleteDialogOpen(true);
    }, []);

    const handlePublishRequest = useCallback((producto: Product) => {
        setPublishTargetId(producto.pro_id);
        setSelectedProducto(producto);
        setIsPublishDialogOpen(true);
    }, []);

    const handlePublishError = useCallback(
        (publishError: unknown, options?: { partialDraft?: boolean }): never => {
            const planLimitMessage = resolvePlanLimitMutationMessage(
                publishError,
                'producto_publicar'
            );
            if (planLimitMessage) {
                showToast(
                    options?.partialDraft
                        ? PRODUCT_PUBLICATION_REASONS.draftSavedPublishFailed
                        : planLimitMessage,
                    'error'
                );
                throw publishError instanceof Error ? publishError : new Error(planLimitMessage);
            }

            if (publishError instanceof ApiDomainError && publishError.status === 400) {
                // Solo recovery: mutation puede haber dejado cache inconsistente.
                void refresh();
            }

            const message =
                publishError instanceof Error
                    ? publishError.message
                    : 'No se pudo enviar el producto a revisión';
            showToast(message, 'error');
            throw publishError instanceof Error ? publishError : new Error(message);
        },
        [refresh, showToast]
    );

    const handleConfirmPublish = async () => {
        const productId = publishTargetId ?? selectedProducto?.pro_id;
        if (!productId) return;
        const partialDraft = publishTargetId != null && !selectedProducto;
        try {
            await publishMutation.mutateAsync(productId);
            showToast(PRODUCT_PUBLICATION_REASONS.publishSuccess, 'success');
            setIsPublishDialogOpen(false);
            setIsFormModalOpen(false);
            setSelectedProducto(null);
            setPublishTargetId(null);
            // invalidatePublication en onSuccess ya refetcha productos / solicitudes
        } catch (publishError) {
            handlePublishError(publishError, { partialDraft });
        }
    };

    const handleFormSubmit = async (
        data: FormData | ProductFormSubmitData,
        options?: ProductSubmitOptions
    ) => {
        try {
            if (!selectedProducto) {
                const created = await createProducto(data as FormData);
                const intent = options?.intent ?? 'draft';

                if (intent === 'publish') {
                    const proId = resolveCreatedProductId(created);
                    if (!proId) {
                        showToast(
                            PRODUCT_PUBLICATION_REASONS.draftSavedPublishFromTable,
                            'info'
                        );
                        setIsFormModalOpen(false);
                        setSelectedProducto(null);
                        // createMutation ya invalidó ['productos']
                        return;
                    }

                    // Ya eligió "crear y enviar a revisión": publicar directo, sin confirmación extra.
                    setIsFormModalOpen(false);
                    setSelectedProducto(null);
                    setPublishTargetId(null);
                    try {
                        await publishMutation.mutateAsync(proId);
                        showToast(PRODUCT_PUBLICATION_REASONS.publishSuccess, 'success');
                    } catch (publishError) {
                        try {
                            handlePublishError(publishError, { partialDraft: true });
                        } catch {
                            // Ya se mostró toast; el producto quedó como borrador.
                        }
                    }
                    return;
                }
            } else {
                // PARA EDITAR: data tiene estructura { data: {...}, foto: ... }
                if (!isFormSubmitData(data)) {
                    throw new Error('Formato de datos inválido para edición');
                }

                logger.log('Updating product with object:', data);

                const d = data.data;
                // No usar !pro_puntos_canje: en productos no físicos el valor es 0 y es válido
                const puntosOk = d != null && typeof d.pro_puntos_canje === 'number' && !Number.isNaN(d.pro_puntos_canje);
                const cantOk =
                    d != null && typeof d.pro_cantidad_disp === 'number' && !Number.isNaN(d.pro_cantidad_disp);
                const tipOk = d != null && typeof d.pro_tip_id === 'number' && d.pro_tip_id >= 1;
                const catOk = d != null && typeof d.cat_tip_id === 'number' && d.cat_tip_id >= 1;
                const tycOk = d != null && d.pro_tyc !== undefined && d.pro_tyc !== null;
                if (
                    !d ||
                    !String(d.pro_nom ?? '').trim() ||
                    !puntosOk ||
                    !cantOk ||
                    !tipOk ||
                    !catOk ||
                    !tycOk
                ) {
                    throw new Error('Faltan campos obligatorios para la actualización');
                }

                const proActivo = data.data.pro_activo === 1 ? true : false;
                const updateData: ProductoUpdateData = {
                    data: {
                        pro_nom: data.data.pro_nom,
                        pro_puntos_canje: data.data.pro_puntos_canje,
                        pro_cantidad_disp: data.data.pro_cantidad_disp,
                        pro_tip_id: data.data.pro_tip_id,
                        cat_tip_id: data.data.cat_tip_id,
                        pro_tyc: data.data.pro_tyc,
                        pro_activo: proActivo,
                    },
                    foto: data.foto
                };

                await updateProducto(selectedProducto.pro_id, updateData);
            }

            setIsFormModalOpen(false);
            setSelectedProducto(null);
            logger.log('✅ Operación completada exitosamente');

        } catch (error) {
            logger.error('❌ Error en handleFormSubmit:', error);
            // Toast lo muestra el modal; no pintar ErrorMessage en la tabla.
            throw new Error(resolveProductMutationErrorMessage(error));
        }
    };

    const handleConfirmDelete = async () => {
        if (selectedProducto) {
            try {
                logger.log('🗑️ Eliminando producto:', selectedProducto.pro_id);
                await deleteProducto(selectedProducto.pro_id);
                setSelectedProducto(null);
                setIsDeleteDialogOpen(false);
                logger.log('✅ Producto eliminado exitosamente');
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Error al eliminar producto';
                logger.error('❌ Error eliminando producto:', errorMessage);
                showToast(errorMessage, 'error');
            }
        }
    };

    const handleCloseFormModal = useCallback(() => {
        logger.log('🚪 Cerrando modal');
        setIsFormModalOpen(false);
        setSelectedProducto(null);
    }, []);

    const handleCloseDeleteDialog = useCallback(() => {
        setIsDeleteDialogOpen(false);
        setSelectedProducto(null);
    }, []);

    const handleClosePublishDialog = useCallback(() => {
        setIsPublishDialogOpen(false);
        setPublishTargetId(null);
        setSelectedProducto((prev) => (isFormModalOpen ? prev : null));
    }, [isFormModalOpen]);

    const handleRefresh = async () => {
        try {
            await refresh();
            showToast(TABLE_REFRESH_SUCCESS_TOAST, 'success');
        } catch (error) {
            logger.error('Error al actualizar productos', error, { category: 'api' });
            showToast('Error al actualizar datos', 'error');
        }
    };

    return {
        isFormModalOpen,
        isDeleteDialogOpen,
        isPublishDialogOpen,
        selectedProducto,
        publishTargetId,
        publishMutation,
        handleCreate,
        handleEdit,
        handleDelete,
        handlePublishRequest,
        handleConfirmPublish,
        handleFormSubmit,
        handleConfirmDelete,
        handleCloseFormModal,
        handleCloseDeleteDialog,
        handleClosePublishDialog,
        handleRefresh,
    };
}
