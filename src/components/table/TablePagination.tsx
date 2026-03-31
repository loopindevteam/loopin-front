import React from 'react';
import Button from '../ui/buttons/Button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface TablePaginationProps {
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
    onPageChange?: (page: number) => void;
    onPageSizeChange?: (size: number) => void;
}

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50] as const;

export const TablePagination: React.FC<TablePaginationProps> = ({
    pagination,
    onPageChange,
    onPageSizeChange
}) => {
    const { page, limit, total, totalPages } = pagination;

    const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
    const endItem = Math.min(page * limit, total);

    const goToPage = (newPage: number) => {
        if (onPageChange && newPage >= 1 && newPage <= totalPages) {
            onPageChange(newPage);
        }
    };

    const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        if (onPageSizeChange) {
            onPageSizeChange(Number(e.target.value));
        }
    };

    const getPageNumbers = () => {
        const pages: (number | string)[] = [];
        const maxVisible = 5;

        if (totalPages < 1) {
            return pages;
        }

        if (totalPages <= maxVisible) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else if (page <= 3) {
            for (let i = 1; i <= 4; i++) pages.push(i);
            pages.push('...');
            pages.push(totalPages);
        } else if (page >= totalPages - 2) {
            pages.push(1);
            pages.push('...');
            for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
        } else {
            pages.push(1);
            pages.push('...');
            for (let i = page - 1; i <= page + 1; i++) pages.push(i);
            pages.push('...');
            pages.push(totalPages);
        }

        return pages;
    };

    return (
        <div className="flex flex-row flex-wrap items-center justify-between gap-x-2 gap-y-2 px-2 sm:px-4 py-2 bg-white border-t border-gray-200">
            <div className="flex min-w-0 flex-1 items-center gap-2">
                {onPageSizeChange && (
                    <label className="flex items-center gap-1.5 whitespace-nowrap">
                        <select
                            value={limit}
                            onChange={handlePageSizeChange}
                            aria-label="Filas por página"
                            className="h-7 min-w-[2.75rem] rounded border border-gray-200 bg-white px-1.5 text-xs text-gray-700 shadow-sm focus:border-[var(--violet)] focus:outline-none focus:ring-1 focus:ring-[var(--violet)]"
                        >
                            {PAGE_SIZE_OPTIONS.map((n) => (
                                <option key={n} value={n}>
                                    {n}
                                </option>
                            ))}
                        </select>
                    </label>
                )}
                <span className="text-[10px] sm:text-xs text-gray-400 truncate">
                    {startItem}-{endItem} / {total}
                </span>
            </div>

            <div className="flex items-center gap-0.5 sm:gap-1">
                <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => goToPage(page - 1)}
                    disabled={page <= 1 || totalPages <= 1}
                    className="h-8 w-8 shrink-0 p-0"
                    aria-label="Página anterior"
                >
                    <ChevronLeft className="h-4 w-4" strokeWidth={2} />
                </Button>

                <div className="flex items-center gap-0.5">
                    {getPageNumbers().map((pageNum, index) => (
                        <React.Fragment key={index}>
                            {pageNum === '...' ? (
                                <span className="px-0.5 py-1 text-gray-400 text-[10px] sm:text-xs">…</span>
                            ) : (
                                <Button
                                    type="button"
                                    variant={pageNum === page ? 'primary' : 'secondary'}
                                    size="sm"
                                    onClick={() => goToPage(pageNum as number)}
                                    className="min-h-8 min-w-8 px-1.5 text-[10px] sm:text-xs"
                                >
                                    {pageNum}
                                </Button>
                            )}
                        </React.Fragment>
                    ))}
                </div>

                <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => goToPage(page + 1)}
                    disabled={page >= totalPages || totalPages <= 1}
                    className="h-8 w-8 shrink-0 p-0"
                    aria-label="Página siguiente"
                >
                    <ChevronRight className="h-4 w-4" strokeWidth={2} />
                </Button>
            </div>
        </div>
    );
};
