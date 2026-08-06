import React from 'react';
import { RefreshCw } from 'lucide-react';
import { TableSearchInput } from './TableSearchInput';
import { TableToolbarRow } from './TableToolbarRow';
import { panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';

export { TABLE_REFRESH_SUCCESS_TOAST } from './tableRefreshConstants';
export { TOOLBAR_ACTION_BUTTON_CLASS } from './tableToolbarConstants';

type ToolbarActionButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    tone?: 'primary' | 'quiet';
};

/** CTA del header de tablas — misma familia que filtros y Refrescar */
export function ToolbarActionButton({
    className = '',
    tone = 'primary',
    type = 'button',
    ...props
}: ToolbarActionButtonProps) {
    return (
        <button
            type={type}
            className={cn(panelToolbarBtnClass(tone), className)}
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
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className={cn(panelToolbarBtnClass('quiet'), 'w-9 gap-0 p-0 sm:w-auto sm:px-4')}
            aria-label="Refrescar datos"
        >
            <RefreshCw className="h-4 w-4 shrink-0" aria-hidden />
            <span className="hidden sm:inline">Refrescar</span>
        </button>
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
        <div className="border-b border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-3 sm:p-4">
            <TableToolbarRow
                filters={
                    <>
                        {onSearchChange ? (
                            <TableSearchInput
                                value={searchValue}
                                onChange={onSearchChange}
                                label={searchLabel}
                                placeholder={placeHolder}
                                className="w-full sm:min-w-[16rem] sm:flex-1 sm:max-w-md"
                            />
                        ) : null}
                        {children}
                    </>
                }
            />
        </div>
    );
};
