"use client";

import { AlertTriangle, X } from "lucide-react";
import Button from "@/components/ui/buttons/Button";
import { authPrimary, authOutline } from "@/components/ui/buttons/buttonPresets";
import { useModalA11y } from "@/hooks/useModalA11y";

export interface DniConfirmModalProps {
    dni: string;
    open: boolean;
    onConfirm: () => void;
    onCancel: () => void;
    title?: string;
    description?: string;
}

export function DniConfirmModal({
    dni,
    open,
    onConfirm,
    onCancel,
    title = "¿El DNI es correcto?",
    description = "Revisá bien el DNI antes de continuar. No podrás modificarlo después.",
}: DniConfirmModalProps) {
    const { containerRef } = useModalA11y({
        isOpen: open,
        onClose: onCancel,
    });

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[10001] flex items-center justify-center p-4">
            <button
                type="button"
                aria-label="Cerrar"
                className="absolute inset-0 w-full h-full border-0 p-0 bg-[var(--lp-color-overlay)] cursor-default"
                onClick={onCancel}
            />
            <div
                ref={containerRef}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                tabIndex={-1}
                className="relative z-10 bg-[var(--lp-color-surface-raised)] rounded-[var(--lp-radius-lg)] shadow-[var(--lp-shadow-lg)] max-w-md w-full p-6 border border-[var(--lp-color-border)]"
            >
                <button
                    type="button"
                    onClick={onCancel}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label="Cerrar"
                >
                    <X size={20} />
                </button>
                <div className="flex flex-col items-center text-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                        <AlertTriangle className="w-6 h-6 text-amber-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-[var(--lp-color-text)]">{title}</h3>
                        <p className="text-sm text-[var(--lp-color-text-secondary)] mt-1">{description}</p>
                    </div>
                    <div className="w-full bg-gray-50 rounded-xl px-4 py-3">
                        <p className="text-xs text-gray-500 mb-0.5">DNI a registrar</p>
                        <p className="text-xl font-mono font-semibold text-[var(--violet)]">
                            {dni}
                        </p>
                    </div>
                    <div className="flex gap-3 w-full mt-2">
                        <Button {...authOutline} type="button" onClick={onCancel}>
                            Revisar
                        </Button>
                        <Button {...authPrimary} type="button" onClick={onConfirm}>
                            Confirmar y continuar
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
