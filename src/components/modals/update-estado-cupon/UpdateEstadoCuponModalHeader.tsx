"use client";

import React from "react";
import { Settings } from "lucide-react";

interface UpdateEstadoCuponModalHeaderProps {
    isMounted: boolean;
    effectiveIsClosing: boolean;
    isSubmitting: boolean;
    isLoading: boolean;
    onClose: () => void;
}

export const UpdateEstadoCuponModalHeader: React.FC<UpdateEstadoCuponModalHeaderProps> = ({
    isMounted,
    effectiveIsClosing,
    isSubmitting,
    isLoading,
    onClose,
}) => (
    <div
        className={`mb-4 flex shrink-0 items-center justify-between transition-all duration-500 delay-100 ${isMounted && !effectiveIsClosing
                ? "opacity-100 translate-y-0"
                : "opacity-0 -translate-y-4"
            }`}
    >
        <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="shrink-0 rounded-lg bg-[var(--violet-200)] p-2 text-[var(--violet-600)]">
                <Settings size={24} />
            </div>
            <div className="min-w-0">
                <span className="inline-block rounded-lg bg-[var(--violet-200)] px-3 py-1 text-sm font-bold text-[var(--violet-600)]">
                    Estado
                </span>
                <h2 className="mt-1 text-2xl font-bold text-[var(--white)]">Cambiar estado</h2>
                <p className="text-sm text-[var(--violet-100)]">
                    Actualizar el estado del cupón
                </p>
            </div>
        </div>

        <button
            type="button"
            className="shrink-0 p-2 text-[var(--white)] transition-transform hover:scale-110 active:scale-90"
            onClick={onClose}
            disabled={isSubmitting || isLoading}
            aria-label="Cerrar"
        >
            <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                />
            </svg>
        </button>
    </div>
);
