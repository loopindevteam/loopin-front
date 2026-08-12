"use client";
import React from 'react';
import { DataTable } from '@/components/table/DataTable';
import { TABLE_EMPTY_ICONS } from '@/components/table/tableEmptyIcons';
import { useCupones } from '@/hooks/useCupones';
import type { UseCuponesConfig } from '@/hooks/useCupones';
import { Product } from '@/types/product';
import { createCuponColumns } from './CuponColumns';
import { CuponTableToolbar } from './CuponTableToolbar';
import { CuponTableModals } from './CuponTableModals';
import { CumpleanosConfigPanel } from './CumpleanosConfigPanel';
import { useCuponTableFlow } from './useCuponTableFlow';
import { useEncargadoCapabilities } from '@/hooks/auth/useEncargadoCapabilities';
import { usePlanLimitGate } from '@/hooks/business/usePlanLimitGate';
import { resolveCuponPlanLimitCode } from '@/lib/business/plan';
import { PlanInlineLimitAlerts, PlanLimitBanner } from '@/components/business/plan';
import { getEstadoLabel } from './cuponTableConstants';
import { useProductosSucursalQuery } from '@/hooks/useProductosSucursalQuery';
import { buildCumpleanosCodigosPublicos } from '@/lib/lists/unifyCupones';
import { useCumpleanosConfig } from '@/hooks/encargado/useCumpleanosConfig';
import { AlertCircle } from 'lucide-react';

interface CuponTableProps extends UseCuponesConfig {
    className?: string;
    productos?: Product[];
    loadingProductos?: boolean;
    initialPageSize?: number;
}

