import React from 'react';
import { Send, X } from 'lucide-react';
import Button from '@/components/ui/buttons/Button';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import {
    resolveProductPublicationState,
    PRODUCT_PUBLICATION_REASONS,
} from '@/lib/business/publication';
import {
    ModalTransition,
    ProductFormBusyState,
    ProductFormMode,
    ProductoForEdit,
    type ProductSubmitIntent,
} from './types';

interface ProductFormActionsProps {
    transition: ModalTransition;
    busy: ProductFormBusyState;
    mode: ProductFormMode;
    producto?: ProductoForEdit;
    isDirty?: boolean;
    isPublishing?: boolean;
    onClose: () => void;
    onPublish?: () => void;
    onPrepareSubmitIntent?: (intent: ProductSubmitIntent) => void;
}

export const ProductFormActions: React.FC<ProductFormActionsProps> = ({
    transition,
    busy,
    mode,
    producto,
    isDirty = false,
    isPublishing = false,
    onClose,
    onPublish,
    onPrepareSubmitIntent,
}) => {
    const { mounted, closing } = transition;
    const isEditing = mode === 'edit';
    const isBusy = busy.submitting || busy.loading || isPublishing;
    const publication = producto ? resolveProductPublicationState(producto) : null;
    const canPublishFromModal = Boolean(
        isEditing &&
        publication?.canPublish &&
        onPublish &&
        !isDirty
    );
    const publishDisabledReason = isDirty
        ? PRODUCT_PUBLICATION_REASONS.saveBeforePublish
        : publication?.canPublishReason;

    return (
        <div className={`flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:gap-3 border-t border-[var(--violet-200)] pt-4 sm:pt-6 transition-all duration-500 delay-400 ${mounted && !closing ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
            <Button
                type="button"
                variant="modalQuiet"
                onClick={onClose}
                disabled={isBusy}
                className="flex w-full items-center justify-center sm:w-auto"
            >
                <X size={16} className="mr-2 shrink-0" aria-hidden />
                <span className="hidden sm:inline">Cancelar</span>
                <span className="sm:hidden">Cerrar</span>
            </Button>

            {isEditing && publication?.canPublish && onPublish ? (
                <Button
                    type="button"
                    variant="secondary"
                    disabled={isBusy || !canPublishFromModal}
                    onClick={onPublish}
                    title={publishDisabledReason ?? PRODUCT_PUBLICATION_REASONS.sendToReview}
                    className="sm:w-auto sm:min-w-[10rem]"
                >
                    <Send size={16} className="mr-2 shrink-0" aria-hidden />
                    {PRODUCT_PUBLICATION_REASONS.sendToReview}
                </Button>
            ) : null}

            {!isEditing ? (
                <>
                    <Button
                        type="submit"
                        variant="modalQuiet"
                        disabled={isBusy}
                        className="sm:w-auto sm:min-w-[10rem]"
                        onClick={() => onPrepareSubmitIntent?.('publish')}
                    >
                        <Send size={16} className="mr-2 shrink-0" aria-hidden />
                        {PRODUCT_PUBLICATION_REASONS.createAndPublish}
                    </Button>
                    <Button
                        type="submit"
                        variant="light"
                        disabled={isBusy}
                        fullWidth
                        className="sm:w-auto sm:min-w-[10rem]"
                        onClick={() => onPrepareSubmitIntent?.('draft')}
                    >
                        {isBusy ? (
                            <div className="flex items-center gap-2">
                                <SpinnerLoader />
                                Creando...
                            </div>
                        ) : (
                            PRODUCT_PUBLICATION_REASONS.createDraft
                        )}
                    </Button>
                </>
            ) : (
                <Button
                    type="submit"
                    variant="light"
                    disabled={isBusy}
                    fullWidth
                    className="sm:w-auto sm:min-w-[10rem]"
                    onClick={() => onPrepareSubmitIntent?.('draft')}
                >
                    {isBusy ? (
                        <div className="flex items-center gap-2">
                            <SpinnerLoader />
                            Actualizando...
                        </div>
                    ) : (
                        'Actualizar producto'
                    )}
                </Button>
            )}
        </div>
    );
};
