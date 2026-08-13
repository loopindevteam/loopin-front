'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import Button from '@/components/ui/buttons/Button';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import ModalShell from '@/components/modals/ModalShell';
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
    const { isMounted, isClosing, handleClose } = useAnimatedModal(isOpen, onClose);

    if (!isMounted) return null;

    return (
        <ModalShell
            isMounted={isMounted}
            isClosing={isClosing}
            handleClose={handleClose}
            size="md"
            label={title}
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
        </ModalShell>
    );
}
