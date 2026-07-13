import React from 'react';

import { Package } from 'lucide-react';

import ProductPublicationBadge from '@/components/features/products/ProductPublicationBadge';
import { PRODUCT_PUBLICATION_REASONS } from '@/lib/business/publication';
import { ModalTransition, ProductFormMode, ProductoForEdit } from './types';

interface ProductModalHeaderProps {
    mode: ProductFormMode;
    producto?: ProductoForEdit;
    transition: ModalTransition;
    disabled: boolean;
    onClose: () => void;
}

export const ProductModalHeader: React.FC<ProductModalHeaderProps> = ({
    mode,
    producto,
    transition,
    disabled,
    onClose
}) => {
    const isEditing = mode === 'edit';
    const { mounted, closing } = transition;
    const showEditWarning =
        isEditing &&
        producto &&
        (producto.pro_est === 9 || producto.pro_est === 10);

    return (
        <div className={`flex items-start justify-between gap-3 mb-4 sm:mb-6 transition-all duration-500 delay-100 ${mounted && !closing ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                <div className="shrink-0 bg-[var(--violet-200)] text-[var(--violet-600)] p-2 rounded-lg">
                    <Package className="h-5 w-5 sm:h-6 sm:w-6 shrink-0" strokeWidth={2} />
                </div>
                <div className="min-w-0">
                    <span className="bg-[var(--violet-200)] text-[var(--violet-600)] px-2 sm:px-3 py-1 rounded-lg font-bold text-xs sm:text-sm">
                        {isEditing ? 'EDITAR' : 'NUEVO'}
                    </span>
                    <h2 className="text-lg sm:text-2xl font-bold mt-1 break-words">
                        {isEditing ? 'Editar producto' : 'Nuevo producto'}
                    </h2>
                    {isEditing && producto ? (
                        <div className="mt-2 space-y-2">
                            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[var(--violet-100)]">
                                <span>
                                    Activo:{' '}
                                    <span className={producto.pro_activo === 1 ? 'text-green-300' : 'text-red-300'}>
                                        {producto.pro_activo === 1 ? 'Sí' : 'No'}
                                    </span>
                                </span>
                                <ProductPublicationBadge product={producto} />
                            </div>
                            {showEditWarning ? (
                                <p className="text-xs sm:text-sm text-amber-200">
                                    {PRODUCT_PUBLICATION_REASONS.editResetsDraft}
                                </p>
                            ) : null}
                        </div>
                    ) : (
                        <p className="text-xs sm:text-sm text-[var(--violet-100)] mt-1">
                            Podés guardar como borrador o crear y enviar a revisión.
                        </p>
                    )}
                </div>
            </div>

            <button type="button"
                className="text-[var(--white)] hover:scale-110 transition-transform active:scale-90 p-2"
                onClick={onClose}
                disabled={disabled}
                aria-label="Cerrar"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
    );
};
