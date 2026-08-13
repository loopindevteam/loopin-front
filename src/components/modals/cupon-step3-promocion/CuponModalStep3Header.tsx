"use client";

import React from "react";
import { Percent } from "lucide-react";
import { Product } from "@/types/product";

interface CuponModalStep3HeaderProps {
    isMounted: boolean;
    effectiveIsClosing: boolean;
    stepBadge: string;
    productoSeleccionado: Product | null;
    isSubmitting: boolean;
    isLoading: boolean;
    onClose: () => void;
}

export const CuponModalStep3Header: React.FC<CuponModalStep3HeaderProps> = ({
    isMounted,
    effectiveIsClosing,
    stepBadge,
    productoSeleccionado,
    isSubmitting,
    isLoading,
    onClose,
}) => (
    <div className={`mb-4 flex items-center justify-between transition-all duration-500 delay-100 ${isMounted && !effectiveIsClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}>
        <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="shrink-0 rounded-lg bg-[var(--violet-200)] p-2 text-[var(--violet-600)]">
                <Percent size={24} />
            </div>
            <div className="min-w-0">
                <span className="inline-block rounded-lg bg-[var(--violet-200)] px-3 py-1 text-sm font-bold text-[var(--violet-600)]">
                    {stepBadge}
                </span>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl font-bold text-[var(--white)]">
                        Configurar cupón promocional
                    </h2>
                    {productoSeleccionado && (
                        <span className="cupon-modal-product-pill max-w-[min(14rem,55vw)]" title={productoSeleccionado.pro_nom}>
                            {productoSeleccionado.pro_nom}
                        </span>
                    )}
                </div>
            </div>
        </div>
        <button
            className="shrink-0 text-[var(--white)] hover:scale-110 transition-transform active:scale-90 p-2"
            onClick={onClose}
            disabled={isSubmitting || isLoading}
            type="button"
            aria-label="Cerrar"
        >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
        </button>
    </div>
);
