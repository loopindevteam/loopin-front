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
        className={`w-full min-w-0 transition-all duration-500 delay-300 ${
            isMounted && !effectiveIsClosing
                ? "opacity-100 translate-y-0"
                : "opacity-0 -translate-y-4"
        }`}
    >
        <p className="cupon-modal-section-label">Resumen</p>
        <div className="w-full rounded-xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-baseline justify-between gap-3">
                <span className="text-2xl font-bold tracking-tight text-white">
                    {previewDesc}
                </span>
                <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-white/70">
                    Cupón
                </span>
            </div>
            {productoSeleccionado ? (
                <p className="mt-2 truncate text-sm text-white/80">
                    {productoSeleccionado.pro_nom}
                </p>
            ) : null}
            <div className="mt-3 space-y-1 border-t border-white/15 pt-3 text-xs text-white/70">
                {fechaValue ? (
                    <p>Hasta {new Date(fechaValue).toLocaleDateString("es-AR")}</p>
                ) : null}
                {usosValue != null ? <p>{usosValue} usos máximos</p> : null}
            </div>
        </div>
    </div>
);
