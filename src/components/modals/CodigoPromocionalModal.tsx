"use client";

import { useCallback, useState } from "react";
import { useAnimatedModal } from "@/hooks/useAnimatedModal";
import { useModalA11y } from "@/hooks/useModalA11y";
import { useModalStore } from "@/stores/useModalStore";
import { useCodigoPromocionalStore } from "../../stores/useCodigoPromocionalState";
import { X, Calendar, Clock, Tag, Hash, Copy, Check, Info } from "lucide-react";
import { formatPromoDateLong } from "@/utils/imageUrl";
import toast from "react-hot-toast";

const CLOSE_ANIMATION_MS = 300;

export default function CodigoPromocionalModal() {
    const codigoPromocional = useCodigoPromocionalStore((state) => state.codigoPromocional);
    const clearCodigoPromocional = useCodigoPromocionalStore((state) => state.clearCodigoPromocional);

    const isCodigoPromocionalModalOpen = useModalStore((state) => state.modalType === "codigoPromocional");
    const closeCodigoPromocionalModal = useModalStore((state) => state.closeModal);

    const { isMounted, isClosing, handleClose, isVisible } = useAnimatedModal(
        isCodigoPromocionalModalOpen,
        closeCodigoPromocionalModal,
        CLOSE_ANIMATION_MS
    );

    const [copied, setCopied] = useState(false);

    const handleCopyCode = useCallback(async () => {
        if (!codigoPromocional?.cod_prom_publico) return;

        try {
            await navigator.clipboard.writeText(codigoPromocional.cod_prom_publico);
            setCopied(true);
            toast.success("Código copiado");
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error("No se pudo copiar el código");
        }
    }, [codigoPromocional?.cod_prom_publico]);

    const { containerRef } = useModalA11y({
        isOpen: isCodigoPromocionalModalOpen && isMounted,
        onClose: handleClose,
    });

    const shouldRender =
        codigoPromocional && (isCodigoPromocionalModalOpen || isMounted);
    if (!shouldRender) return null;

    const closeAndClearModal = () => {
        handleClose();
        setTimeout(() => clearCodigoPromocional(), CLOSE_ANIMATION_MS + 50);
    };

    const fechaEmision = formatPromoDateLong(codigoPromocional.cod_prom_fecha_emision);
    const fechaExpiracion = formatPromoDateLong(codigoPromocional.cod_prom_fecha_expiracion);

    return (
        <div
            className={`fixed inset-0 z-99 flex items-center justify-center transition-opacity duration-300 ease-out ${isVisible ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
            <button
                type="button"
                aria-label="Cerrar"
                className="absolute inset-0 w-full h-full border-0 p-0 bg-[var(--lp-color-overlay)] cursor-default"
                onClick={closeAndClearModal}
            />
            <div
                ref={containerRef}
                role="dialog"
                aria-modal="true"
                aria-label="Código promocional"
                tabIndex={-1}
                className={`relative bg-[var(--violet)] text-[var(--white)] rounded-[var(--lp-radius-lg)] p-4 sm:p-8 w-[90%] max-w-md max-h-[90dvh] overflow-y-auto shadow-xl transition-all duration-300 ${isMounted && !isClosing
                        ? "opacity-100 scale-100 translate-y-0"
                        : "opacity-0 scale-95 translate-y-8"
                    }`}
            >
                <button type="button"
                    className="absolute top-4 right-4 text-[var(--white)] hover:scale-110 transition-transform active:scale-90"
                    onClick={closeAndClearModal}
                >
                    <X size={24} className="hover:rotate-90 transition-transform duration-200" />
                </button>

                <div className="flex flex-col gap-6">
                    <h2
                        className={`text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight transition-all duration-500 delay-150 ${isMounted && !isClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
                            }`}
                    >
                        {codigoPromocional.pro_nom}
                    </h2>

                    <div
                        className={`flex flex-col gap-2 transition-all duration-500 delay-200 ${isMounted && !isClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <Tag size={16} className="text-[var(--violet-100)]" />
                            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--violet-100)]">Código promocional</p>
                        </div>
                        <div className="relative rounded-xl border border-[var(--violet-200)] bg-[var(--violet-600)]/80 px-4 py-3 shadow-sm">
                            <p className="text-3xl font-extrabold tracking-[0.2em] text-center pr-10">
                                {codigoPromocional.cod_prom_publico}
                            </p>
                            <button
                                type="button"
                                onClick={handleCopyCode}
                                aria-label={copied ? "Código copiado" : "Copiar código"}
                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-[var(--violet-100)] transition-colors hover:bg-white/10 hover:text-white active:scale-95"
                            >
                                {copied ? (
                                    <Check size={20} className="text-green-300" />
                                ) : (
                                    <Copy size={20} />
                                )}
                            </button>
                            {copied && (
                                <p className="mt-1 text-center text-xs font-medium text-green-300">
                                    ¡Copiado!
                                </p>
                            )}
                        </div>
                    </div>

                    <div
                        className={`space-y-4 rounded-xl border border-[var(--violet-200)]/70 bg-[var(--violet-700)]/25 p-4 transition-all duration-500 delay-250 ${isMounted && !isClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
                            }`}
                    >
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                                <Calendar size={16} className="text-[var(--violet-100)]" />
                                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--violet-100)]">Fecha de emisión</p>
                            </div>
                            <p className="text-sm sm:text-base font-bold leading-snug pl-6">{fechaEmision}</p>
                        </div>

                        <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                                <Clock size={16} className="text-[var(--violet-100)]" />
                                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--violet-100)]">Válido hasta</p>
                            </div>
                            <p className="text-sm sm:text-base font-bold leading-snug pl-6">{fechaExpiracion}</p>
                        </div>

                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <Hash size={16} className="text-[var(--violet-100)]" />
                                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--violet-100)]">Usos máximos</p>
                            </div>
                            <p className="text-sm sm:text-base font-bold text-right">{codigoPromocional.cod_prom_uso_max} personas</p>
                        </div>
                    </div>

                    <div
                        className={`flex flex-col gap-2 transition-all duration-500 delay-300 ${isMounted && !isClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <Info size={16} className="text-[var(--violet-100)]" />
                            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--violet-100)]">
                                ¿Cómo canjearlo?
                            </p>
                        </div>
                        <div className="rounded-lg border border-[var(--violet-200)]/70 bg-[var(--violet-700)]/20 px-3 py-3 text-sm text-[var(--violet-100)]">
                            Presentá este código promocional al gerente o cajero para aplicar la promoción.
                        </div>
                    </div>

                    {
                        codigoPromocional.cod_prom_tyc &&
                        <div className={`rounded-md border border-red-200/40 bg-red-200/10 px-3 py-2 text-xs text-red-100 transition-all duration-500 delay-300 ${isMounted && !isClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
                            }`}>
                            <p className="font-semibold uppercase tracking-wide">Términos y condiciones</p>
                            <p>{codigoPromocional.cod_prom_tyc}</p>
                        </div>
                    }
                </div>
            </div>
        </div>
    );
}
