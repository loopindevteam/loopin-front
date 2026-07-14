"use client";
import React, { useState, useCallback } from 'react';
import { DataTable } from '@/components/table/DataTable';
import { TABLE_EMPTY_ICONS } from '@/components/table/tableEmptyIcons';
import { RefreshToolbarButton, ToolbarActionButton } from '@/components/table/TableFilters';
import { CategoryFilterSelect } from '@/components/table/CategoryFilterSelect';
import { TablePageShell } from '@/components/table/TablePageShell';
import { TableToolbarRow } from '@/components/table/TableToolbarRow';
import { TableSearchInput } from '@/components/table/TableSearchInput';
import { TABLE_REFRESH_SUCCESS_TOAST } from '@/components/table/tableRefreshConstants';
import { ConfirmDialog } from '@/components/modals/ConfirmDialog';
import { useProductos, UseProductosConfig, ProductoUpdateData } from '@/hooks/useProductos';
import { usePublishProduct } from '@/hooks/business/usePublication';
import { useEncargadoCapabilities } from '@/hooks/auth/useEncargadoCapabilities';
import { usePlanLimitGate } from '@/hooks/business/usePlanLimitGate';
import { PlanInlineLimitAlerts, PlanLimitBanner } from '@/components/business/plan';
import { Product } from '@/types/product';
import { ProductoFormModalContainer } from '@/components/modals/ProductFormModal';
import { createProductoColumns } from './ProductColumns';
import ErrorMessage from '@/components/ui/ErrorMessage';
import { useCategorias } from '@/hooks/useCategoria';
import { logger } from '@/utils/logger';
import { useToast } from '@/hooks/useToast';
import { isFormSubmitData } from '@/utils/imageUrl';
import {
    PRODUCT_PUBLICATION_REASONS,
    resolveCreatedProductId,
} from '@/lib/business/publication';
import {
    resolvePlanLimitMutationMessage,
} from '@/lib/business/plan';
import type { ProductSubmitOptions } from '@/components/modals/product-form/types';
import { ApiDomainError } from '@/types/api/domain-error';

interface ProductoTableProps extends UseProductosConfig {
    className?: string;
}

