"use client";
import React, { useState, useCallback } from 'react';
import { DataTable } from '../table/DataTable';
import { TableFilters, RefreshToolbarButton } from '../../components/table/TableFilters';
import { TABLE_REFRESH_SUCCESS_TOAST } from '@/components/table/tableRefreshConstants';
import Button from '../../components/ui/buttons/Button';
import { ConfirmDialog } from '../../components/modals/ConfirmDialog';
import { useProductos, UseProductosConfig, ProductoUpdateData } from '../../hooks/useProductos';
import { Product } from '../../types/product';
import { ProductoFormModalContainer } from '../modals/ProductFormModal';
import { createProductoColumns } from '../ProductColumns';
import ErrorMessage from '../ui/ErrorMessage';
import { useCategorias } from '@/hooks/useCategoria';
import { logger } from '@/utils/logger';
import { useToast } from '@/hooks/useToast';

interface ProductoTableProps extends UseProductosConfig {
    className?: string;
}

export const ProductoTable: React.FC<ProductoTableProps> = ({
    className,
    ...productosConfig
}) => {
    const {
        tableConfig,
        setPage,
        setPageSize,
        setSorting,
        setSearch,
        createProducto,
        updateProducto,
        deleteProducto,
        refresh,
        isCreating,
        isUpdating,
    } = useProductos({ mode: 'sucursal', ...productosConfig });

    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedProducto, setSelectedProducto] = useState<Product | null>(null);
    const [error, setError] = useState<string | null>(null);

    const { categorias } = useCategorias();
    const { showToast } = useToast();

    const handleCreate = () => {
        logger.log('🆕 Iniciando creación de producto');
        setSelectedProducto(null);
        setError(null);
        setIsFormModalOpen(true);
    };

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

    // Type guard para verificar si es FormSubmitData
    const isFormSubmitData = (data: FormData | FormSubmitData): data is FormSubmitData => {
        return 'data' in data && typeof data === 'object' && data !== null;
    };

    const handleFormSubmit = async (data: FormData | FormSubmitData) => {
        try {
            setError(null);

            if (!selectedProducto) {
                // Para crear, siempre es FormData
                await createProducto(data as FormData);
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

    const handleCloseFormModal = () => {
        logger.log('🚪 Cerrando modal');
        setIsFormModalOpen(false);
        setSelectedProducto(null);
        setError(null);
    };

    const handleCloseDeleteDialog = () => {
        setIsDeleteDialogOpen(false);
        setSelectedProducto(null);
    };

    const columns = React.useMemo(
        () => createProductoColumns(handleEdit, handleDelete, categorias),
        [handleEdit, handleDelete, categorias]
    );

    const handleRefresh = async () => {
        try {
            await refresh();
            showToast(TABLE_REFRESH_SUCCESS_TOAST, 'success');
        } catch {
            showToast('Error al actualizar datos', 'error');
        }
    };
    

    return (
        <div className={className}>
            {/* Encabezado con filtros */}
            <div className="bg-white rounded-t-lg border border-gray-200 border-b-0">
                <div className="p-4 sm:p-6 border-b border-gray-200">
                    <div className="space-y-2">
                        <h2 className="text-base sm:text-lg font-semibold text-[var(--violet)]">
                            Gestión de Productos
                        </h2>
                        <p className="hidden md:block text-sm text-[var(--violet-200)]">
                            Administra el catálogo de productos de tu sucursal
                        </p>
                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            <Button
                                onClick={handleCreate}
                                className="flex shrink-0 items-center justify-center px-3 sm:px-4"
                                aria-label="Nuevo producto"
                            >
                                <svg className="h-4 w-4 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                <span className="hidden sm:inline">Nuevo Producto</span>
                            </Button>
                            <RefreshToolbarButton onClick={handleRefresh} />
                        </div>
                    </div>
                </div>

                <TableFilters
                    searchValue={tableConfig.filters.search || ''}
                    onSearchChange={setSearch}
                    placeHolder="Buscar producto..."
                />
            </div>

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
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
                sorting={tableConfig.sorting}
                onSortingChange={setSorting}
                emptyMessage="No hay productos registrados en esta sucursal"
                className="rounded-t-none"
            />

            {/* Modal de formulario */}
            <ProductoFormModalContainer
                isOpen={isFormModalOpen}
                onClose={handleCloseFormModal}
                onSubmit={handleFormSubmit}
                producto={selectedProducto || undefined}
                isLoading={isCreating || isUpdating}
            />

            {/* Diálogo de confirmación para eliminar */}
            <ConfirmDialog
                isOpen={isDeleteDialogOpen}
                onClose={handleCloseDeleteDialog}
                onConfirm={handleConfirmDelete}
                title="Eliminar Producto"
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