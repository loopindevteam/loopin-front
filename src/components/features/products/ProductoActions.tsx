import React from 'react';
import { Pencil, Send, Trash2 } from 'lucide-react';
import { TableIconButton } from '@/components/table/TableIconButton';
import { Product } from '@/types/product';
import { resolveProductPublicationState, PRODUCT_PUBLICATION_REASONS } from '@/lib/business/publication';

interface ProductoActionsProps {
    producto: Product;
    onEdit: (producto: Product) => void;
    onDelete: (producto: Product) => void;
    onPublish?: (producto: Product) => void;
    canManageBusiness?: boolean;
    canManagePublication?: boolean;
    canProceedPlanLimit?: boolean;
}

export const ProductoActions: React.FC<ProductoActionsProps> = ({
    producto,
    onEdit,
    onDelete,
    onPublish,
    canManageBusiness = true,
    canManagePublication = true,
    canProceedPlanLimit = true,
}) => {
    const publication = resolveProductPublicationState(producto);

    if (!canManageBusiness && !canManagePublication) {
        return null;
    }

    return (
        <div className="flex items-center gap-0.5">
            {canManagePublication && publication.canPublish && onPublish ? (
                <TableIconButton
                    tone="primary"
                    label={PRODUCT_PUBLICATION_REASONS.sendToReview}
                    onClick={() => onPublish(producto)}
                    disabled={!canProceedPlanLimit}
                >
                    <Send className="h-3.5 w-3.5" aria-hidden />
                </TableIconButton>
            ) : null}
            {canManageBusiness ? (
                <>
                    <TableIconButton
                        label="Editar producto"
                        onClick={() => onEdit(producto)}
                    >
                        <Pencil className="h-3.5 w-3.5" aria-hidden />
                    </TableIconButton>
                    <TableIconButton
                        tone="danger"
                        label="Eliminar producto"
                        onClick={() => onDelete(producto)}
                        disabled={producto.pro_activo === 0}
                    >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden />
                    </TableIconButton>
                </>
            ) : null}
        </div>
    );
};
