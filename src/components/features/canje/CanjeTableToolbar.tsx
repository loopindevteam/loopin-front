"use client";

import React, { useMemo } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { RefreshToolbarButton, ToolbarActionButton } from '@/components/table/TableFilters';
import { CategoryFilterSelect } from '@/components/table/CategoryFilterSelect';
import { TablePageShell } from '@/components/table/TablePageShell';
import { TableToolbarRow } from '@/components/table/TableToolbarRow';
import { TableSearchInput } from '@/components/table/TableSearchInput';
import { TableViewTabs } from '@/components/table/TableViewTabs';
import { TableStatChips } from '@/components/table/TableStatChips';
import { TipoHistorialCanje } from '@/types/canje';
import { TIPO_VISTA_OPTIONS } from './canjeTableConstants';

interface CanjeEstadisticas {
    totalCanjes: number;
    canjesEncargado: number;
    canjesPromocion: number;
    canjesPuntos: number;
    [key: string]: number;
}

interface CanjeTableToolbarProps {
    tipoVista: TipoHistorialCanje;
    setTipoVista: (vista: TipoHistorialCanje) => void;
    estadisticas: CanjeEstadisticas;
    onNuevoCanje: () => void;
    onRefresh: () => void;
    isCanjeing: boolean;
    isValidando: boolean;
    searchValue: string;
    onSearchChange: (value: string) => void;
    categoriaValue?: number | null;
    onCategoriaChange?: (value: number | null) => void;
    showCategoryFilter?: boolean;
}

export const CanjeTableToolbar: React.FC<CanjeTableToolbarProps> = ({
    tipoVista,
    setTipoVista,
    estadisticas,
    onNuevoCanje,
    onRefresh,
    isCanjeing,
    isValidando,
    searchValue,
    onSearchChange,
    categoriaValue = null,
    onCategoriaChange,
    showCategoryFilter = true,
}) => {
    const isBusy = isCanjeing || isValidando;

    const tabOptions = useMemo(
        () =>
            TIPO_VISTA_OPTIONS.map((option) => {
                const countKey = `canjes${option.value.charAt(0).toUpperCase()}${option.value.slice(1)}` as keyof CanjeEstadisticas;
                return {
                    value: option.value,
                    label: option.label,
                    icon: option.Icon,
                    title: option.description,
                    count: estadisticas[countKey] ?? 0,
                };
            }),
        [estadisticas]
    );

    const statItems = useMemo(
        () => [
            { label: 'Total', value: estadisticas.totalCanjes },
            { label: 'Encargado', shortLabel: 'Enc.', value: estadisticas.canjesEncargado },
            { label: 'Promocionales', shortLabel: 'Promo.', value: estadisticas.canjesPromocion },
            { label: 'Puntos', value: estadisticas.canjesPuntos },
        ],
        [estadisticas]
    );

    return (
        <TablePageShell
            title="Gestión de canjes"
            actions={
                <>
                    <ToolbarActionButton
                        onClick={onNuevoCanje}
                        disabled={isBusy}
                        aria-busy={isBusy}
                        aria-label={
                            isCanjeing ? 'Procesando canje' : isValidando ? 'Validando' : 'Nuevo canje'
                        }
                    >
                        {isBusy ? (
                            <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden />
                        ) : (
                            <Plus className="h-4 w-4 shrink-0" aria-hidden />
                        )}
                        <span className="hidden sm:inline">
                            {isCanjeing ? 'Canjeando...' : isValidando ? 'Validando...' : 'Nuevo canje'}
                        </span>
                    </ToolbarActionButton>
                    <RefreshToolbarButton onClick={onRefresh} />
                </>
            }
        >
            <TableToolbarRow
                filters={
                    <>
                        <TableSearchInput
                            value={searchValue}
                            onChange={onSearchChange}
                        />
                        {showCategoryFilter && onCategoriaChange ? (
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
                stats={<TableStatChips items={statItems} />}
            />
        </TablePageShell>
    );
};
