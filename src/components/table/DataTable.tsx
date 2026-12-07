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
import { ChevronDown } from 'lucide-react';
import { TablePagination } from './TablePagination';
import { cn } from '@/utils/utils';
import QueryErrorState from '../ui/QueryErrorState';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import type { CursorPaginationState } from '@/types/api/common.types';
import { PageRevealItem } from '@/components/ui/PageReveal';

/** TanStack: false | 'asc' | 'desc' → WAI-ARIA aria-sort del <th> (DESIGN.md §10.8 Table). */
function toAriaSort(sorted: false | 'asc' | 'desc'): 'ascending' | 'descending' | 'none' {
    if (sorted === 'asc') return 'ascending';
    if (sorted === 'desc') return 'descending';
    return 'none';
}

interface DataTableProps<TData> {
    columns: ColumnDef<TData>[];
    data: TData[];
    loading?: boolean;
    error?: string | null;
    /** Qué no se pudo cargar ("No pudimos cargar los cupones"). */
    errorTitle?: string;
    /** "Reintentar" del estado de error. */
    onRetry?: () => void;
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
    errorTitle = 'No pudimos cargar los datos',
    onRetry,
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
            <PageRevealItem>
                <QueryErrorState
                    title={errorTitle}
                    error={error}
                    onRetry={onRetry}
                    isRetrying={loading}
                />
            </PageRevealItem>
        );
    }

    return (
        <PageRevealItem
            className={cn(
                "overflow-hidden rounded-b-[var(--lp-radius-md)] border border-t-0 border-[var(--lp-color-border)] bg-[var(--lp-color-surface)]",
                className
            )}
        >
            <div className="overflow-x-auto">
            <table className="lp-table">
                <thead>
                    {headerGroups.map((headerGroup) => (
                        <tr key={headerGroup.id}>
                            {headerGroup.headers.map((header) => {
                                const canSort = header.column.getCanSort();
                                return (
                                    <th
                                        key={header.id}
                                        scope="col"
                                        aria-sort={canSort ? toAriaSort(header.column.getIsSorted()) : undefined}
                                    >
                                        {header.isPlaceholder ? null : canSort ? (
                                            <button
                                                type="button"
                                                className="lp-table__sort"
                                                onClick={header.column.getToggleSortingHandler()}
                                            >
                                                {flexRender(header.column.columnDef.header, header.getContext())}
                                                <ChevronDown className="lp-table__sort-icon" size={14} aria-hidden="true" />
                                            </button>
                                        ) : (
                                            flexRender(header.column.columnDef.header, header.getContext())
                                        )}
                                    </th>
                                );
                            })}
                        </tr>
                    ))}
                </thead>
                <tbody>
                    {loading ? (
                        <tr>
                            <td colSpan={columns.length} className="text-center">
                                <div className="flex items-center justify-center gap-2 py-8 text-[var(--lp-color-text-secondary)]">
                                    <SpinnerLoader color="text-[var(--lp-color-link)]" size="h-4 w-4 sm:h-5 sm:w-5" />
                                    <span className="text-sm">Cargando...</span>
                                </div>
                            </td>
                        </tr>
                    ) : rowModel.rows?.length ? (
                        rowModel.rows.map((row) => (
                            <tr key={row.id}>
                                {row.getVisibleCells().map((cell) => (
                                    <td key={cell.id} className="whitespace-nowrap">
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </td>
                                ))}
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td
                                colSpan={columns.length}
                                className="bg-[var(--lp-color-surface)] text-center"
                            >
                                <div className="flex flex-col items-center gap-2.5 px-4 py-12 text-[var(--lp-color-text-secondary)]">
                                    {emptyIcon ?? (
                                        <svg className="h-9 w-9 text-[var(--lp-color-icon-muted)] sm:h-10 sm:w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.25} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                                        </svg>
                                    )}
                                    <p className="text-sm font-medium text-[var(--lp-color-text)]">{emptyMessage}</p>
                                </div>
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
            </div>

            {pagination && (
                <div className="border-t border-[var(--lp-color-border)]">
                    <TablePagination
                        pagination={pagination}
                        onLimiteChange={onLimiteChange}
                        onNext={onNextPage}
                        onPrev={onPrevPage}
                    />
                </div>
            )}
        </PageRevealItem>
    );
}