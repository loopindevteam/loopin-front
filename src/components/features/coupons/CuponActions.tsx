import React from 'react';
import { Pencil, RefreshCw } from 'lucide-react';
import { TableIconButton } from '@/components/table/TableIconButton';
import { CuponView } from '@/types/codigos';

interface CuponActionsProps {
    cupon: CuponView;
    onEdit: (cupon: CuponView) => void;
    onRecargar?: (cupon: CuponView) => void;
    canManage?: boolean;
    /** Cumpleaños se renueva desde su propio flujo; el botón se oculta acá. */
    isCumpleanos?: boolean;
}

export const CuponActions: React.FC<CuponActionsProps> = ({
    cupon,
    onEdit,
    onRecargar,
    canManage = true,
    isCumpleanos = false,
}) => {
    if (!canManage) return null;

    return (
        <div className="flex items-center gap-0.5">
            <TableIconButton label="Editar cupón" onClick={() => onEdit(cupon)}>
                <Pencil className="h-3.5 w-3.5" aria-hidden />
            </TableIconButton>
            {onRecargar && !isCumpleanos ? (
                <TableIconButton
                    label="Recargar cupón"
                    onClick={() => onRecargar(cupon)}
                >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden />
                </TableIconButton>
            ) : null}
        </div>
    );
};
