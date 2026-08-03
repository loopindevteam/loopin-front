"use client";

import React from 'react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useModalA11y } from '@/hooks/useModalA11y';
import { useAdjustOnOpen } from '@/hooks/useAdjustOnOpen';
import { Percent, Gift } from 'lucide-react';
import { PromocionSubtipo } from '@/types/codigos';

export interface CuponModalStep2PromocionTipoProps {
    isOpen: boolean;
    onClose: () => void;
    onBack: () => void;
    onSelectSubtipo: (subtipo: PromocionSubtipo) => void;
}

export const CuponModalStep2PromocionTipo: React.FC<CuponModalStep2PromocionTipoProps> = ({
    isOpen,
    onClose,
    onBack,
    onSelectSubtipo
}) => {
    const { isMounted, isClosing: hookIsClosing } = useAnimatedModal(isOpen, onClose);
    const [isClosing, setIsClosing] = useAdjustOnOpen(isOpen);
    const effectiveIsClosing = isClosing || hookIsClosing;

    const choose = (subtipo: PromocionSubtipo) => {
        setIsClosing(true);
        onSelectSubtipo(subtipo);
    };

    const { containerRef } = useModalA11y({
        isOpen: isOpen && isMounted,
        onClose,
    });

    if (!isOpen && !isMounted) return null;

    return (
        <div
            className={`fixed inset-0 z-9999 flex items-center justify-center transition-opacity duration-300 ease-out ${isMounted && !effectiveIsClosing ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
            <button
                type="button"
                aria-label="Cerrar"
                className="absolute inset-0 w-full h-full border-0 p-0 bg-[var(--lp-color-overlay)] cursor-default"
                onClick={onClose}
            />
            <div
                ref={containerRef}
                role="dialog"
                aria-modal="true"
                aria-label="Tipo de promoción"
                tabIndex={-1}
                className={`relative bg-[var(--violet)] text-[var(--white)] rounded-[var(--lp-radius-lg)] p-4 sm:p-8 w-[95%] max-w-2xl max-h-[90dvh] overflow-y-auto shadow-xl transition-all duration-300 ${isMounted && !effectiveIsClosing
                    ? 'opacity-100 scale-100 translate-y-0'
                    : 'opacity-0 scale-95 translate-y-8'
                    }`}
            >
                <div
                    className={`flex items-center justify-between mb-4 transition-all duration-500 delay-100 ${isMounted && !effectiveIsClosing ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
                        }`}
                >
                    <div className="flex items-center gap-3">
                        <div className="bg-[var(--violet-200)] text-[var(--violet-600)] p-2 rounded-lg">
                            <Percent size={24} />
                        </div>
                        <div>
                            <span className="bg-[var(--violet-200)] text-[var(--violet-600)] px-3 py-1 rounded-lg font-bold text-sm">
                                PASO 2
                            </span>
                            <h2 className="text-2xl font-bold mt-1">Tipo de promoción</h2>
                        </div>
                    </div>
                    <button
                        type="button"
                        className="text-[var(--white)] hover:scale-110 transition-transform active:scale-90 p-2"
                        onClick={onClose}
                        aria-label="Cerrar"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div
                    className={`space-y-6 transition-all duration-500 delay-200 ${isMounted && !effectiveIsClosing ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
                        }`}
                >
                    <p className="text-center text-[var(--violet-100)] text-lg">
                        Elegí si el cupón aplica a productos regalo (cumpleaños) o al resto de productos con descuento
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <button
                            type="button"
                            className="bg-gradient-to-br from-pink-500 to-rose-600 rounded-xl p-6 text-left cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-2xl border-2 border-transparent hover:border-pink-300"
                            onClick={() => choose('cumpleanos')}
                        >
                            <div className="text-center">
                                <div className="bg-white/20 rounded-full p-4 inline-block mb-4">
                                    <Gift size={32} className="text-white" />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-3">Cumpleaños / regalo</h3>
                                <p className="text-pink-100 text-sm mb-4">
                                    Solo productos tipo regalo para cupones de cumpleaños
                                </p>
                                <div className="bg-white/20 rounded-lg p-3">
                                    <p className="text-white text-xs">
                                        En el siguiente paso verás únicamente productos regalo
                                    </p>
                                </div>
                                <div className="mt-4">
                                    <span className="inline-block bg-white text-rose-600 px-4 py-2 rounded-full text-sm font-bold">
                                        Seleccionar
                                    </span>
                                </div>
                            </div>
                        </button>

                        <button
                            type="button"
                            className="bg-gradient-to-br from-orange-500 to-red-600 rounded-xl p-6 text-left cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-2xl border-2 border-transparent hover:border-orange-300"
                            onClick={() => choose('descuento')}
                        >
                            <div className="text-center">
                                <div className="bg-white/20 rounded-full p-4 inline-block mb-4">
                                    <Percent size={32} className="text-orange-100" />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-3">Descuento</h3>
                                <p className="text-orange-100 text-sm mb-4">
                                    Promociones sobre productos que no son solo regalo
                                </p>
                                <div className="bg-white/20 rounded-lg p-3">
                                    <p className="text-orange-100 text-xs">
                                        Se excluyen los productos solo regalo; el resto puede elegirse
                                    </p>
                                </div>
                                <div className="mt-4">
                                    <span className="inline-block bg-white text-orange-600 px-4 py-2 rounded-full text-sm font-bold">
                                        Seleccionar
                                    </span>
                                </div>
                            </div>
                        </button>
                    </div>

                    <div className="mt-6 flex justify-start border-t border-[var(--violet-200)] pt-6">
                        <button
                            type="button"
                            onClick={onBack}
                            className="text-[var(--violet-100)] hover:text-white text-sm font-medium flex items-center gap-2"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            Volver al tipo de cupón
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
