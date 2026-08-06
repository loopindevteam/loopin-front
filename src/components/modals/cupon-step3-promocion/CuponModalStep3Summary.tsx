"use client";

import React from "react";
import { Product } from "@/types/product";

interface CuponModalStep3SummaryProps {
    isMounted: boolean;
    effectiveIsClosing: boolean;
    previewDesc: string;
    productoSeleccionado: Product | null;
    fechaValue: string;
    usosValue: number | null | undefined;
}

export const CuponModalStep3Summary: React.FC<CuponModalStep3SummaryProps> = ({
    isMounted,
    effectiveIsClosing,
    previewDesc,
    productoSeleccionado,
    fechaValue,
    usosValue,
}) => (
    <div
        className={`w-full min-w-0 transition-opacity duration-300 ${
            isMounted && !effectiveIsClosing ? "opacity-100" : "opacity-0"
        }`}
    >
        <p className="cupon-modal-section-label">Resumen</p>
        <div className="w-full rounded-[var(--lp-radius-md)] border border-[var(--lp-color-reward-border)] bg-[var(--lp-color-reward-surface)] p-4">
            <div className="flex items-baseline justify-between gap-3">
                <span className="text-xl font-bold tracking-tight text-[var(--lp-color-reward)]">
                    {previewDesc}
                </span>
                <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-[var(--lp-color-reward)]/70">
                    Cupón
                </span>
            </div>
            {productoSeleccionado ? (
                <p className="mt-2 truncate text-sm text-[var(--lp-color-text-secondary)]">
                    {productoSeleccionado.pro_nom}
                </p>
            ) : null}
            <div className="mt-3 space-y-1 border-t border-[var(--lp-color-border)] pt-3 text-xs text-[var(--lp-color-text-secondary)]">
                {fechaValue ? (
                    <p>Hasta {new Date(fechaValue).toLocaleDateString("es-AR")}</p>
                ) : null}
                {usosValue != null ? <p>{usosValue} usos máximos</p> : null}
            </div>
        </div>
    </div>
);
