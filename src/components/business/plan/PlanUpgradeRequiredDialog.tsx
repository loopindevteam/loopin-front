'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import Button from '@/components/ui/buttons/Button';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useModalA11y } from '@/hooks/useModalA11y';
import {
    PLAN_LIMIT_CTA_HREF,
    PLAN_UPGRADE_REQUIRED_COPY,
} from '@/lib/business/plan';

export interface PlanUpgradeRequiredDialogProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    message: string;
}

/**
 * Modal apilado sobre un flujo en curso (p.ej. crear cupón).
 * Cerrar vuelve al modal anterior; el CTA lleva a /res/plan.
 */
export default function PlanUpgradeRequiredDialog({
    isOpen,
    onClose,
    title,
    message,
}: PlanUpgradeRequiredDialogProps) {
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
                aria-label={title}
                tabIndex={-1}
                className={`relative bg-[var(--lp-color-surface-raised)] border border-[var(--lp-color-border)] rounded-[var(--lp-radius-lg)] p-4 sm:p-6 w-[95%] max-w-md max-h-[90dvh] overflow-y-auto shadow-[var(--lp-shadow-lg)] transition-all duration-300 ease-out ${
                    isMounted && !isClosing
                        ? 'opacity-100 scale-100 translate-y-0'
                        : 'opacity-0 scale-95 translate-y-8'
                }`}
            >
                <div className="text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--violet)]">
                        <Sparkles className="h-6 w-6 text-[var(--white)]" aria-hidden />
                    </div>

                    <h3 className="mb-2 text-lg font-bold text-[var(--lp-color-text)]">{title}</h3>
                    <p className="mb-6 text-sm text-[var(--lp-color-text-secondary)]">{message}</p>

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-center sm:gap-3">
                        <Button
                            variant="secondary"
                            onClick={handleClose}
                            fullWidth
                            className="sm:w-auto sm:min-w-[7rem]"
                        >
                            {PLAN_UPGRADE_REQUIRED_COPY.back}
                        </Button>
                        <Link
                            href={PLAN_LIMIT_CTA_HREF}
                            className="inline-flex w-full sm:w-auto sm:min-w-[7rem]"
                            onClick={handleClose}
                        >
                            <Button variant="primary" fullWidth className="sm:w-auto sm:min-w-[7rem]">
                                {PLAN_UPGRADE_REQUIRED_COPY.upgrade}
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