export const CuponTable: React.FC<CuponTableProps> = ({
    className,
    productos: _productos,
    loadingProductos = false,
    ...cuponesConfig
}) => {
    const {
        cuponesUnificados,
        error,
        tipoVista,
        setTipoVista,
        estadoPromocional,
        estadoPuntos,
        setEstadoPromocional,
        setEstadoPuntos,
        setEstadosFiltro,
        refreshAll,
        refreshPromocionales,
        refreshPuntos,
        tableConfig,
        setSearch,
        setLimite,
        goNext,
        goPrev,
        setSorting,
        createCuponPromocion,
        createCuponPuntos,
        updateCupon,
        updateEstadoCupon,
        recargarCupon,
        isCreating,
        isUpdating,
        isUpdatingEstado,
        isRecargando,
    } = useCupones(cuponesConfig as UseCuponesConfig);

    const { tableConfig: productosTable, allProductos } = useProductosSucursalQuery();
    const { canManageBusiness } = useEncargadoCapabilities();
    const cuponLimitCode = resolveCuponPlanLimitCode(tipoVista);
    const cuponLimitGate = usePlanLimitGate(cuponLimitCode);
    const { data: cumpleConfig } = useCumpleanosConfig();

    const cumpleanosCodigosPublicos = React.useMemo(
        () => buildCumpleanosCodigosPublicos(cumpleConfig ?? null),
        [cumpleConfig]
    );

    const flow = useCuponTableFlow({
        tipoVista,
        estadoPromocional,
        estadoPuntos,
        setEstadoPromocional,
        setEstadoPuntos,
        setEstadosFiltro,
        refreshAll,
        refreshPromocionales,
        refreshPuntos,
        createCuponPromocion,
        createCuponPuntos,
        updateCupon,
        updateEstadoCupon,
        recargarCupon,
        productosTableData: productosTable.data,
    });

    const columns = React.useMemo(
        () =>
            createCuponColumns(
                flow.handleEdit,
                flow.handleUpdateEstado,
                flow.handleDelete,
                canManageBusiness,
                canManageBusiness ? flow.handleOpenRecargar : undefined,
                cumpleanosCodigosPublicos
            ),
        [
            flow.handleEdit,
            flow.handleUpdateEstado,
            flow.handleDelete,
            flow.handleOpenRecargar,
            canManageBusiness,
            cumpleanosCodigosPublicos,
        ]
    );

    const estadoActual = flow.getEstadoActual();

    return (
        <div className={className}>
            <div className="mb-4 flex flex-wrap items-center gap-2 empty:hidden">
                <PlanLimitBanner limitGate={cuponLimitGate} />
                <PlanInlineLimitAlerts />
            </div>

            <CumpleanosConfigPanel
                className="mb-4"
                productos={allProductos ?? []}
                loadingProductos={productosTable.loading || loadingProductos}
            />

            <CuponTableToolbar
                tipoVista={tipoVista}
                setTipoVista={setTipoVista}
                cuponesUnificados={cuponesUnificados}
                estadoActual={estadoActual}
                estadoPromocional={estadoPromocional}
                estadoPuntos={estadoPuntos}
                onEstadoChange={flow.handleEstadoChange}
                onNuevoCupon={flow.handleNuevoCupon}
                onRefresh={flow.handleRefresh}
                isCreating={isCreating}
                canCreate={canManageBusiness && cuponLimitGate.canProceed}
                searchValue={tableConfig.filters.search || ''}
                onSearchChange={setSearch}
            />

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                    <div className="flex items-center">
                        <AlertCircle className="w-5 h-5 text-red-400 mr-2 shrink-0" aria-hidden />
                        <span className="text-red-800 text-sm font-medium">Error al cargar cupones:</span>
                    </div>
                    <p className="text-red-700 text-sm mt-1">{error}</p>
                </div>
            )}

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
                emptyMessage={
                    tableConfig.filters.search?.trim()
                        ? `No se encontraron cupones que coincidan con "${tableConfig.filters.search}"`
                        : tipoVista === 'todos'
                            ? `No hay cupones registrados con estado ${getEstadoLabel(estadoActual)}`
                            : `No hay cupones de tipo ${tipoVista} con estado ${getEstadoLabel(estadoActual)}`
                }
                emptyIcon={TABLE_EMPTY_ICONS.codigos}
                className="rounded-t-none"
            />

            <CuponTableModals
                currentModal={flow.currentModal}
                selectedProducto={flow.selectedProducto}
                productosParaPromocion={flow.productosParaPromocion}
                loadingProductos={loadingProductos}
                productosTableLoading={productosTable.loading}
                promocionProductosStepSubtitle={flow.promocionProductosStepSubtitle}
                promocionProductosEmptyHint={flow.promocionProductosEmptyHint}
                asyncUi={{
                    creating: isCreating,
                    updateEstadoOpen: flow.isUpdateEstadoModalOpen,
                    updatingEstado: isUpdatingEstado,
                    editOpen: flow.isEditModalOpen,
                    updating: isUpdating,
                    deleteDialogOpen: flow.isDeleteDialogOpen,
                    recargarOpen: flow.isRecargarModalOpen,
                    recargando: isRecargando,
                }}
                cuponToUpdateEstado={flow.cuponToUpdateEstado}
                cuponToEdit={flow.cuponToEdit}
                cuponToRecargar={flow.cuponToRecargar}
                selectedCupon={flow.selectedCupon}
                productosCatalogo={allProductos ?? productosTable.data}
                onCloseAllModals={flow.handleCloseAllModals}
                onSelectTipoCupon={flow.handleSelectTipoCupon}
                onBackFromProductosToStep1={flow.handleBackFromProductosToStep1}
                onSelectProducto={flow.handleSelectProducto}
                onBackToStep2={flow.handleBackToStep2}
                onSubmitPromocion={flow.handleSubmitPromocion}
                onBackToStep1={flow.handleBackToStep1}
                onSubmitPuntos={flow.handleSubmitPuntos}
                onCloseUpdateEstadoModal={flow.handleCloseUpdateEstadoModal}
                onConfirmUpdateEstado={flow.handleConfirmUpdateEstado}
                onCloseEditModal={flow.handleCloseEditModal}
                onConfirmEdit={flow.handleConfirmEdit}
                onCloseRecargarModal={flow.handleCloseRecargarModal}
                onConfirmRecargar={flow.handleConfirmRecargar}
                onCloseDeleteDialog={flow.handleCloseDeleteDialog}
                onConfirmDelete={flow.handleConfirmDelete}
                planUpgradePrompt={flow.planUpgradePrompt}
                onClosePlanUpgradeDialog={flow.handleClosePlanUpgradeDialog}
            />
        </div>
    );
};
