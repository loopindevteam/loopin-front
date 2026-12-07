"use client";

import { X, Calendar, Sparkles } from "lucide-react";
import { m } from "framer-motion";
import SuperAnimatedGift from "@/components/birthday/SuperAnimatedGift";
import BirthdayCuponCard from "@/components/birthday/BirthdayCuponCard";
import { promoSlideClass, promoSliderTrackClass } from "@/components/promoSliderClasses";
import type { CuponCumpleanos } from "@/types/codigos";
import { errorMessageOf } from "@/lib/ui/notifyError";

const BIRTHDAY_GIFT_ERROR_FALLBACK =
    "No pudimos traer tus regalos. Intentá de nuevo en unos minutos.";

interface BirthdayGiftModalContentProps {
    messageType: "loading" | "error" | "empty" | "gift";
    giftOpened: boolean;
    isOpening: boolean;
    cuponesCumpleanos: CuponCumpleanos[];
    onGiftClick: () => void;
    onOpenComplete: () => void;
    onRetry: () => void;
    /** Motivo del error al cargar los regalos. */
    errorMessage?: string | null;
}

export default function BirthdayGiftModalContent({
    messageType,
    giftOpened,
    isOpening,
    cuponesCumpleanos,
    onGiftClick,
    onOpenComplete,
    onRetry,
    errorMessage = null,
}: BirthdayGiftModalContentProps) {
    return (
        <div className="p-4 sm:p-8 pt-2 sm:pt-4">
            {messageType === "loading" && (
                <div className="text-center">
                    <m.div
                        className="mx-auto mb-6 size-16 rounded-full border-4 border-white/40 border-t-transparent"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    <p className="text-lg text-white/90">Cargando regalos mágicos...</p>
                </div>
            )}

            {messageType === "error" && (
                <div className="text-center">
                    <m.div
                        className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full border border-white/15 bg-white/10"
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", damping: 10 }}
                    >
                        <X size={30} className="text-white" strokeWidth={1.75} />
                    </m.div>
                    <p className="mb-6 text-base text-white/90" role="alert">
                        {errorMessageOf(errorMessage, BIRTHDAY_GIFT_ERROR_FALLBACK)}
                    </p>
                    <m.button
                        onClick={onRetry}
                        className="rounded-[var(--lp-radius-md)] border border-white/15 bg-white/10 px-6 py-3 font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                        whileHover={{ scale: 1.03, y: -2 }}
                        whileTap={{ scale: 0.97 }}
                    >
                        Intentar de nuevo
                    </m.button>
                </div>
            )}

            {messageType === "empty" && (
                <div className="text-center">
                    <m.div
                        className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full border border-white/15 bg-white/10"
                        initial={{ scale: 0.95, opacity: 0, rotate: -12 }}
                        animate={{ scale: 1, opacity: 1, rotate: 0 }}
                        transition={{ type: "spring", damping: 15 }}
                    >
                        <Calendar size={30} className="text-white/80" strokeWidth={1.75} />
                    </m.div>
                    <p className="text-lg text-white/90">
                        Los regalos mágicos aparecen en tu mes especial
                    </p>
                </div>
            )}

            {messageType === "gift" && (
                <div className="space-y-6">
                    {!giftOpened && (
                        <m.div
                            className={isOpening ? "" : "cursor-pointer"}
                            onClick={isOpening ? undefined : onGiftClick}
                            whileHover={isOpening ? undefined : { scale: 1.02 }}
                            whileTap={isOpening ? undefined : { scale: 0.98 }}
                        >
                            <SuperAnimatedGift
                                isOpening={isOpening}
                                onOpenComplete={onOpenComplete}
                            />
                            <m.p
                                className="flex items-center justify-center gap-1.5 text-center font-medium text-white/90"
                                animate={{ opacity: isOpening ? 0 : [0.7, 1, 0.7] }}
                                transition={{ duration: 2, repeat: isOpening ? 0 : Infinity }}
                            >
                                <Sparkles size={16} className="text-white/80" />
                                ¡Toca para abrir!
                            </m.p>
                        </m.div>
                    )}

                    {giftOpened && (
                        <m.div
                            className="w-full min-w-0"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.4 }}
                        >
                            <div
                                className={`${promoSliderTrackClass} md:justify-center`}
                            >
                                {cuponesCumpleanos.map((cupon, index) => (
                                    <div
                                        key={`${cupon.cod_prom_publico}-${cupon.suc_nom}-${cupon.cod_prom_nom}-${index}`}
                                        className={promoSlideClass}
                                    >
                                        <BirthdayCuponCard cupon={cupon} index={index} />
                                    </div>
                                ))}
                            </div>
                        </m.div>
                    )}
                </div>
            )}
        </div>
    );
}
