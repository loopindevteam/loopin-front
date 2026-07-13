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
    <div className={`transition-all duration-500 delay-300 ${isMounted && !effectiveIsClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}>
        <p className="cupon-modal-section-label mb-2">Resumen</p>
        <div className="rounded-lg border border-white/20 bg-white/10 p-3 backdrop-blur-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-lg font-bold text-white">{previewDesc}</span>
                <span className="text-[10px] uppercase tracking-wide text-white/70">cupón</span>
            </div>
            {productoSeleccionado && (
                <p className="mt-1 truncate text-xs text-white/75">{productoSeleccionado.pro_nom}</p>
            )}
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-white/65">
                {fechaValue && (
                    <span>Hasta {new Date(fechaValue).toLocaleDateString()}</span>
                )}
                {usosValue != null && <span>· {usosValue} usos máx.</span>}
            </div>
        </div>
    </div>
);
