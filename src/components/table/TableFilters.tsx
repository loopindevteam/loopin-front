import React from 'react';
import Input from '../ui/inputs/Input';
import Button from '../ui/buttons/Button';
import { Search } from 'lucide-react';

export { TABLE_REFRESH_SUCCESS_TOAST } from './tableRefreshConstants';

/** Misma jerarquía visual que el CTA principal: ícono en móvil, «Refrescar» + ícono en desktop (tamaño md). */
export function RefreshToolbarButton({
    onClick,
    disabled,
}: {
    onClick: () => void;
    disabled?: boolean;
}) {
    return (
        <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onClick}
            disabled={disabled}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-0 p-0 sm:h-auto sm:w-auto sm:gap-2 sm:px-4 sm:py-2"
            aria-label="Refrescar datos"
        >
            <svg
                className="h-4 w-4 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
            </svg>
            <span className="hidden sm:inline">Refrescar</span>
        </Button>
    );
}

interface TableFiltersProps {
    searchValue?: string;
    onSearchChange?: (value: string) => void;
    children?: React.ReactNode;
    placeHolder?: string;
}

export const TableFilters: React.FC<TableFiltersProps> = ({
    searchValue = "",
    onSearchChange,
    children,
    placeHolder = "Buscar...",
}) => {
    return (
        <div className="bg-white p-3 sm:p-4 border-b border-gray-200">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                {onSearchChange && (
                    <div className="w-full sm:max-w-md sm:flex-1">
                        <Input
                            icon={<Search size={16} />}
                            placeholder={placeHolder}
                            value={searchValue}
                            onChange={(e) => onSearchChange(e.target.value)}
                        />
                    </div>
                )}
                {children}
            </div>
        </div>
    );
};