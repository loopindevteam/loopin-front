import React, { useMemo } from 'react';
import {
    useReactTable,
    getCoreRowModel,
    getSortedRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    ColumnDef,
    flexRender,
    SortingState,
    ColumnFiltersState,
    VisibilityState,
    OnChangeFn,
} from '@tanstack/react-table';
import { TablePagination } from './TablePagination';
import { cn } from '@/utils/utils';
import ErrorMessage from '../ui/ErrorMessage';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import type { CursorPaginationState } from '@/types/api/common.types';

interface DataTableProps<TData> {
    columns: ColumnDef<TData>[];
    data: TData[];
    loading?: boolean;
    error?: string | null;
    pagination?: CursorPaginationState;
    onLimiteChange?: (limite: number) => void;
    onNextPage?: (siguienteCursor: number) => void;
    onPrevPage?: () => void;
    sorting?: { sortBy?: string; sortOrder?: 'asc' | 'desc' };
    onSortingChange?: (sorting: { sortBy?: string; sortOrder?: 'asc' | 'desc' }) => void;
    className?: string;
    emptyMessage?: string;
    emptyIcon?: React.ReactNode;
}

export function DataTable<TData>({
    columns,
    data,
    loading = false,
    error = null,
    pagination,
    onLimiteChange,
    onNextPage,
    onPrevPage,
    sorting,
    onSortingChange,
    className,
    emptyMessage = 'No hay datos disponibles',
    emptyIcon,
}: DataTableProps<TData>) {
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);

    const sortingState = useMemo<SortingState>(() => {
        if (sorting?.sortBy) {
            return [{
                id: sorting.sortBy,
                desc: sorting.sortOrder === 'desc',
            }];
        }
        return [];
    }, [sorting?.sortBy, sorting?.sortOrder]);

    const handleSortingChange: OnChangeFn<SortingState> = (updater) => {
        const next = typeof updater === 'function' ? updater(sortingState) : updater;
        if (onSortingChange) {
            if (next.length > 0) {
                const sort = next[0];
                onSortingChange({
                    sortBy: sort.id,
                    sortOrder: sort.desc ? 'desc' : 'asc',
                });
            } else {
                onSortingChange({});
            }
        }
    };

    const serverDriven = !!pagination;

    const table = useReactTable({
        data,
        columns,
        onSortingChange: handleSortingChange,
        onColumnFiltersChange: setColumnFilters,
        onColumnVisibilityChange: setColumnVisibility,
        getCoreRowModel: getCoreRowModel(),
        ...(serverDriven
            ? {}
            : {
                  getSortedRowModel: getSortedRowModel(),
                  getFilteredRowModel: getFilteredRowModel(),
                  getPaginationRowModel: getPaginationRowModel(),
              }),
        state: {
            sorting: sortingState,
            columnFilters,
            columnVisibility,
        },
        manualPagination: serverDriven,
        manualSorting: !!onSortingChange,
        manualFiltering: serverDriven,
    });

    const headerGroups = table.getHeaderGroups();
    const rowModel = table.getRowModel();

    if (error) {
        return (
            <ErrorMessage error={error} />
        );
    }

    return (
        <div className={cn("bg-white rounded-lg border border-gray-200 overflow-hidden", className)}>
            {/* Tabla */}
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                        {headerGroups.map((headerGroup) => (
                            <tr key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <th
                                        key={header.id}
                                        className="px-2 sm:px-3 py-1.5 sm:py-2 text-left text-[10px] sm:text-xs font-semibold text-gray-600 uppercase tracking-wider"
                                    >
                                        {header.isPlaceholder ? null : header.column.getCanSort() ? (
                                            <button
                                                type="button"
                                                className={cn(
                                                    "flex items-center space-x-1 bg-transparent border-0 p-0 text-left w-full",
                                                    "cursor-pointer select-none hover:text-gray-900"
                                                )}
                                                onClick={header.column.getToggleSortingHandler()}
                                            >
                                                <span className="truncate">
                                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                                </span>
                                                <span className="flex flex-col flex-shrink-0">
                                                    <svg
                                                        className={cn(
                                                            "w-2 h-2 sm:w-2.5 sm:h-2.5 -mb-0.5 sm:-mb-1",
                                                            header.column.getIsSorted() === 'asc' ? 'text-violet' : 'text-gray-300'
                                                        )}
                                                        fill="currentColor"
                                                        viewBox="0 0 20 20"
                                                    >
                                                        <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                                                    </svg>
                                                    <svg
                                                        className={cn(
                                                            "w-2 h-2 sm:w-2.5 sm:h-2.5 -mt-0.5 sm:-mt-1",
                                                            header.column.getIsSorted() === 'desc' ? 'text-violet' : 'text-gray-300'
                                                        )}
                                                        fill="currentColor"
                                                        viewBox="0 0 20 20"
                                                    >
                                                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                                    </svg>
                                                </span>
                                            </button>
                                        ) : (
                                            <span className="truncate">
                                                {flexRender(header.column.columnDef.header, header.getContext())}
                                            </span>
                                        )}
                                    </th>
                                ))}
                            </tr>
                        ))}
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {loading ? (
                            <tr>
                                <td colSpan={columns.length} className="px-2 sm:px-4 py-6 sm:py-10 text-center">
                                    <div className="flex items-center justify-center">
                                        <SpinnerLoader color="text-[var(--violet)]" size="h-4 w-4 sm:h-5 sm:w-5" />
                                        <span className="ml-2 text-[11px] sm:text-xs text-gray-600">Cargando...</span>
                                    </div>
                                </td>
                            </tr>
                        ) : rowModel.rows?.length ? (
                            rowModel.rows.map((row) => (
                                <tr
                                    key={row.id}
                                    className="hover:bg-gray-50 transition-colors"
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <td key={cell.id} className="px-2 sm:px-3 py-2 sm:py-2.5 whitespace-nowrap text-[11px] sm:text-xs font-medium text-gray-900">
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={columns.length} className="px-2 sm:px-4 py-6 sm:py-10 text-center">
                                    <div className="text-gray-600">
                                        {emptyIcon ?? (
                                            <svg className="w-8 h-8 sm:w-10 sm:h-10 mx-auto mb-2 sm:mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                                            </svg>
                                        )}
                                        <p className="text-[11px] sm:text-xs font-medium text-gray-600">{emptyMessage}</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Paginación */}
            {pagination && (
                <div className="border-t border-gray-200 bg-white-100">
                    <TablePagination
                        pagination={pagination}
                        onLimiteChange={onLimiteChange}
                        onNext={onNextPage}
                        onPrev={onPrevPage}
                    />
                </div>
            )}
        </div>
    );
}