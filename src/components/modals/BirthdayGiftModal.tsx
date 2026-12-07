"use client";

import { useAnimatedModal } from "@/hooks/useAnimatedModal";
import { useModalA11y } from "@/hooks/useModalA11y";
import { useModalStore } from "@/stores/useModalStore";
import { m, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { useCodigoGenerado } from "@/hooks/useCodigoGenerado";
import ConfettiPiece from "@/components/birthday/ConfettiPiece";
import BirthdayGiftModalHeader from "@/components/modals/birthday-gift/BirthdayGiftModalHeader";
import BirthdayGiftModalContent from "@/components/modals/birthday-gift/BirthdayGiftModalContent";

export default function BirthdayGiftModal() {
    const isBirthdayModalOpen = useModalStore((state) => state.modalType === "birthday-gift");
    const closeBirthdayModal = useModalStore((state) => state.closeModal);

    const { isMounted, isClosing, handleClose, isVisible } = useAnimatedModal(isBirthdayModalOpen, closeBirthdayModal, 800);

    const [giftOpened, setGiftOpened] = useState(false);
    const [isOpening, setIsOpening] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);

    const {
        cuponesCumpleanos,
        loadingCumpleanos,
        errorCumpleanos,
        cargarCuponesCumpleanos
    } = useCodigoGenerado(
        null,
        "activos",
        null,
        null,
        false,
        false,
        true
    );

    useEffect(() => {
        if (isBirthdayModalOpen) {
            setGiftOpened(false);
            setIsOpening(false);
            setShowConfetti(false);
            cargarCuponesCumpleanos();
        }
    }, [isBirthdayModalOpen, cargarCuponesCumpleanos]);

    const handleGiftClick = () => {
        setIsOpening(true);
    };

    const handleOpenComplete = () => {
        setGiftOpened(true);
        setShowConfetti(true);
    };

    const { containerRef } = useModalA11y({
        isOpen: isBirthdayModalOpen && isMounted,
        onClose: handleClose,
    });

    if (!isMounted) return null;

    const getBirthdayMessage = () => {
        if (loadingCumpleanos) {
            return {
                title: "Verificando regalos...",
                subtitle: "Revisando si tenés sorpresas de cumpleaños",
                type: "loading" as const
            };
        }

        if (errorCumpleanos) {
            return {
                title: "¡Oops!",
                subtitle: "No pudimos verificar tus regalos de cumpleaños",
                type: "error" as const
            };
        }

        if (cuponesCumpleanos.length === 0) {
            return {
                title: "¡Todavía no tenés regalos!",
                subtitle: "Los regalos de cumpleaños aparecen en tu mes especial",
                type: "empty" as const
            };
        }

        return {
            title: giftOpened ? "¡Feliz cumpleaños!" : "¡Tenés un regalo!",
            subtitle: giftOpened
                ? `${cuponesCumpleanos.length} regalo${cuponesCumpleanos.length > 1 ? "s" : ""} especial${cuponesCumpleanos.length > 1 ? "es" : ""} para ti`
                : "Tocá el regalo para descubrir tu sorpresa",
            type: "gift" as const
        };
    };

    const message = getBirthdayMessage();

    return (
        <AnimatePresence>
            {(
                <div
                    className={`fixed inset-0 z-9999 flex items-start justify-center transition-opacity duration-500 ease-out ${isVisible ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
                    <button
                        type="button"
                        aria-label="Cerrar"
                        className="absolute inset-0 w-full h-full border-0 p-0 bg-[var(--lp-color-overlay)] cursor-default"
                        onClick={handleClose}
                    />
                    {showConfetti && (
                        <div className="fixed inset-0 pointer-events-none overflow-hidden">
                            {[...Array(100)].map((_, i) => (
                                <ConfettiPiece
                                    key={i}
                                    delay={i * 0.02}
                                    type={i % 3 === 0 ? "circle" : i % 3 === 1 ? "star" : "square"}
                                />
                            ))}
                        </div>
                    )}

                    <m.div
                        ref={containerRef}
                        role="dialog"
                        aria-modal="true"
                        aria-label={message.title}
                        tabIndex={-1}
                        className="relative w-full max-h-[70vh] overflow-y-auto overflow-x-hidden ring-1 ring-inset ring-white/10"
                        style={{
                            background: "var(--lp-gradient-brand)",
                            borderBottomLeftRadius: "var(--lp-radius-xl)",
                            borderBottomRightRadius: "var(--lp-radius-xl)",
                            boxShadow: "var(--lp-shadow-lg)",
                        }}
                        initial={{ y: "-100%", opacity: 0 }}
                        animate={{
                            y: isMounted && !isClosing ? "0%" : "-100%",
                            opacity: isMounted && !isClosing ? 1 : 0,
                        }}
                        transition={{
                            type: "spring",
                            damping: 20,
                            stiffness: 200,
                            duration: 0.8,
                        }}
                    >
                        <BirthdayGiftModalHeader
                            title={message.title}
                            subtitle={message.subtitle}
                            onClose={handleClose}
                        />

                        {cuponesCumpleanos.length > 0 && (
                            <BirthdayGiftModalContent
                                messageType={message.type}
                                giftOpened={giftOpened}
                                isOpening={isOpening}
                                cuponesCumpleanos={cuponesCumpleanos}
                                onGiftClick={handleGiftClick}
                                onOpenComplete={handleOpenComplete}
                                onRetry={cargarCuponesCumpleanos}
                                errorMessage={errorCumpleanos}
                            />
                        )}
                    </m.div>
                </div>
            )}
        </AnimatePresence>
    );
}
