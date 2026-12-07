"use client";
import React, { useState, useCallback, useMemo } from 'react';
import { Power, PowerOff } from 'lucide-react';
import { DataTable } from '@/components/table/DataTable';
import { TABLE_EMPTY_ICONS } from '@/components/table/tableEmptyIcons';
import { RefreshToolbarButton } from '@/components/table/TableFilters';
import {
    TABLE_REFRESH_ERROR_FALLBACK,
    TABLE_REFRESH_SUCCESS_TOAST,
} from '@/components/table/tableRefreshConstants';
import { notifyError } from '@/lib/ui/notifyError';
import { TablePageShell } from '@/components/table/TablePageShell';
import { TableToolbarRow } from '@/components/table/TableToolbarRow';
import { TableSearchInput } from '@/components/table/TableSearchInput';
import { TableViewTabs } from '@/components/table/TableViewTabs';
import { useClientes, UseClientesConfig } from '@/hooks/useClientes';
import { createClienteColumns } from './ClientColumns';
import { HistorialTarjetaModal } from '@/components/modals/HistorialTarjetaModal';
import { ClienteCompleto } from '@/types/clienteCompleto';
import toast from 'react-hot-toast';
import { useToast } from '@/hooks/useToast';

interface ClienteTableProps extends UseClientesConfig {
    className?: string;
}

export const ClienteTable: React.FC<ClienteTableProps> = ({
    className,
    activos: activosProp,
    ...clientesConfig
}) => {
    const [selectedCliente, setSelectedCliente] = useState<ClienteCompleto | null>(null);
    const [isHistorialModalOpen, setIsHistorialModalOpen] = useState(false);

    const {
        tableConfig,
        setLimite,
        goNext,
        goPrev,
        setSorting,
        setSearch,
        refresh,
        activos,
        setActivos,
    } = useClientes({
        ...clientesConfig,
        activos: activosProp ?? clientesConfig.activosInicial ?? true,
        activosInicial: activosProp ?? clientesConfig.activosInicial,
    });

    const mostrarActivos = activos;
    const { showToast } = useToast();

    const handleViewHistorial = useCallback((cliente: ClienteCompleto) => {
        if (!cliente.tar_id) {
            toast.error('Este cliente no tiene tarjeta asociada');
            return;
        }
        setSelectedCliente(cliente);
        setIsHistorialModalOpen(true);
    }, []);

    const columns = React.useMemo(
        () => createClienteColumns({ onViewHistorial: handleViewHistorial }),
        [handleViewHistorial]
    );

    const handleRefresh = async () => {
        try {
            await refresh();
            showToast(TABLE_REFRESH_SUCCESS_TOAST, 'success');
        } catch (error) {
            notifyError(error, TABLE_REFRESH_ERROR_FALLBACK);
        }
    };

    const tabOptions = useMemo(
        () => [
            {
                value: 'activos' as const,
                label: 'Activos',
                icon: Power,
                title: 'Clientes activos',
                iconClassName: mostrarActivos ? 'text-white' : 'text-green-500',
            },
            {
                value: 'inactivos' as const,
                label: 'Inactivos',
                icon: PowerOff,
                title: 'Clientes inactivos',
                iconClassName: !mostrarActivos ? 'text-white' : 'text-red-500',
            },
        ],
        [mostrarActivos]
    );

    const vistaActual = mostrarActivos ? 'activos' : 'inactivos';

    return (
        <div className={className}>
            <TablePageShell
                title="Gestión de clientes"
                actions={<RefreshToolbarButton onClick={handleRefresh} />}
            >
                <TableToolbarRow
                    filters={
                        <TableSearchInput
                            value={tableConfig.filters.search || ''}
                            onChange={setSearch}
                            label="Buscar cliente"
                            placeholder="Buscar cliente..."
                        />
                    }
                    tabs={
                        <TableViewTabs
                            value={vistaActual}
                            onChange={(v) => setActivos(v === 'activos')}
                            options={tabOptions}
                            showCountOnAll={false}
                        />
                    }
                />
            </TablePageShell>

            <DataTable
                columns={columns}
                data={tableConfig.data}
                loading={tableConfig.loading}
                error={tableConfig.error}
                errorTitle="No pudimos cargar los clientes"
                onRetry={() => void handleRefresh()}
                pagination={tableConfig.pagination}
                onLimiteChange={setLimite}
                onNextPage={goNext}
                onPrevPage={goPrev}
                sorting={tableConfig.sorting}
                onSortingChange={setSorting}
                emptyMessage="No hay clientes registrados"
                emptyIcon={TABLE_EMPTY_ICONS.clientes}
                className="rounded-t-none"
            />

            <HistorialTarjetaModal
                isOpen={isHistorialModalOpen}
                onClose={() => {
                    setIsHistorialModalOpen(false);
                    setSelectedCliente(null);
                }}
                cliente={selectedCliente}
            />
        </div>
    );
};
