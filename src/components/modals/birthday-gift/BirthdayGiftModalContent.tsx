"use client";

import { X, Calendar } from "lucide-react";
import { m } from "framer-motion";
import SuperAnimatedGift from "@/components/birthday/SuperAnimatedGift";
import BirthdayCuponCard from "@/components/birthday/BirthdayCuponCard";
import type { CuponCumpleanos } from "@/types/codigos";

interface BirthdayGiftModalContentProps {
    messageType: "loading" | "error" | "empty" | "gift";
    giftOpened: boolean;
    cuponesCumpleanos: CuponCumpleanos[];
    onGiftClick: () => void;
    onRetry: () => void;
}

export default function BirthdayGiftModalContent({
    messageType,
    giftOpened,
    cuponesCumpleanos,
    onGiftClick,
    onRetry,
}: BirthdayGiftModalContentProps) {
    return (
        <div className="p-8 bg-white">
            {messageType === "loading" && (
                <div className="text-center">
                    <m.div
                        className="w-16 h-16 border-4 border-violet rounded-full border-t-transparent mx-auto mb-6"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    <p className="text-gray-600 text-lg">Cargando regalos mágicos...</p>
                </div>
            )}

            {messageType === "error" && (
                <div className="text-center">
                    <m.div
                        className="text-rose mb-6"
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", damping: 10 }}
                    >
                        <X size={60} className="mx-auto" />
                    </m.div>
                    <p className="text-gray-600 mb-6 text-lg">Algo salió mal con la magia...</p>
                    <m.button
                        onClick={onRetry}
                        className="px-6 py-3 bg-gradient-to-r from-violet to-rose text-white rounded-2xl font-semibold shadow-lg"
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        style={{ boxShadow: "0 10px 30px rgba(123,97,255,0.3)" }}
                    >
                        Intentar de nuevo
                    </m.button>
                </div>
            )}

            {messageType === "empty" && (
                <div className="text-center">
                    <m.div
                        className="text-gray-400 mb-6"
                        initial={{ scale: 0.95, opacity: 0, rotate: -180 }}
                        animate={{ scale: 1, opacity: 1, rotate: 0 }}
                        transition={{ type: "spring", damping: 15 }}
                    >
                        <Calendar size={60} className="mx-auto" />
                    </m.div>
                    <p className="text-gray-600 text-lg">Los regalos mágicos aparecen en tu mes especial</p>
                </div>
            )}

            {messageType === "gift" && (
                <div className="space-y-8">
                    {!giftOpened && (
                        <m.div
                            className="cursor-pointer"
                            onClick={onGiftClick}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <SuperAnimatedGift
                                isOpening={giftOpened}
                                onOpenComplete={() => {}}
                            />
                            <m.p
                                className="text-center text-gray-600 font-medium"
                                animate={{ opacity: [0.7, 1, 0.7] }}
                                transition={{ duration: 2, repeat: Infinity }}
                            >
                                ¡Toca para abrir! ✨
                            </m.p>
                        </m.div>
                    )}

                    {giftOpened && (
                        <m.div
                            className="space-y-6 grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-4"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5 }}
                        >
                            {cuponesCumpleanos.map((cupon, index) => (
                                <BirthdayCuponCard
                                    key={cupon.cod_prom_publico}
                                    cupon={cupon}
                                    index={index}
                                />
                            ))}
                        </m.div>
                    )}

                    {cuponesCumpleanos.length === 0 && (
                        <div className="text-center">
                            <SuperAnimatedGift
                                isOpening={false}
                                onOpenComplete={() => {}}
                            />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
