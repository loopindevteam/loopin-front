import React from 'react';
import { Pencil, RefreshCw, Settings2 } from 'lucide-react';
import { TableIconButton } from '@/components/table/TableIconButton';
import { CuponView } from '@/types/codigos';

interface CuponActionsProps {
    cupon: CuponView;
    /** Edición de contenido (PATCH). Solo promociones comunes. */
    onEdit?: (cupon: CuponView) => void;
    /** Cambio de estado (ACTIVO / PAUSADO / …). */
    onChangeEstado: (cupon: CuponView) => void;
    onRecargar?: (cupon: CuponView) => void;
    canManage?: boolean;
    /** Cumpleaños se renueva desde su propio flujo; sin editar ni recargar acá. */
    isCumpleanos?: boolean;
}

export const CuponActions: React.FC<CuponActionsProps> = ({
    cupon,
    onEdit,
    onChangeEstado,
    onRecargar,
    canManage = true,
    isCumpleanos = false,
}) => {
    if (!canManage) return null;

    const canEditContent =
        cupon.tipo === 'promocional' && !isCumpleanos && typeof onEdit === 'function';

    return (
        <div className="flex items-center gap-0.5">
            {canEditContent ? (
                <TableIconButton label="Editar cupón" onClick={() => onEdit(cupon)}>
                    <Pencil className="h-3.5 w-3.5" aria-hidden />
                </TableIconButton>
            ) : null}
            <TableIconButton
                label="Cambiar estado"
                onClick={() => onChangeEstado(cupon)}
            >
                <Settings2 className="h-3.5 w-3.5" aria-hidden />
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
