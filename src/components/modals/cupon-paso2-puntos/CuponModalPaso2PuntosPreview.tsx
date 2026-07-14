"use client";

import React from "react";
import { Calendar, Coins, Ticket, Users } from "lucide-react";

interface CuponModalPaso2PuntosPreviewProps {
    isMounted: boolean;
    effectiveIsClosing: boolean;
    codigoValue: string;
    puntosValue: number | undefined;
    fechaValue: string;
    usosValue: number | undefined;
}

export const CuponModalPaso2PuntosPreview: React.FC<CuponModalPaso2PuntosPreviewProps> = ({
    isMounted,
    effectiveIsClosing,
    codigoValue,
    puntosValue,
    fechaValue,
    usosValue,
}) => {
    const displayCode = codigoValue || "TUCODIGO";
    const displayPoints = puntosValue ? puntosValue.toLocaleString() : "—";

    return (
        <div
            className={`flex h-full flex-col gap-6 transition-all duration-500 delay-200 ${
                isMounted && !effectiveIsClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
            }`}
        >
            <div className="bg-[var(--violet-600)] border border-[var(--violet-200)] rounded-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                    <Coins size={20} className="text-[var(--violet-200)]" />
                    <h3 className="text-lg font-semibold text-[var(--violet-100)]">
                        Información del cupón
                    </h3>
                </div>
                <div className="space-y-2 text-sm text-[var(--violet-300)]">
                    <p>• Los cupones de puntos otorgan puntos directamente al cliente</p>
                    <p>• Pueden ser canjeados múltiples veces hasta alcanzar el límite</p>
                    <p>• Los puntos se acumulan en la cuenta del cliente</p>
                </div>
            </div>

            <div className="flex-1">
                <h4 className="font-bold text-[var(--violet-100)] mb-3 flex items-center gap-2">
                    <Ticket size={16} />
                    Vista previa del cupón
                </h4>

                <div className="relative overflow-hidden rounded-xl bg-white text-[var(--violet)] shadow-[0_8px_24px_rgba(0,0,0,0.18)]">
                    {/* Perforated edge accents */}
                    <div
                        aria-hidden
                        className="pointer-events-none absolute left-0 top-1/2 z-10 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--violet)]"
                    />
                    <div
                        aria-hidden
                        className="pointer-events-none absolute right-0 top-1/2 z-10 size-5 translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--violet)]"
                    />

                    <div className="flex flex-col sm:flex-row">
                        {/* Stub */}
                        <div className="flex shrink-0 flex-col items-center justify-center gap-2 border-b border-dashed border-[var(--rose)]/40 bg-[var(--rose)] px-5 py-5 text-white sm:w-[7.5rem] sm:border-b-0 sm:border-r">
                            <Ticket size={28} strokeWidth={1.75} />
                            <span className="text-[10px] font-bold uppercase tracking-[0.18em]">
                                Cupón
                            </span>
                        </div>

                        {/* Body */}
                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 px-5 py-5">
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--rose)]/80">
                                    Cupón de puntos
                                </p>
                                <p
                                    className={`mt-1 break-all text-xl font-bold tracking-wide ${
                                        codigoValue ? "text-[var(--rose)]" : "text-[var(--violet)]/35"
                                    }`}
                                >
                                    {displayCode}
                                </p>
                            </div>

                            <div className="flex items-end justify-between gap-3">
                                <div className="flex items-center gap-2 rounded-lg bg-[var(--rose)]/10 px-3 py-2 text-[var(--rose)]">
                                    <Coins size={18} />
                                    <span className="text-lg font-bold leading-none">
                                        +{displayPoints}
                                    </span>
                                    <span className="text-xs font-medium opacity-80">puntos</span>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-dashed border-[var(--violet)]/15 pt-3 text-xs text-[var(--violet)]/65">
                                <span className="inline-flex items-center gap-1.5">
                                    <Calendar size={12} />
                                    {fechaValue
                                        ? `Válido hasta ${new Date(fechaValue).toLocaleDateString()}`
                                        : "Sin fecha"}
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Users size={12} />
                                    {usosValue ? `${usosValue} usos máx.` : "Sin límite"}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
