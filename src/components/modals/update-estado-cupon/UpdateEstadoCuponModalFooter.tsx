"use client";

import React from "react";
import { ArrowLeft, Settings } from "lucide-react";
import Button from "@/components/ui/buttons/Button";
import SpinnerLoader from "@/components/ui/SpinerLoader";

interface UpdateEstadoCuponModalFooterProps {
    isMounted: boolean;
    effectiveIsClosing: boolean;
    estadosValidosCount: number;
    selectedEstado: number | null;
    isSubmitting: boolean;
    isLoading: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

export const UpdateEstadoCuponModalFooter: React.FC<UpdateEstadoCuponModalFooterProps> = ({
    isMounted,
    effectiveIsClosing,
    estadosValidosCount,
    selectedEstado,
    isSubmitting,
    isLoading,
    onClose,
    onConfirm,
}) => (
    <div
        className={`mt-6 flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[var(--violet-200)] pt-6 transition-all duration-500 delay-400 ${isMounted && !effectiveIsClosing
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-4"
            }`}
    >
        <Button
            type="button"
            variant="modalQuiet"
            onClick={onClose}
            disabled={isSubmitting || isLoading}
            className="flex items-center"
        >
            <ArrowLeft size={16} className="mr-2 shrink-0" />
            Cancelar
        </Button>

        {estadosValidosCount > 0 ? (
            <Button
                type="button"
                onClick={onConfirm}
                disabled={!selectedEstado || isSubmitting || isLoading}
                className="flex items-center"
                variant="light"
            >
                {isSubmitting || isLoading ? (
                    <div className="flex items-center gap-2">
                        <SpinnerLoader />
                        Actualizando...
                    </div>
                ) : (
                    <>
                        <Settings size={16} className="mr-2 shrink-0" />
                        Actualizar estado
                    </>
                )}
            </Button>
        ) : null}
    </div>
);
