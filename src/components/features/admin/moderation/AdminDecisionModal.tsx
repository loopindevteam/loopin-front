'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import Button from '@/components/ui/buttons/Button';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import ModalShell from '@/components/modals/ModalShell';
import { ADMIN_MODERATION_COPY } from '@/lib/business/adminModeration';

interface AdminDecisionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (comment: string) => void | Promise<void>;
    isSubmitting?: boolean;
}

export default function AdminDecisionModal({
    isOpen,
    onClose,
    onConfirm,
    isSubmitting = false,
}: AdminDecisionModalProps) {
    const { isMounted, isClosing, handleClose } = useAnimatedModal(isOpen, onClose);
    const [comment, setComment] = useState('');
    const [busy, setBusy] = useState(false);

    if (!isMounted) return null;

    const submit = async () => {
        setBusy(true);
        try {
            await onConfirm(comment);
            setComment('');
            handleClose();
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : ADMIN_MODERATION_COPY.toasts.error;
            toast.error(message);
        } finally {
            setBusy(false);
        }
    };

    const disabled = isSubmitting || busy;

    return (
        <ModalShell
            isMounted={isMounted}
            isClosing={isClosing}
            handleClose={handleClose}
            size="md"
            label={ADMIN_MODERATION_COPY.actions.rejectTitle}
            closeOnEscape={!disabled}
        >
            <div className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--error)]">
                    <svg
                        className="h-6 w-6 text-[var(--white)]"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden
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
                    {ADMIN_MODERATION_COPY.actions.rejectTitle}
                </h3>
                <p className="mb-4 text-sm text-[var(--lp-color-text-secondary)]">
                    {ADMIN_MODERATION_COPY.actions.rejectMessage}
                </p>
            </div>

            <label className="block text-left text-sm font-medium text-[var(--lp-color-text)]">
                {ADMIN_MODERATION_COPY.actions.commentLabel}
                <textarea
                    className="mt-1 w-full rounded-[var(--lp-radius-sm)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] px-3 py-2 text-sm text-[var(--lp-color-text)] outline-none focus:border-[var(--violet)]"
                    rows={4}
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    placeholder={
                        ADMIN_MODERATION_COPY.actions.commentPlaceholder
                    }
                    maxLength={2048}
                />
            </label>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-center sm:gap-3">
                <Button
                    type="button"
                    variant="secondary"
                    onClick={handleClose}
                    disabled={disabled}
                    fullWidth
                    className="sm:w-auto sm:min-w-[7rem]"
                >
                    Cancelar
                </Button>
                <Button
                    type="button"
                    variant="danger"
                    onClick={() => void submit()}
                    disabled={disabled}
                    fullWidth
                    className="sm:w-auto sm:min-w-[7rem]"
                >
                    {disabled ? (
                        <>
                            <SpinnerLoader size="h-4 w-4" />
                            Procesando...
                        </>
                    ) : (
                        ADMIN_MODERATION_COPY.actions.rejectConfirm
                    )}
                </Button>
            </div>
        </ModalShell>
    );
}
