import React from 'react';
import { Send, X } from 'lucide-react';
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
import { panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';

interface ProductFormActionsProps {
    transition: ModalTransition;
    busy: ProductFormBusyState;
    mode: ProductFormMode;
    producto?: ProductoForEdit;
    isDirty?: boolean;
    isPublishing?: boolean;
    /** Motivo por el que crear está bloqueado (p. ej. límite de plan para tipo cumpleaños). */
    submitBlockedReason?: string | null;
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
    submitBlockedReason = null,
    onClose,
    onPublish,
    onPrepareSubmitIntent,
}) => {
    const { mounted, closing } = transition;
    const isEditing = mode === 'edit';
    const isBusy = busy.submitting || busy.loading || isPublishing;
    const isCreateBlocked = !isEditing && Boolean(submitBlockedReason);
    const publication = producto ? resolveProductPublicationState(producto) : null;
    const canPublishFromModal = Boolean(
        isEditing && publication?.canPublish && onPublish && !isDirty
    );
    const publishDisabledReason = isDirty
        ? PRODUCT_PUBLICATION_REASONS.saveBeforePublish
        : publication?.canPublishReason;

    return (
        <div
            className={cn(
                'flex w-full flex-col-reverse gap-2 sm:ml-auto sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:gap-2',
                mounted && !closing ? 'opacity-100' : 'opacity-0'
            )}
        >
            <button
                type="button"
                onClick={onClose}
                disabled={isBusy}
                className={cn(panelToolbarBtnClass('quiet'), 'w-full gap-1.5 sm:w-auto')}
            >
                <X size={16} className="shrink-0" aria-hidden />
                <span className="hidden sm:inline">Cancelar</span>
                <span className="sm:hidden">Cerrar</span>
            </button>

            {isEditing && publication?.canPublish && onPublish ? (
                <button
                    type="button"
                    disabled={isBusy || !canPublishFromModal}
                    onClick={onPublish}
                    title={publishDisabledReason ?? PRODUCT_PUBLICATION_REASONS.sendToReview}
                    className={cn(panelToolbarBtnClass('quiet'), 'gap-1.5 sm:min-w-[10rem]')}
                >
                    <Send size={16} className="shrink-0" aria-hidden />
                    {PRODUCT_PUBLICATION_REASONS.sendToReview}
                </button>
            ) : null}

            {!isEditing ? (
                <>
                    <button
                        type="submit"
                        disabled={isBusy || isCreateBlocked}
                        title={isCreateBlocked ? submitBlockedReason ?? undefined : undefined}
                        className={cn(panelToolbarBtnClass('quiet'), 'gap-1.5 sm:min-w-[10rem]')}
                        onClick={() => onPrepareSubmitIntent?.('publish')}
                    >
                        <Send size={16} className="shrink-0" aria-hidden />
                        {PRODUCT_PUBLICATION_REASONS.createAndPublish}
                    </button>
                    <button
                        type="submit"
                        disabled={isBusy || isCreateBlocked}
                        title={isCreateBlocked ? submitBlockedReason ?? undefined : undefined}
                        className={cn(panelToolbarBtnClass('primary'), 'w-full gap-1.5 sm:w-auto sm:min-w-[10rem]')}
                        onClick={() => onPrepareSubmitIntent?.('draft')}
                    >
                        {isBusy ? (
                            <>
                                <SpinnerLoader size="h-4 w-4" color="text-white" />
                                Creando...
                            </>
                        ) : (
                            PRODUCT_PUBLICATION_REASONS.createDraft
                        )}
                    </button>
                </>
            ) : (
                <button
                    type="submit"
                    disabled={isBusy}
                    className={cn(panelToolbarBtnClass('primary'), 'w-full gap-1.5 sm:w-auto sm:min-w-[10rem]')}
                    onClick={() => onPrepareSubmitIntent?.('draft')}
                >
                    {isBusy ? (
                        <>
                            <SpinnerLoader size="h-4 w-4" color="text-white" />
                            Actualizando...
                        </>
                    ) : (
                        'Actualizar producto'
                    )}
                </button>
            )}
        </div>
    );
};
