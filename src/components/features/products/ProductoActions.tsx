import React from 'react';
import { Send } from 'lucide-react';
import Button from '@/components/ui/buttons/Button';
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
        <div className="flex items-center space-x-2">
            {canManagePublication && publication.canPublish && onPublish ? (
                <Button
                    size="sm"
                    variant="primary"
                    onClick={() => onPublish(producto)}
                    title={PRODUCT_PUBLICATION_REASONS.sendToReview}
                    disabled={!canProceedPlanLimit}
                >
                    <Send className="w-4 h-4" />
                </Button>
            ) : null}
            {canManageBusiness ? (
                <>
                    <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => onEdit(producto)}
                        title="Editar producto"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                    </Button>
                    <Button
                        size="sm"
                        variant="danger"
                        onClick={() => onDelete(producto)}
                        disabled={producto.pro_activo === 0}
                        title="Eliminar producto"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </Button>
                </>
            ) : null}
        </div>
    );
};
