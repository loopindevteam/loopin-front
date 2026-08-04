import React from 'react';
import Button from '../ui/buttons/Button';
import { RefreshCw } from 'lucide-react';
import { TableSearchInput } from './TableSearchInput';
import { TableToolbarRow } from './TableToolbarRow';
import { TOOLBAR_ACTION_BUTTON_CLASS } from './tableToolbarConstants';

export { TABLE_REFRESH_SUCCESS_TOAST } from './tableRefreshConstants';
export { TOOLBAR_ACTION_BUTTON_CLASS } from './tableToolbarConstants';

type ToolbarActionButtonProps = React.ComponentProps<typeof Button>;

/** CTA del header de tablas — misma altura que filtros y Refrescar */
export function ToolbarActionButton({
    className = '',
    size = 'sm',
    ...props
}: ToolbarActionButtonProps) {
    return (
        <Button
            size={size}
            className={`${TOOLBAR_ACTION_BUTTON_CLASS} ${className}`.trim()}
            {...props}
        />
    );
}

/** Refrescar — icono solo en móvil, texto + icono en desktop */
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
            variant="secondary"
            size="sm"
            onClick={onClick}
            disabled={disabled}
            className={`${TOOLBAR_ACTION_BUTTON_CLASS} w-9 gap-0 p-0 sm:w-auto sm:px-4`}
            aria-label="Refrescar datos"
        >
            <RefreshCw className="h-4 w-4 shrink-0" aria-hidden />
            <span className="hidden sm:inline">Refrescar</span>
        </Button>
    );
}

interface TableFiltersProps {
    searchValue?: string;
    onSearchChange?: (value: string) => void;
    children?: React.ReactNode;
    placeHolder?: string;
    searchLabel?: string;
}

/** @deprecated Preferí TablePageShell + TableToolbarRow + TableSearchInput */
export const TableFilters: React.FC<TableFiltersProps> = ({
    searchValue = '',
    onSearchChange,
    children,
    placeHolder = 'Buscar...',
    searchLabel = 'Buscar',
}) => {
    return (
        <div className="bg-white p-3 sm:p-4 border-b border-gray-200">
            <TableToolbarRow
                filters={
                    <>
                        {onSearchChange ? (
                            <TableSearchInput
                                value={searchValue}
                                onChange={onSearchChange}
                                label={searchLabel}
                                placeholder={placeHolder}
                                className="w-full sm:w-64 sm:flex-1 sm:max-w-md"
                            />
                        ) : null}
                        {children}
                    </>
                }
            />
        </div>
    );
};
