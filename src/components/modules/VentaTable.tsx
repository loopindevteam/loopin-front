"use client";
import React, { useState, useCallback } from 'react';
import { DataTable } from '../table/DataTable';
import { TableFilters, RefreshToolbarButton } from '../table/TableFilters';
import { TABLE_REFRESH_SUCCESS_TOAST } from '@/components/table/tableRefreshConstants';
import Button from '../ui/buttons/Button';
import { useVentas, UseVentasConfig } from '../../hooks/useVentas';
import { CompraFormData } from '../../types/venta';
import { VentaFormModalContainer } from '../modals/VentaFormModal';
import { createCompraColumns } from '../VentaColumns';
import { useToast } from '@/hooks/useToast';
import { useRouter, useSearchParams } from 'next/navigation';
import { ConfirmDialog } from '../modals/ConfirmDialog';
import { logger } from '@/utils/logger';

interface VentaTableProps extends UseVentasConfig {
    className?: string;
}

export const VentaTable: React.FC<VentaTableProps> = ({
    className,
    ...ventasConfig
}) => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const {
        compras,
        loading,
        error: hookError,
        createVenta,
        anularVenta,
        refresh,
        isCreating,
        comprasTotales,
        setSearch,
        isRefreshing,
    } = useVentas(ventasConfig);
    const { showToast } = useToast();

    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isAnularDialogOpen, setIsAnularDialogOpen] = useState(false);
    const [compraAAnular, setCompraAAnular] = useState<number | null>(null);
    const [searchValue, setSearchValue] = useState('');

    const handleCreate = () => {
        setIsFormModalOpen(true);
    };

    const handleFormSubmit = async (data: CompraFormData) => {
        try {
            const result = await createVenta(data);
            setIsFormModalOpen(false);

            // Toast de éxito con delay para que aparezca después del modal
            showToast(
                result.mensaje || 'Compra registrada correctamente',
                'success',
                400
            );

            return result;
        } catch (error: unknown) {
            // Toast de error
            let errorMessage = 'Error al registrar la compra';

            if (error && typeof error === 'object') {
                const err = error as { detail?: string; data?: { detail?: string }; message?: string };
                if (err.detail) {
                    errorMessage = err.detail;
                } else if (err.data?.detail) {
                    errorMessage = err.data.detail;
                } else if (err.message) {
                    errorMessage = err.message;
                }
            }

            showToast(errorMessage, 'error', 200);
            throw error;
        }
    };

    const handleCloseFormModal = () => {
        setIsFormModalOpen(false);
    };

    const handleRefresh = async () => {
        try {
            await refresh();
            showToast(TABLE_REFRESH_SUCCESS_TOAST, 'success', 100);
        } catch {
            showToast('Error al actualizar datos', 'error', 100);
        }
    };

    const handleAnularClick = useCallback((idCompra: number) => {
        logger.log('🔴 [VentaTable] handleAnularClick - ID recibido:', idCompra);
        setCompraAAnular(idCompra);
        setIsAnularDialogOpen(true);
        logger.log('🔴 [VentaTable] Dialog abierto, compraAAnular:', idCompra);
    }, []);

    const handleCloseAnularDialog = useCallback(() => {
        setIsAnularDialogOpen(false);
        setCompraAAnular(null);
    }, []);

    const handleConfirmarAnulacion = useCallback(async () => {
        logger.log('🔴 [VentaTable] handleConfirmarAnulacion - Iniciando anulación');
        logger.log('🔴 [VentaTable] compraAAnular:', compraAAnular);
        
        if (!compraAAnular) {
            logger.error('❌ [VentaTable] No hay compra para anular');
            return;
        }

        try {
            logger.log('🔴 [VentaTable] Llamando a anularVenta con ID:', compraAAnular);
            const result = await anularVenta(compraAAnular);
            logger.log('✅ [VentaTable] Anulación exitosa, resultado:', result);
            
            setIsAnularDialogOpen(false);
            setCompraAAnular(null);

            showToast(
                result.mensaje || 'Compra anulada correctamente',
                'success',
                400
            );
        } catch (error: unknown) {
            logger.error('❌ [VentaTable] Error al anular compra:', error);
            let errorMessage = 'Error al anular la compra';

            if (error && typeof error === 'object') {
                const err = error as { detail?: string; data?: { detail?: string }; message?: string };
                if (err.detail) {
                    errorMessage = err.detail;
                } else if (err.data?.detail) {
                    errorMessage = err.data.detail;
                } else if (err.message) {
                    errorMessage = err.message;
                }
            }

            logger.error('❌ [VentaTable] Mensaje de error:', errorMessage);
            showToast(errorMessage, 'error', 200);
            throw error; // Re-lanzar para que el modal no se cierre
        }
    }, [compraAAnular, anularVenta, showToast]);

    const columns = React.useMemo(
        () => createCompraColumns({ onAnular: handleAnularClick }),
        [handleAnularClick]
    );

    React.useEffect(() => {
        const shouldOpenModal = searchParams.get('modal') === 'nueva-venta';
        if (shouldOpenModal) {
            setIsFormModalOpen(true);

            router.replace('/res/ventas');
        }
    }, [searchParams, router]);

    // Error del hook solamente
    const displayError = hookError;

    return (
        <div className={className}>
            {/* Encabezado */}
            <div className="bg-white rounded-t-lg border border-gray-200 border-b-0">
                <div className="p-4 sm:p-6 border-b border-gray-200">
                    <div className="space-y-2">
                        <h2 className="text-base sm:text-lg font-semibold text-[var(--violet)]">
                            Historial de ventas
                        </h2>
                        <p className="hidden md:block text-sm text-[var(--violet-200)]">
                            Administra las ventas y otorgamiento de puntos
                            {comprasTotales > 0 && (
                                <span className="ml-2 text-[var(--violet)]">
                                    ({comprasTotales} compras registradas)
                                </span>
                            )}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            <Button
                                onClick={handleCreate}
                                className="flex shrink-0 items-center justify-center px-3 sm:px-4"
                                aria-label="Registrar venta"
                            >
                                <svg className="h-4 w-4 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                <span className="hidden sm:inline">Registrar venta</span>
                            </Button>
                            <RefreshToolbarButton onClick={() => void handleRefresh()} />
                        </div>
                    </div>
                </div>

                <TableFilters
                    searchValue={searchValue}
                    onSearchChange={(value) => {
                        setSearchValue(value);
                        setSearch(value);
                    }}
                    placeHolder="Buscar por ticket o monto..."
                />
            </div>

            {/* Mensaje de error */}
            {displayError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-red-800">{displayError}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Tabla */}
            <DataTable
                columns={columns}
                data={compras}
                loading={loading || isRefreshing}
                error={hookError}
                pagination={{
                    page: 1,
                    limit: compras.length,
                    total: comprasTotales,
                    totalPages: 1
                }}
                onPageChange={() => { }} // Sin paginación por ahora
                onPageSizeChange={() => { }} // Sin paginación por ahora
                sorting={{}}
                onSortingChange={() => { }} // Sin sorting por ahora
                emptyMessage="No hay compras registradas"
                className="rounded-t-none"
            />

            {/* Modal de formulario */}
            <VentaFormModalContainer
                isOpen={isFormModalOpen}
                onClose={handleCloseFormModal}
                onSubmit={handleFormSubmit}
                isLoading={isCreating}
            />

            {/* Diálogo de confirmación para anular compra */}
            <ConfirmDialog
                isOpen={isAnularDialogOpen}
                onClose={handleCloseAnularDialog}
                onConfirm={handleConfirmarAnulacion}
                title="Anular Compra"
                message="¿Estás seguro de que deseas anular esta compra? Esta acción no se puede deshacer. La compra será marcada como anulada y no podrá ser revertida."
                confirmText="Anular"
                cancelText="Cancelar"
                variant="danger"
            />

        </div>
    );
};