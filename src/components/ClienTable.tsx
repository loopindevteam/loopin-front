"use client";
import React, { useState, useCallback } from 'react';
import { DataTable } from './table/DataTable';
import { TableFilters, RefreshToolbarButton } from './table/TableFilters';
import { TABLE_REFRESH_SUCCESS_TOAST } from '@/components/table/tableRefreshConstants';
import { useClientes, UseClientesConfig } from '../hooks/useClientes';
import { createClienteColumns } from './ClientColumns';
import { HistorialTarjetaModal } from './modals/HistorialTarjetaModal';
import { ClienteCompleto } from '../types/clienteCompleto';
import toast from 'react-hot-toast';
import { useToast } from '@/hooks/useToast';

interface ClienteTableProps extends UseClientesConfig {
    className?: string;
}

export const ClienteTable: React.FC<ClienteTableProps> = ({
    className,
    ...clientesConfig
}) => {
    const [mostrarActivos, setMostrarActivos] = useState(true);
    const [selectedCliente, setSelectedCliente] = useState<ClienteCompleto | null>(null);
    const [isHistorialModalOpen, setIsHistorialModalOpen] = useState(false);
    
    const {
        tableConfig,
        setPage,
        setPageSize,
        setSorting,
        setSearch,
        refresh
    } = useClientes({ ...clientesConfig, activos: mostrarActivos });

    const { showToast } = useToast();

    // Handler para ver historial
    const handleViewHistorial = useCallback((cliente: ClienteCompleto) => {
        if (!cliente.tar_id) {
            toast.error('Este cliente no tiene tarjeta asociada');
            return;
        }
        setSelectedCliente(cliente);
        setIsHistorialModalOpen(true);
    }, []);

    // Crear columnas con callback para ver historial
    const columns = React.useMemo(
        () => createClienteColumns({ onViewHistorial: handleViewHistorial }),
        [handleViewHistorial]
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
                    <div className="mb-4 space-y-2">
                        <h2 className="text-base sm:text-lg font-semibold text-[var(--violet)]">
                            Gestión de Clientes
                        </h2>
                        <p className="hidden md:block text-sm text-[var(--violet-200)]">
                            Consulta la información de tus clientes {mostrarActivos ? 'activos' : 'inactivos'}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            <RefreshToolbarButton onClick={handleRefresh} />
                        </div>
                    </div>

                    {/* Filtros de estado de clientes */}
                    <div className="flex gap-2 overflow-x-auto pb-1">
                        <button
                            type="button"
                            onClick={() => setMostrarActivos(true)}
                            aria-pressed={mostrarActivos}
                            title="Clientes activos"
                            aria-label="Ver clientes activos"
                            className={`shrink-0 px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${mostrarActivos
                                ? 'bg-[var(--violet)] text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            <span aria-hidden>🟢</span>
                            <span className="hidden sm:inline"> Activos</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setMostrarActivos(false)}
                            aria-pressed={!mostrarActivos}
                            title="Clientes inactivos"
                            aria-label="Ver clientes inactivos"
                            className={`shrink-0 px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${!mostrarActivos
                                ? 'bg-[var(--violet)] text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            <span aria-hidden>🔴</span>
                            <span className="hidden sm:inline"> Inactivos</span>
                        </button>
                    </div>
                </div>

                <TableFilters
                    searchValue={tableConfig.filters.search || ''}
                    onSearchChange={setSearch}
                    placeHolder="Buscar cliente..."
                />
            </div>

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
                emptyMessage="No hay clientes registrados"
                className="rounded-t-none"
            />

            {/* Modal de Historial de Tarjeta */}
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