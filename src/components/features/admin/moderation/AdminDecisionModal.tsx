'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import Button from '@/components/ui/buttons/Button';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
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
    const { isMounted, isClosing, handleClose, isVisible } = useAnimatedModal(
        isOpen,
        onClose
    );
    const [comment, setComment] = useState('');
    const [busy, setBusy] = useState(false);

    if (!isOpen && !isMounted) return null;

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
        <div
            className={`fixed inset-0 z-9999 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
                isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
        >
            <button
                type="button"
                aria-label="Cerrar"
                className="absolute inset-0 cursor-default border-0 bg-transparent p-0"
                onClick={handleClose}
            />
            <div
                className={`relative w-[95%] max-w-md rounded-2xl bg-[var(--white)] p-4 shadow-xl transition-all duration-300 sm:p-6 ${
                    isMounted && !isClosing
                        ? 'translate-y-0 scale-100 opacity-100'
                        : 'translate-y-8 scale-95 opacity-0'
                }`}
            >
                <h3 className="text-lg font-bold text-[var(--black)]">
                    {ADMIN_MODERATION_COPY.actions.rejectTitle}
                </h3>
                <p className="mt-2 text-sm text-[var(--gray-400)]">
                    {ADMIN_MODERATION_COPY.actions.rejectMessage}
                </p>
                <label className="mt-4 block text-sm font-medium text-gray-700">
                    {ADMIN_MODERATION_COPY.actions.commentLabel}
                    <textarea
                        className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[var(--violet)]"
                        rows={4}
                        value={comment}
                        onChange={(event) => setComment(event.target.value)}
                        placeholder={
                            ADMIN_MODERATION_COPY.actions.commentPlaceholder
                        }
                        maxLength={2048}
                    />
                </label>
                <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleClose}
                        disabled={disabled}
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="button"
                        variant="danger"
                        onClick={() => void submit()}
                        disabled={disabled}
                    >
                        {disabled
                            ? 'Procesando...'
                            : ADMIN_MODERATION_COPY.actions.rejectConfirm}
                    </Button>
                </div>
            </div>
        </div>
    );
}
