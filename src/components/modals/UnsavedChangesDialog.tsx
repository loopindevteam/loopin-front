'use client';

import Button from '@/components/ui/buttons/Button';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useModalA11y } from '@/hooks/useModalA11y';
import { UNSAVED_EDIT_COPY } from '@/lib/client/unsavedEditCopy';

export interface UnsavedChangesDialogProps {
    open: boolean;
    saving?: boolean;
    onStay: () => void;
    onDiscard: () => void;
    onSave: () => void | Promise<void>;
    title?: string;
    message?: string;
}

export default function UnsavedChangesDialog({
    open,
    saving = false,
    onStay,
    onDiscard,
    onSave,
    title = UNSAVED_EDIT_COPY.title,
    message = UNSAVED_EDIT_COPY.message,
}: UnsavedChangesDialogProps) {
    const { isMounted, isClosing, handleClose, isVisible } = useAnimatedModal(
        open,
        onStay
    );

    const { containerRef } = useModalA11y({
        isOpen: open && isMounted,
        onClose: handleClose,
        closeOnEscape: !saving,
    });

    if (!open && !isMounted) return null;

    return (
        <div
            className={`fixed inset-0 z-9999 flex items-center justify-center transition-opacity duration-300 ease-out ${
                isVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
        >
            <button
                type="button"
                aria-label="Cerrar"
                className="absolute inset-0 h-full w-full cursor-default border-0 bg-[var(--lp-color-overlay)] p-0"
                onClick={handleClose}
                disabled={saving}
            />
            <div
                ref={containerRef}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                tabIndex={-1}
                className={`relative max-h-[90dvh] w-[95%] max-w-md overflow-y-auto rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-raised)] p-4 shadow-[var(--lp-shadow-lg)] transition-all duration-300 ease-out sm:p-6 ${
                    isMounted && !isClosing
                        ? 'translate-y-0 scale-100 opacity-100'
                        : 'translate-y-8 scale-95 opacity-0'
                }`}
            >
                <div className="text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--yellow-500)]">
                        <svg
                            className="h-6 w-6 text-[var(--white)]"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"
                            />
                        </svg>
                    </div>

                    <h3 className="mb-2 text-lg font-bold text-[var(--lp-color-text)]">
                        {title}
                    </h3>
                    <p className="mb-6 text-sm text-[var(--lp-color-text-secondary)]">
                        {message}
                    </p>

                    <div className="flex flex-col items-center gap-3">
                        <div className="flex w-full gap-2 sm:gap-3">
                            <Button
                                variant="primary"
                                fullWidth
                                onClick={() => void onSave()}
                                disabled={saving}
                            >
                                {saving ? (
                                    <>
                                        <SpinnerLoader size="h-4 w-4" />
                                        {UNSAVED_EDIT_COPY.saving}
                                    </>
                                ) : (
                                    UNSAVED_EDIT_COPY.save
                                )}
                            </Button>
                            <Button
                                variant="secondary"
                                fullWidth
                                onClick={onDiscard}
                                disabled={saving}
                            >
                                {UNSAVED_EDIT_COPY.discard}
                            </Button>
                        </div>
                        <Button
                            variant="link"
                            size="sm"
                            onClick={handleClose}
                            disabled={saving}
                            className="underline underline-offset-2"
                        >
                            {UNSAVED_EDIT_COPY.stay}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
