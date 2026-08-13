"use client";

import React from "react";
import { CheckCircle } from "lucide-react";

interface CanjeModalPaso2HeaderProps {
    isMounted: boolean;
    isClosing: boolean;
    esCodigoCliente: boolean;
    isLoading: boolean;
    onClose: () => void;
}

export const CanjeModalPaso2Header: React.FC<CanjeModalPaso2HeaderProps> = ({
    isMounted,
    isClosing,
    esCodigoCliente,
    isLoading,
    onClose,
}) => (
    <div
        className={`flex items-center justify-between mb-6 transition-all duration-500 delay-100 ${isMounted && !isClosing
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-4"
            }`}
    >
        <div className="flex items-center gap-3 text-left">
            <div className="bg-green-200 text-green-800 p-2 rounded-lg flex-shrink-0">
                <CheckCircle size={24} />
            </div>
            <div>
                <span className="bg-[var(--violet-200)] text-[var(--violet-600)] px-3 py-1 rounded-lg font-bold text-sm">
                    PASO 2
                </span>
                <h2 className="text-2xl font-bold mt-1">Confirmar canje</h2>
                <p className="text-[var(--violet-200)] text-sm mt-1">
                    {esCodigoCliente ? "Canje por puntos" : "Canje promocional"}
                </p>
            </div>
        </div>

        <button type="button"
            className="text-[var(--white)] hover:scale-110 transition-transform active:scale-90 p-2"
            onClick={onClose}
            disabled={isLoading}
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
