"use client";

import React from "react";
import { Coins, Gift } from "lucide-react";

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
}) => (
    <div className={`transition-all duration-500 delay-200 ${isMounted && !effectiveIsClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}>
        {codigoValue && (
            <div>
                <h4 className="font-bold text-[var(--violet-100)] mb-3 flex items-center gap-2">
                    <Gift size={16} />
                    Vista previa del cupón
                </h4>
                <div className="bg-gradient-to-r from-[var(--rose)] to-[var(--rose-100)] rounded-xl p-1">
                    <div className="bg-white rounded-lg p-6">
                        <div className="text-center">
                            <div className="text-3xl mb-3">💰</div>
                            <div className="text-2xl font-bold text-[var(--rose)] mb-1">
                                {codigoValue}
                            </div>
                            <div className="text-sm text-gray-600 mb-2">
                                Cupón de puntos
                            </div>
                            {puntosValue && (
                                <div className="text-lg font-bold text-[var(--rose)] mb-2">
                                    +{puntosValue.toLocaleString()} puntos
                                </div>
                            )}
                            {fechaValue && (
                                <div className="text-xs text-gray-500 mt-1">
                                    Válido hasta: {new Date(fechaValue).toLocaleDateString()}
                                </div>
                            )}
                            {usosValue && (
                                <div className="text-xs text-gray-500">
                                    Usos máximos: {usosValue}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        )}

        <div className="mt-6 bg-[var(--violet-600)] border border-[var(--violet-200)] rounded-xl p-6">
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
    </div>
);
