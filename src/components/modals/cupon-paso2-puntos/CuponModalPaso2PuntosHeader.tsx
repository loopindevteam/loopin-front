"use client";

import React from "react";
import { Coins } from "lucide-react";

interface CuponModalPaso2PuntosHeaderProps {
    isMounted: boolean;
    effectiveIsClosing: boolean;
    isSubmitting: boolean;
    isLoading: boolean;
    onClose: () => void;
}

export const CuponModalPaso2PuntosHeader: React.FC<CuponModalPaso2PuntosHeaderProps> = ({
    isMounted,
    effectiveIsClosing,
    isSubmitting,
    isLoading,
    onClose,
}) => (
    <div className={`flex items-center justify-between mb-4 transition-all duration-500 delay-100 ${isMounted && !effectiveIsClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}>
        <div className="flex items-center gap-3">
            <div className="bg-[var(--violet-200)] text-[var(--violet-600)] p-2 rounded-lg">
                <Coins size={24} />
            </div>
            <div>
                <span className="bg-[var(--violet-200)] text-[var(--violet-600)] px-3 py-1 rounded-lg font-bold text-sm">
                    PASO 2
                </span>
                <h2 className="text-2xl font-bold mt-1">Configurar cupón de puntos</h2>
            </div>
        </div>

        <button type="button"
            aria-label="Cerrar"
            className="text-[var(--white)] hover:scale-110 transition-transform active:scale-90 p-2"
            onClick={onClose}
            disabled={isSubmitting || isLoading}
        >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
        </button>
    </div>
);
