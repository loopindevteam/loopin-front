"use client";

import { AlertCircle, RefreshCw, X } from "lucide-react";
import Button from "@/components/ui/buttons/Button";
import { authPrimary, authOutline } from "@/components/ui/buttons/buttonPresets";
import { useAnimatedModal } from "@/hooks/useAnimatedModal";
import ModalShell from "@/components/modals/ModalShell";

export interface EmailVerificationModalProps {
    open: boolean;
    onResend: () => void;
    onClose: () => void;
    title?: string;
    description?: string;
}

export function EmailVerificationModal({
    open,
    onResend,
    onClose,
    title = "Email no verificado",
    description = "Necesitás verificar tu email antes de poder continuar.",
}: EmailVerificationModalProps) {
    const { isMounted, isClosing, handleClose } = useAnimatedModal(open, onClose);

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
                className="absolute right-2 top-2 rounded-[var(--lp-radius-md)] p-1.5 text-[var(--lp-color-text-secondary)] transition-colors hover:bg-[var(--lp-color-surface-subtle)] hover:text-[var(--lp-color-text)] sm:right-3 sm:top-3"
                onClick={handleClose}
                aria-label="Cerrar"
            >
                <X size={20} />
            </button>

            <div className="flex flex-col items-center gap-4 pt-1 text-center">
                {/* Ámbar de advertencia: es un paso pendiente, no un error (design-system/README.md, Color). */}
                <div className="flex size-14 items-center justify-center rounded-full border border-[var(--lp-color-warning-border)] bg-[var(--lp-color-warning-surface)]">
                    <AlertCircle className="size-7 text-[var(--lp-color-warning)]" />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-[var(--lp-color-warning)]">{title}</h3>
                    <p className="text-sm text-[var(--lp-color-text-secondary)]">{description}</p>
                </div>
                <div className="w-full rounded-[var(--lp-radius-md)] border border-[var(--lp-color-warning-border)] bg-[var(--lp-color-warning-surface)] p-3">
                    <p className="text-xs text-[var(--lp-color-warning)]">
                        1. Revisá tu bandeja de entrada (y spam)
                        <br />
                        2. Hacé clic en el enlace de verificación
                        <br />
                        3. Volvé acá e iniciá sesión nuevamente
                    </p>
                </div>
                <div className="flex w-full flex-col gap-2">
                    <Button {...authPrimary} onClick={onResend}>
                        <RefreshCw size={14} className="mr-2" />
                        Reenviar email
                    </Button>
                    <Button {...authOutline} onClick={handleClose}>
                        Cerrar y limpiar
                    </Button>
                </div>
            </div>
        </ModalShell>
    );
}
