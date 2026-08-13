import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { CursorPaginationState } from '@/types/api/common.types';
import { panelToolbarBtnClass, PANEL_CONTROL_RADIUS } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';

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
        <div className="flex flex-row flex-wrap items-center justify-between gap-x-2 gap-y-2 bg-[var(--lp-color-surface)] px-3 py-2.5 sm:px-4">
            <div className="flex min-w-0 flex-1 items-center gap-2">
                {onLimiteChange && (
                    <label className="flex items-center gap-1.5 whitespace-nowrap">
                        <select
                            value={limite}
                            onChange={handleLimiteChange}
                            aria-label="Filas por página"
                            className={cn(
                                'h-9 min-w-[3rem] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] px-2 text-sm text-[var(--lp-color-text)]',
                                'focus:border-[var(--lp-color-action-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--lp-color-action-primary)]/20',
                                PANEL_CONTROL_RADIUS
                            )}
                        >
                            {LIMITE_OPTIONS.map((n) => (
                                <option key={n} value={n}>
                                    {n}
                                </option>
                            ))}
                        </select>
                    </label>
                )}
                <span className="truncate text-xs text-[var(--lp-color-text-secondary)]">
                    {label}
                </span>
            </div>

            <div className="flex items-center gap-1.5">
                <button
                    type="button"
                    onClick={() => onPrev?.()}
                    disabled={!canGoBack || !onPrev}
                    className={cn(panelToolbarBtnClass('quiet'), 'gap-1 px-2 sm:px-3')}
                    aria-label="Página anterior"
                >
                    <ChevronLeft className="h-4 w-4" strokeWidth={2} />
                    <span className="hidden sm:inline">Anterior</span>
                </button>

                <button
                    type="button"
                    onClick={() => {
                        if (siguiente_cursor != null) onNext?.(siguiente_cursor);
                    }}
                    disabled={!hay_mas || siguiente_cursor == null || !onNext}
                    className={cn(panelToolbarBtnClass('quiet'), 'gap-1 px-2 sm:px-3')}
                    aria-label="Página siguiente"
                >
                    <span className="hidden sm:inline">Siguiente</span>
                    <ChevronRight className="h-4 w-4" strokeWidth={2} />
                </button>
            </div>
        </div>
    );
};
