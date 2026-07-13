import React from 'react';
import Button from '../ui/buttons/Button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { CursorPaginationState } from '@/types/api/common.types';

interface TablePaginationProps {
    pagination: CursorPaginationState;
    onLimiteChange?: (limite: number) => void;
    onNext?: (siguienteCursor: number) => void;
    onPrev?: () => void;
}

const LIMITE_OPTIONS = [5, 10, 20, 50] as const;

export const TablePagination: React.FC<TablePaginationProps> = ({
    pagination,
    onLimiteChange,
    onNext,
    onPrev,
}) => {
    const { limite, hay_mas, siguiente_cursor, canGoBack, count, total } =
        pagination;

    const handleLimiteChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        if (onLimiteChange) {
            onLimiteChange(Number(e.target.value));
        }
    };

    const label =
        total != null
            ? `${count} de ${total}`
            : count > 0
              ? `${count} resultado${count === 1 ? '' : 's'}`
              : 'Sin resultados';

    return (
        <div className="flex flex-row flex-wrap items-center justify-between gap-x-2 gap-y-2 px-2 sm:px-4 py-2 bg-white border-t border-gray-200">
            <div className="flex min-w-0 flex-1 items-center gap-2">
                {onLimiteChange && (
                    <label className="flex items-center gap-1.5 whitespace-nowrap">
                        <select
                            value={limite}
                            onChange={handleLimiteChange}
                            aria-label="Filas por página"
                            className="h-7 min-w-[2.75rem] rounded border border-gray-200 bg-white px-1.5 text-xs text-gray-700 shadow-sm focus:border-[var(--violet)] focus:outline-none focus:ring-1 focus:ring-[var(--violet)]"
                        >
                            {LIMITE_OPTIONS.map((n) => (
                                <option key={n} value={n}>
                                    {n}
                                </option>
                            ))}
                        </select>
                    </label>
                )}
                <span className="text-[10px] sm:text-xs text-gray-400 truncate">
                    {label}
                </span>
            </div>

            <div className="flex items-center gap-1">
                <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => onPrev?.()}
                    disabled={!canGoBack || !onPrev}
                    className="h-8 gap-1 px-2 text-[10px] sm:text-xs"
                    aria-label="Página anterior"
                >
                    <ChevronLeft className="h-4 w-4" strokeWidth={2} />
                    <span className="hidden sm:inline">Anterior</span>
                </Button>

                <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                        if (siguiente_cursor != null) onNext?.(siguiente_cursor);
                    }}
                    disabled={!hay_mas || siguiente_cursor == null || !onNext}
                    className="h-8 gap-1 px-2 text-[10px] sm:text-xs"
                    aria-label="Página siguiente"
                >
                    <span className="hidden sm:inline">Siguiente</span>
                    <ChevronRight className="h-4 w-4" strokeWidth={2} />
                </Button>
            </div>
        </div>
    );
};
