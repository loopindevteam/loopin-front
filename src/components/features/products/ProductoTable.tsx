"use client";
import React from 'react';
import { DataTable } from '@/components/table/DataTable';
import { TABLE_EMPTY_ICONS } from '@/components/table/tableEmptyIcons';
import { RefreshToolbarButton, ToolbarActionButton } from '@/components/table/TableFilters';
import { TablePageShell } from '@/components/table/TablePageShell';
import { TableToolbarRow } from '@/components/table/TableToolbarRow';
import { TableSearchInput } from '@/components/table/TableSearchInput';
import { ConfirmDialog } from '@/components/modals/ConfirmDialog';
import { useProductos, UseProductosConfig } from '@/hooks/useProductos';
import { useEncargadoCapabilities } from '@/hooks/auth/useEncargadoCapabilities';
import { usePlanLimitGate } from '@/hooks/business/usePlanLimitGate';
import { PlanInlineLimitAlerts, PlanLimitBanner } from '@/components/business/plan';
import { ProductoFormModalContainer } from '@/components/modals/ProductFormModal';
import { createProductoColumns } from './ProductColumns';
import { useCategorias } from '@/hooks/useCategoria';
import { useProductoTableFlow } from './useProductoTableFlow';
import { PRODUCT_PUBLICATION_REASONS } from '@/lib/business/publication';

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

    const { categorias } = useCategorias();
    const { canManageBusiness, canManagePublication } = useEncargadoCapabilities();
    const productLimitGate = usePlanLimitGate('productos_publicados_max');

    const flow = useProductoTableFlow({
        createProducto,
        updateProducto,
        deleteProducto,
        refresh,
    });

    const columns = React.useMemo(
        () =>
            createProductoColumns(
                flow.handleEdit,
                flow.handleDelete,
                flow.handlePublishRequest,
                categorias,
                {
                    canManageBusiness,
                    canManagePublication,
                    canProceedPlanLimit: productLimitGate.canProceed,
                }
            ),
        [
            flow.handleEdit,
            flow.handleDelete,
            flow.handlePublishRequest,
            categorias,
            canManageBusiness,
            canManagePublication,
            productLimitGate.canProceed,
        ]
    );

    return (
        <div className={className}>
            <div className="mb-4 flex flex-wrap items-center gap-2 empty:hidden">
                <PlanLimitBanner limitGate={productLimitGate} />
                <PlanInlineLimitAlerts />
            </div>
            <TablePageShell
                title="Gestión de productos"
                actions={
                    <>
                        {canManageBusiness ? (
                            <ToolbarActionButton
                                onClick={flow.handleCreate}
                                aria-label="Nuevo producto"
                                disabled={!productLimitGate.canProceed}
                            >
                                <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                <span className="hidden sm:inline">Nuevo producto</span>
                            </ToolbarActionButton>
                        ) : null}
                        <RefreshToolbarButton onClick={flow.handleRefresh} />
                    </>
                }
            >
                <TableToolbarRow
                    filters={
                        <TableSearchInput
                            value={tableConfig.filters.search || ''}
                            onChange={setSearch}
                            placeholder="Buscar producto..."
                        />
                    }
                />
            </TablePageShell>

            {/* Tabla */}
            <DataTable
                columns={columns}
                data={tableConfig.data}
                loading={tableConfig.loading}
                error={tableConfig.error}
                errorTitle="No pudimos cargar los productos"
                onRetry={() => void flow.handleRefresh()}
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
                isOpen={flow.isFormModalOpen}
                onClose={flow.handleCloseFormModal}
                onSubmit={flow.handleFormSubmit}
                onPublish={
                    flow.selectedProducto
                        ? () => flow.handlePublishRequest(flow.selectedProducto!)
                        : undefined
                }
                producto={flow.selectedProducto || undefined}
                isLoading={isCreating || isUpdating}
                isPublishing={flow.publishMutation.isPending}
            />

            <ConfirmDialog
                isOpen={flow.isPublishDialogOpen}
                onClose={flow.handleClosePublishDialog}
                onConfirm={flow.handleConfirmPublish}
                title={PRODUCT_PUBLICATION_REASONS.publishConfirmTitle}
                message={PRODUCT_PUBLICATION_REASONS.publishConfirmMessage}
                confirmText={PRODUCT_PUBLICATION_REASONS.sendToReview}
                cancelText="Cancelar"
                variant="info"
                suppressSuccessToast
            />

            {/* Diálogo de confirmación para eliminar */}
            <ConfirmDialog
                isOpen={flow.isDeleteDialogOpen}
                onClose={flow.handleCloseDeleteDialog}
                onConfirm={flow.handleConfirmDelete}
                title="Eliminar producto"
                message={
                    flow.selectedProducto
                        ? `¿Estás seguro de que deseas eliminar "${flow.selectedProducto.pro_nom}"? Esta acción no se puede deshacer.`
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
