"use client";

import React, { useMemo } from 'react';
import { ClipboardList, Coins, Loader2, Plus, Target } from 'lucide-react';
import { RefreshToolbarButton, ToolbarActionButton } from '@/components/table/TableFilters';
import { CategoryFilterSelect } from '@/components/table/CategoryFilterSelect';
import { TablePageShell } from '@/components/table/TablePageShell';
import { TableToolbarRow } from '@/components/table/TableToolbarRow';
import { TableSearchInput } from '@/components/table/TableSearchInput';
import { TableFilterField } from '@/components/table/TableFilterField';
import { TableViewTabs } from '@/components/table/TableViewTabs';
import { TOOLBAR_CONTROL_SELECT_CLASS } from '@/components/table/tableToolbarConstants';
import { Select } from '@/components/ui/inputs/Select';
import { CuponView, TipoCuponView } from '@/types/codigos';
import { ESTADO_SELECT_OPTIONS, EstadoLabel } from './cuponTableConstants';

interface CuponTableToolbarProps {
    tipoVista: TipoCuponView;
    setTipoVista: (vista: TipoCuponView) => void;
    cuponesUnificados: CuponView[];
    estadoActual: number;
    estadoPromocional: number;
    estadoPuntos: number;
    onEstadoChange: (nuevoEstado: string | number) => void;
    onNuevoCupon: () => void;
    onRefresh: () => void;
    isCreating: boolean;
    canCreate?: boolean;
    searchValue: string;
    onSearchChange: (value: string) => void;
    categoriaValue?: number | null;
    onCategoriaChange?: (value: number | null) => void;
}

export const CuponTableToolbar: React.FC<CuponTableToolbarProps> = ({
    tipoVista,
    setTipoVista,
    cuponesUnificados,
    estadoActual,
    estadoPromocional,
    estadoPuntos,
    onEstadoChange,
    onNuevoCupon,
    onRefresh,
    isCreating,
    canCreate = true,
    searchValue,
    onSearchChange,
    categoriaValue = null,
    onCategoriaChange,
}) => {
    const tabOptions = useMemo(
        () => [
            {
                value: 'todos' as TipoCuponView,
                label: 'Todos',
                icon: ClipboardList,
                title: 'Todos los cupones',
                count: cuponesUnificados.length,
            },
            {
                value: 'promocional' as TipoCuponView,
                label: 'Promocionales',
                icon: Target,
                title: 'Cupones promocionales',
                count: cuponesUnificados.filter((c) => c.tipo === 'promocional').length,
            },
            {
                value: 'puntos' as TipoCuponView,
                label: 'Puntos',
                icon: Coins,
                title: 'Cupones de puntos',
                count: cuponesUnificados.filter((c) => c.tipo === 'puntos').length,
            },
        ],
        [cuponesUnificados]
    );

    const showEstadoHint =
        tipoVista === 'todos' && estadoPromocional !== estadoPuntos;

    return (
        <TablePageShell
            title="Gestión de cupones"
            actions={
                <>
                    {canCreate ? (
                        <ToolbarActionButton
                            onClick={onNuevoCupon}
                            disabled={isCreating}
                            aria-busy={isCreating}
                            aria-label={isCreating ? 'Creando cupón' : 'Nuevo cupón'}
                        >
                            {isCreating ? (
                                <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden />
                            ) : (
                                <Plus className="h-4 w-4 shrink-0" aria-hidden />
                            )}
                            <span className="hidden sm:inline">
                                {isCreating ? 'Creando...' : 'Nuevo cupón'}
                            </span>
                        </ToolbarActionButton>
                    ) : null}
                    <RefreshToolbarButton onClick={onRefresh} />
                </>
            }
        >
            <TableToolbarRow
                filters={
                    <>
                        <TableFilterField>
                            <Select
                                variant="desktop"
                                compact
                                options={ESTADO_SELECT_OPTIONS}
                                value={estadoActual}
                                onCustomChange={onEstadoChange}
                                className={TOOLBAR_CONTROL_SELECT_CLASS}
                                aria-label="Filtrar por estado"
                            />
                        </TableFilterField>
                        <TableSearchInput
                            value={searchValue}
                            onChange={onSearchChange}
                        />
                        {onCategoriaChange ? (
                            <CategoryFilterSelect
                                value={categoriaValue}
                                onChange={onCategoriaChange}
                            />
                        ) : null}
                    </>
                }
                tabs={
                    <TableViewTabs
                        value={tipoVista}
                        onChange={setTipoVista}
                        options={tabOptions}
                    />
                }
                trailing={
                    showEstadoHint ? (
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500 w-full lg:w-auto">
                            <span className="inline-flex items-center gap-1">
                                Promo.: <EstadoLabel estado={estadoPromocional} />
                            </span>
                            <span className="hidden sm:inline text-gray-300">·</span>
                            <span className="inline-flex items-center gap-1">
                                Puntos: <EstadoLabel estado={estadoPuntos} />
                            </span>
                        </div>
                    ) : null
                }
            />
        </TablePageShell>
    );
};