export const ProductoTable: React.FC<ProductoTableProps> = ({
    className,
    initialServerData,
    initialApiPage,
    initialListParams,
    ...productosConfig
}) => {
    const {
        tableConfig,
        setLimite,
        goNext,
        goPrev,
        setSorting,
        setSearch,
        setCategory,
        createProducto,
        updateProducto,
        deleteProducto,
        refresh,
        isCreating,
        isUpdating,
    } = useProductos({
        mode: 'sucursal',
        initialServerData,
        initialApiPage,
        initialListParams,
        ...productosConfig,
    });

    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isPublishDialogOpen, setIsPublishDialogOpen] = useState(false);
    const [selectedProducto, setSelectedProducto] = useState<Product | null>(null);
    const [publishTargetId, setPublishTargetId] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    const { categorias } = useCategorias();
    const { showToast } = useToast();
    const publishMutation = usePublishProduct();
    const { canManageBusiness, canManagePublication } = useEncargadoCapabilities();
    const productLimitGate = usePlanLimitGate('productos_publicados_max');

    const handleCreate = useCallback(() => {
        logger.log('🆕 Iniciando creación de producto');
        setSelectedProducto(null);
        setError(null);
        setIsFormModalOpen(true);
    }, []);

    const handleEdit = useCallback((producto: Product) => {
        logger.log('✏️ Iniciando edición de producto:', producto);
        setSelectedProducto(producto);
        setError(null);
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
            setError(null);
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

    interface FormSubmitData {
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

    const handleFormSubmit = async (
        data: FormData | FormSubmitData,
        options?: ProductSubmitOptions
    ) => {
        try {
            setError(null);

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

                    setPublishTargetId(proId);
                    setSelectedProducto(null);
                    setIsFormModalOpen(false);
                    setIsPublishDialogOpen(true);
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
            if (
                error instanceof ApiDomainError &&
                (error.code === 'CONFLICT' || error.status === 409)
            ) {
                const message =
                    'No se puede editar: el producto está en revisión o tiene una solicitud pendiente.';
                setError(message);
                showToast(message, 'error');
                throw error;
            }
            const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
            setError(errorMessage);
            throw error;
        }
    };

    const handleConfirmDelete = async () => {
        if (selectedProducto) {
            try {
                setError(null);
                logger.log('🗑️ Eliminando producto:', selectedProducto.pro_id);
                await deleteProducto(selectedProducto.pro_id);
                setSelectedProducto(null);
                setIsDeleteDialogOpen(false);
                logger.log('✅ Producto eliminado exitosamente');
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Error al eliminar producto';
                logger.error('❌ Error eliminando producto:', errorMessage);
                setError(errorMessage);
                showToast(errorMessage, 'error');
            }
        }
    };

    const handleCloseFormModal = useCallback(() => {
        logger.log('🚪 Cerrando modal');
        setIsFormModalOpen(false);
        setSelectedProducto(null);
        setError(null);
    }, []);

    const handleCloseDeleteDialog = useCallback(() => {
        setIsDeleteDialogOpen(false);
        setSelectedProducto(null);
    }, []);

    const columns = React.useMemo(
        () =>
            createProductoColumns(
                handleEdit,
                handleDelete,
                handlePublishRequest,
                categorias,
                {
                    canManageBusiness,
                    canManagePublication,
                    canProceedPlanLimit: productLimitGate.canProceed,
                }
            ),
        [
            handleEdit,
            handleDelete,
            handlePublishRequest,
            categorias,
            canManageBusiness,
            canManagePublication,
            productLimitGate.canProceed,
        ]
    );

    const handleRefresh = async () => {
        try {
            await refresh();
            showToast(TABLE_REFRESH_SUCCESS_TOAST, 'success');
        } catch (error) {
            logger.error('Error al actualizar productos', error, { category: 'api' });
            showToast('Error al actualizar datos', 'error');
        }
    };
    

    return (
        <div className={className}>
            <PlanLimitBanner limitGate={productLimitGate} />
            <PlanInlineLimitAlerts className="mb-4" />
            <TablePageShell
                title="Gestión de productos"
                actions={
                    <>
                        {canManageBusiness ? (
                            <ToolbarActionButton
                                onClick={handleCreate}
                                aria-label="Nuevo producto"
                                disabled={!productLimitGate.canProceed}
                            >
                                <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                <span className="hidden sm:inline">Nuevo producto</span>
                            </ToolbarActionButton>
                        ) : null}
                        <RefreshToolbarButton onClick={handleRefresh} />
                    </>
                }
            >
                <TableToolbarRow
                    filters={
                        <>
                            <TableSearchInput
                                value={tableConfig.filters.search || ''}
                                onChange={setSearch}
                                placeholder="Buscar producto..."
                            />
                            <CategoryFilterSelect
                                value={
                                    typeof tableConfig.filters.categoria === 'number'
                                        ? tableConfig.filters.categoria
                                        : null
                                }
                                onChange={setCategory}
                            />
                        </>
                    }
                />
            </TablePageShell>

            {/* Mensaje de error */}
            {error && (
                <ErrorMessage error={error} />
            )}

            {/* Tabla */}
            <DataTable
                columns={columns}
                data={tableConfig.data}
                loading={tableConfig.loading}
                error={tableConfig.error}
                pagination={tableConfig.pagination}
                onLimiteChange={setLimite}
                onNextPage={goNext}
                onPrevPage={goPrev}
                sorting={tableConfig.sorting}
                onSortingChange={setSorting}
                emptyMessage="No hay productos registrados en esta sucursal"
                emptyIcon={TABLE_EMPTY_ICONS.productos}
                className="rounded-t-none"
            />

            {/* Modal de formulario */}
            <ProductoFormModalContainer
                isOpen={isFormModalOpen}
                onClose={handleCloseFormModal}
                onSubmit={handleFormSubmit}
                onPublish={
                    selectedProducto
                        ? () => handlePublishRequest(selectedProducto)
                        : undefined
                }
                producto={selectedProducto || undefined}
                isLoading={isCreating || isUpdating}
                isPublishing={publishMutation.isPending}
            />

            <ConfirmDialog
                isOpen={isPublishDialogOpen}
                onClose={() => {
                    setIsPublishDialogOpen(false);
                    setPublishTargetId(null);
                    if (!isFormModalOpen) setSelectedProducto(null);
                }}
                onConfirm={handleConfirmPublish}
                title={PRODUCT_PUBLICATION_REASONS.publishConfirmTitle}
                message={PRODUCT_PUBLICATION_REASONS.publishConfirmMessage}
                confirmText="Enviar a revisión"
                cancelText="Cancelar"
                variant="info"
                suppressSuccessToast
            />

            {/* Diálogo de confirmación para eliminar */}
            <ConfirmDialog
                isOpen={isDeleteDialogOpen}
                onClose={handleCloseDeleteDialog}
                onConfirm={handleConfirmDelete}
                title="Eliminar producto"
                message={
                    selectedProducto
                        ? `¿Estás seguro de que deseas eliminar "${selectedProducto.pro_nom}"? Esta acción no se puede deshacer.`
                        : '¿Estás seguro de que deseas eliminar este producto?'
                }
                confirmText="Eliminar"
                cancelText="Cancelar"
                variant="danger"
            // isLoading={isDeleting}
            />
        </div>
    );
};