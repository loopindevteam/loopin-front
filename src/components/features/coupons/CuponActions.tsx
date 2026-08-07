import React from 'react';
import { RefreshCw } from 'lucide-react';
import Button from '@/components/ui/buttons/Button';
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
        <div className="flex items-center space-x-2">
            <Button
                size="sm"
                variant="secondary"
                onClick={() => onEdit(cupon)}
                title="Editar cupón"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
            </Button>
            {onRecargar && !isCumpleanos ? (
                <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => onRecargar(cupon)}
                    title="Recargar cupón"
                >
                    <RefreshCw className="w-4 h-4" aria-hidden />
                </Button>
            ) : null}
        </div>
    );
};
