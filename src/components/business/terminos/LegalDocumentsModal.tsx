'use client';

import React from 'react';
import Button from '@/components/ui/buttons/Button';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useModalA11y } from '@/hooks/useModalA11y';
import { TERMINOS_COPY } from '@/lib/business/terminos/terminosCopy';

export interface LegalDocumentsModalProps {
    isOpen: boolean;
    onClose: () => void;
    /** Documento único del backend (TyC + privacidad). */
    termsUrl: string | null;
    termsVersion?: string | null;
}

export default function LegalDocumentsModal({
    isOpen,
    onClose,
    termsUrl,
    termsVersion,
}: LegalDocumentsModalProps) {
    const { isMounted, isClosing, handleClose, isVisible } = useAnimatedModal(isOpen, onClose);

    const { containerRef } = useModalA11y({
        isOpen: isOpen && isMounted,
        onClose: handleClose,
    });

    if (!isOpen && !isMounted) return null;

    return (
        <div
            className={`fixed inset-0 z-[10000] flex items-center justify-center transition-opacity duration-300 ease-out ${
                isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
        >
            <button
                type="button"
                aria-label="Cerrar"
                className="absolute inset-0 w-full h-full border-0 p-0 bg-[var(--lp-color-overlay)] cursor-default"
                onClick={handleClose}
            />
            <div
                ref={containerRef}
                role="dialog"
                aria-modal="true"
                aria-label={TERMINOS_COPY.documentTitle}
                tabIndex={-1}
                className={`relative flex max-h-[90dvh] w-[95%] max-w-3xl flex-col overflow-hidden rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-raised)] shadow-[var(--lp-shadow-lg)] transition-all duration-300 ease-out ${
                    isMounted && !isClosing
                        ? 'opacity-100 scale-100 translate-y-0'
                        : 'opacity-0 scale-95 translate-y-8'
                }`}
            >
                <div className="flex items-center justify-between gap-3 border-b border-[var(--lp-color-border)] px-4 py-3 sm:px-6">
                    <div className="min-w-0">
                        <h3 className="truncate text-lg font-bold text-[var(--lp-color-text)]">
                            {TERMINOS_COPY.documentTitle}
                        </h3>
                        {termsVersion ? (
                            <p className="text-xs text-[var(--lp-color-text-secondary)]">
                                Versión {termsVersion}
                            </p>
                        ) : null}
                    </div>
                    <Button variant="secondary" onClick={handleClose} className="shrink-0">
                        Cerrar
                    </Button>
                </div>

                <div className="min-h-[50vh] flex-1 bg-[var(--lp-color-surface-subtle)]">
                    {termsUrl ? (
                        <iframe
                            title={TERMINOS_COPY.documentTitle}
                            src={termsUrl}
                            className="h-[min(70vh,640px)] w-full border-0"
                        />
                    ) : (
                        <div className="flex h-[min(50vh,400px)] items-center justify-center px-6 text-center text-sm text-[var(--lp-color-text-secondary)]">
                            {TERMINOS_COPY.termsUnavailable}
                        </div>
                    )}
                </div>

                {termsUrl ? (
                    <div className="border-t border-[var(--lp-color-border)] px-4 py-3 sm:px-6">
                        <a
                            href={termsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-medium text-[var(--violet)] hover:underline"
                        >
                            {TERMINOS_COPY.openDocument}
                        </a>
                    </div>
                ) : null}
            </div>
        </div>
    );
}
