"use client";

import { AlertTriangle, X } from "lucide-react";
import Button from "@/components/ui/buttons/Button";
import { authPrimary, authOutline } from "@/components/ui/buttons/buttonPresets";
import { useAnimatedModal } from "@/hooks/useAnimatedModal";
import ModalShell from "@/components/modals/ModalShell";

export interface DniConfirmModalProps {
    dni: string;
    open: boolean;
    onConfirm: () => void;
    onCancel: () => void;
    title?: string;
    description?: string;
    documentLabel?: string;
}

export function DniConfirmModal({
    dni,
    open,
    onConfirm,
    onCancel,
    title = "¿El DNI es correcto?",
    description = "Revisá bien el DNI antes de continuar. No podrás modificarlo después.",
    documentLabel = "DNI",
}: DniConfirmModalProps) {
    const { isMounted, isClosing, handleClose } = useAnimatedModal(open, onCancel);

    if (!isMounted) return null;

    return (
        <ModalShell
            isMounted={isMounted}
            isClosing={isClosing}
            handleClose={handleClose}
            size="md"
            label={title}
        >
            <button
                type="button"
                onClick={handleClose}
                className="absolute right-3 top-3 rounded-[var(--lp-radius-md)] p-1.5 text-[var(--lp-color-text-secondary)] transition-colors hover:bg-[var(--lp-color-surface-subtle)] hover:text-[var(--lp-color-text)]"
                aria-label="Cerrar"
            >
                <X size={20} />
            </button>
            <div className="flex flex-col items-center gap-4 pt-1 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--lp-color-warning-border)] bg-[var(--lp-color-warning-surface)]">
                    <AlertTriangle className="h-6 w-6 text-[var(--lp-color-warning)]" />
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-[var(--lp-color-text)]">
                        {title}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--lp-color-text-secondary)]">
                        {description}
                    </p>
                </div>
                <div className="w-full rounded-[var(--lp-radius-md)] bg-[var(--lp-color-surface-subtle)] px-4 py-3">
                    <p className="mb-0.5 text-xs text-[var(--lp-color-text-secondary)]">{documentLabel} a registrar</p>
                    <p className="font-mono text-xl font-semibold text-[var(--violet)]">
                        {dni}
                    </p>
                </div>
                <div className="mt-2 flex w-full gap-3">
                    <Button {...authOutline} type="button" onClick={handleClose}>
                        Revisar
                    </Button>
                    <Button {...authPrimary} type="button" onClick={onConfirm}>
                        Confirmar y continuar
                    </Button>
                </div>
            </div>
        </ModalShell>
    );
}
