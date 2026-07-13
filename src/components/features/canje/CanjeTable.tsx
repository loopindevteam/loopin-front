"use client";
import React from 'react';
import { DataTable } from '@/components/table/DataTable';
import { TABLE_EMPTY_ICONS } from '@/components/table/tableEmptyIcons';
import { useCanjes, UseCanjesConfig } from '@/hooks/useCanjes';
import { createCanjeColumns } from './CanjeColumn';
import { CanjeTableToolbar } from './CanjeTableToolbar';
import { CanjeTableOverlays } from './CanjeTableOverlays';
import { useCanjeTableFlow } from './useCanjeTableFlow';
import { getCanjeTipoVistaText } from './canjeTableConstants';

interface CanjeTableProps extends UseCanjesConfig {
    className?: string;
}

export const CanjeTable: React.FC<CanjeTableProps> = ({
    className,
    initialVista = 'encargado',
    ...canjesConfig
}) => {
    const {
        tableConfig,
        tipoVista,
        setTipoVista,
        estadisticas,
        setLimite,
        goNext,
        goPrev,
        setSorting,
        setSearch,
        setCategoria,
        refreshAll,
        validarCodigoCliente,
        validarCodigoPromocion,
        resetValidaciones,
        isValidando,
        datosValidacionCliente,
        datosValidacionPromocion,
        canjearCodigoCliente,
        canjearCodigoPromocion,
        isCanjeing,
        error: hookError,
    } = useCanjes({
        ...canjesConfig,
        initialVista,
        tipoVista: initialVista,
    });

    const flow = useCanjeTableFlow({
        validarCodigoCliente,
        validarCodigoPromocion,
        resetValidaciones,
        isValidando,
        datosValidacionCliente,
        datosValidacionPromocion,
        canjearCodigoCliente,
        canjearCodigoPromocion,
        isCanjeing,
        hookError,
        refreshAll,
    });

    const columns = React.useMemo(
        () => createCanjeColumns(flow.handleDelete, tipoVista),
        [flow.handleDelete, tipoVista]
    );

    return (
        <div className={className}>
            <CanjeTableToolbar
                tipoVista={tipoVista}
                setTipoVista={setTipoVista}
                estadisticas={estadisticas}
                onNuevoCanje={flow.handleNuevoCanje}
                onRefresh={flow.handleRefresh}
                isCanjeing={flow.isCanjeing}
                isValidando={flow.isValidando}
                searchValue={tableConfig.filters.search || ''}
                onSearchChange={setSearch}
                categoriaValue={
                    typeof tableConfig.filters.categoria === 'number'
                        ? tableConfig.filters.categoria
                        : null
                }
                onCategoriaChange={setCategoria}
                showCategoryFilter={tipoVista !== 'puntos'}
            />

            <CanjeTableOverlays
                hookError={flow.hookError}
                error={flow.error}
                onDismissError={() => flow.setError(null)}
                ui={{
                    validando: flow.isValidando,
                    paso1Open: flow.isPaso1Open,
                    paso2Open: flow.isPaso2Open,
                    deleteDialogOpen: flow.isDeleteDialogOpen,
                    canjeing: flow.isCanjeing,
                }}
                selectedCanje={flow.selectedCanje}
                validacionParaPaso2={flow.validacionParaPaso2}
                onClosePaso1={flow.handleClosePaso1}
                onPaso1Submit={flow.handlePaso1Submit}
                onClosePaso2={flow.handleClosePaso2}
                onPaso2Confirmar={flow.handlePaso2Confirmar}
                onCloseDeleteDialog={flow.handleCloseDeleteDialog}
                onConfirmDelete={flow.handleConfirmDelete}
            />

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
                        ? `No se encontraron canjes que coincidan con "${tableConfig.filters.search}"`
                        : `No hay canjes de tipo ${getCanjeTipoVistaText(tipoVista)} registrados`
                }
                emptyIcon={TABLE_EMPTY_ICONS.canjes}
                className="rounded-t-none"
            />
        </div>
    );
};
