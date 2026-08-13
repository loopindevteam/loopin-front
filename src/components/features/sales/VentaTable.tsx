"use client";
import React, { useState, useCallback, useRef } from 'react';
import { DataTable } from '@/components/table/DataTable';
import { TABLE_EMPTY_ICONS } from '@/components/table/tableEmptyIcons';
import { RefreshToolbarButton, ToolbarActionButton } from '@/components/table/TableFilters';
import { TablePageShell } from '@/components/table/TablePageShell';
import { TableToolbarRow } from '@/components/table/TableToolbarRow';
import { TableSearchInput } from '@/components/table/TableSearchInput';
import { TableStatChips } from '@/components/table/TableStatChips';
import { TABLE_REFRESH_SUCCESS_TOAST } from '@/components/table/tableRefreshConstants';
import { useVentas, UseVentasConfig } from '@/hooks/useVentas';
import { CompraFormData } from '@/types/venta';
import { VentaFormModalContainer } from '@/components/modals/VentaFormModal';
import { createCompraColumns } from './VentaColumns';
import { useToast } from '@/hooks/useToast';
import { resolvePlanLimitMutationMessage } from '@/lib/business/plan';
import { usePlanLimitGate } from '@/hooks/business/usePlanLimitGate';
import { PlanInlineLimitAlerts, PlanLimitBanner } from '@/components/business/plan';
import { useRouter, useSearchParams } from 'next/navigation';
import { ConfirmDialog } from '@/components/modals/ConfirmDialog';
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
        tableConfig,
        error: hookError,
        createVenta,
        anularVenta,
        refresh,
        isCreating,
        comprasTotales,
        setSearch,
        setLimite,
        goNext,
        goPrev,
        setSorting,
    } = useVentas(ventasConfig);
    const { showToast } = useToast();
    const ventaLimitGate = usePlanLimitGate('compras_mes_max');

    const [isAnularDialogOpen, setIsAnularDialogOpen] = useState(false);
    const compraAAnularRef = useRef<number | null>(null);
    const isFormModalOpen = searchParams.get('modal') === 'nueva-venta';

    const handleCreate = useCallback(() => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('modal', 'nueva-venta');
        router.replace(`/res/ventas?${params.toString()}`, { scroll: false });
    }, [router, searchParams]);

    const handleFormSubmit = async (data: CompraFormData) => {
        try {
            const result = await createVenta(data);

            // El modal cierra el flujo (form + confirmación); no cerrar acá
            // para evitar que el confirm quede abierto solo.
            showToast(
                result.mensaje || 'Venta registrada correctamente',
                'success',
                400
            );

            return result;
        } catch (error: unknown) {
            const planLimitMessage = resolvePlanLimitMutationMessage(error, 'venta');
            if (planLimitMessage) {
                showToast(planLimitMessage, 'error', 200);
                throw error;
            }

            let errorMessage = 'Error al registrar la venta';

            if (error && typeof error === 'object') {
                const err = error as {
                    code?: string;
                    detail?: string;
                    data?: { detail?: string };
                    message?: string;
                };
                if (err.code === 'CARD_INACTIVE') {
                    errorMessage =
                        'La tarjeta del cliente está inactiva en esta sucursal.';
                } else if (err.code === 'USER_INACTIVE') {
                    errorMessage = 'El cliente fue dado de baja.';
                } else if (err.detail) {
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

    const handleCloseFormModal = useCallback(() => {
        const params = new URLSearchParams(searchParams.toString());
        params.delete('modal');
        const qs = params.toString();
        router.replace(qs ? `/res/ventas?${qs}` : '/res/ventas', { scroll: false });
    }, [router, searchParams]);

    const handleRefresh = async () => {
        try {
            await refresh();
            showToast(TABLE_REFRESH_SUCCESS_TOAST, 'success', 100);
        } catch (error) {
            logger.error('Error al actualizar ventas', error, { category: 'api' });
            showToast('Error al actualizar datos', 'error', 100);
        }
    };

    const handleAnularClick = useCallback((idCompra: number) => {
        compraAAnularRef.current = idCompra;
        setIsAnularDialogOpen(true);
    }, []);

    const handleCloseAnularDialog = useCallback(() => {
        setIsAnularDialogOpen(false);
        compraAAnularRef.current = null;
    }, []);

    const handleConfirmarAnulacion = useCallback(async () => {
        const compraAAnular = compraAAnularRef.current;
        if (!compraAAnular) {
            logger.error('No hay compra para anular', undefined, { category: 'api' });
            return;
        }

        try {
            const result = await anularVenta(compraAAnular);
            
            setIsAnularDialogOpen(false);
            compraAAnularRef.current = null;

            showToast(
                result.mensaje || 'Venta anulada correctamente',
                'success',
                400
            );
        } catch (error: unknown) {
            let errorMessage = 'Error al anular la venta';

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

            logger.error('Error al anular compra', error, { category: 'api', errorMessage });
            showToast(errorMessage, 'error', 200);
            throw error;
        }
    }, [anularVenta, showToast]);

    const columns = React.useMemo(
        () => createCompraColumns({ onAnular: handleAnularClick }),
        [handleAnularClick]
    );

    // Error del hook solamente
    const displayError = hookError;

    return (
        <div className={className}>
            <div className="mb-4 flex flex-wrap items-center gap-2 empty:hidden">
                <PlanLimitBanner limitGate={ventaLimitGate} />
                <PlanInlineLimitAlerts />
            </div>
            <TablePageShell
                title="Historial de ventas"
                actions={
                    <>
                        <ToolbarActionButton
                            onClick={handleCreate}
                            aria-label="Registrar venta"
                            disabled={!ventaLimitGate.canProceed}
                        >
                            <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            <span className="hidden sm:inline">Registrar venta</span>
                        </ToolbarActionButton>
                        <RefreshToolbarButton onClick={() => void handleRefresh()} />
                    </>
                }
            >
                <TableToolbarRow
                    filters={
                        <TableSearchInput
                            value={tableConfig.filters.search || ''}
                            onChange={setSearch}
                            placeholder="Buscar por ticket o monto..."
                        />
                    }
                    stats={
                        comprasTotales > 0 ? (
                            <TableStatChips
                                items={[{ label: 'Ventas', value: comprasTotales }]}
                            />
                        ) : null
                    }
                />
            </TablePageShell>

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
                data={tableConfig.data}
                loading={tableConfig.loading}
                error={hookError}
                pagination={tableConfig.pagination}
                onLimiteChange={setLimite}
                onNextPage={goNext}
                onPrevPage={goPrev}
                sorting={tableConfig.sorting}
                onSortingChange={setSorting}
                emptyMessage="No hay ventas registradas"
                emptyIcon={TABLE_EMPTY_ICONS.ventas}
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
                title="Anular venta"
                message="¿Estás seguro de que deseas anular esta venta? Esta acción no se puede deshacer. La venta será marcada como anulada y no podrá ser revertida."
                confirmText="Anular"
                cancelText="Cancelar"
                variant="danger"
            />

        </div>
    );
};