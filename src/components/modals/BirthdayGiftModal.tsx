"use client";

import { useAnimatedModal } from "@/hooks/useAnimatedModal";
import { useModalStore } from "@/stores/useModalStore";
import { X, Gift, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { useCodigoGenerado } from "@/hooks/useCodigoGenerado";
import ConfettiPiece from "../birthday/ConfettiPiece";
import SuperAnimatedGift from "../birthday/SuperAnimatedGift";
import BirthdayCuponCard from "../birthday/BirthdayCuponCard";

export default function BirthdayGiftModal() {
    const isBirthdayModalOpen = useModalStore((state) => state.modalType === "birthday-gift");
    const closeBirthdayModal = useModalStore((state) => state.closeModal);

    const { isMounted, isClosing, handleClose } = useAnimatedModal(isBirthdayModalOpen, closeBirthdayModal, 800);

    const [giftOpened, setGiftOpened] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);
    const [showCoupons, setShowCoupons] = useState(false);

    // 🎂 Hook para cupones de cumpleaños
    const {
        cuponesCumpleanos,
        loadingCumpleanos,
        errorCumpleanos,
        cargarCuponesCumpleanos
    } = useCodigoGenerado(
        null, // producto
        'activos', // tipo
        null, // neg_id
        null, // suc_id
        false, // enableCodigosPromocionales
        false, // autoGenerate
        true // enableCuponesCumpleanos = true ✅
    );

    // Reset state when modal opens
    useEffect(() => {
        if (isBirthdayModalOpen) {
            setGiftOpened(false);
            setShowConfetti(false);
            setShowCoupons(false);
            // Recargar cupones cuando se abre el modal
            cargarCuponesCumpleanos();
        }
    }, [isBirthdayModalOpen, cargarCuponesCumpleanos]);

    const handleGiftClick = () => {
        setGiftOpened(true);
        setShowConfetti(true);
    };

    const handleOpenComplete = () => {
        setShowCoupons(true);
    };

if (!isMounted) return null;

    const getBirthdayMessage = () => {
        if (loadingCumpleanos) {
            return {
                title: "Verificando regalos...",
                subtitle: "Revisando si tienes sorpresas de cumpleaños",
                type: "loading"
            };
        }

        if (errorCumpleanos) {
            return {
                title: "¡Oops!",
                subtitle: "No pudimos verificar tus regalos de cumpleaños",
                type: "error"
            };
        }

        if (cuponesCumpleanos.length === 0) {
            return {
                title: "¡Aún no tienes regalos!",
                subtitle: "Los regalos de cumpleaños aparecen en tu mes especial",
                type: "empty"
            };
        }

        return {
            title: giftOpened ? "¡Feliz Cumpleaños! 🎉" : "¡Tienes un regalo!",
            subtitle: giftOpened
                ? `${cuponesCumpleanos.length} regalo${cuponesCumpleanos.length > 1 ? 's' : ''} especial${cuponesCumpleanos.length > 1 ? 'es' : ''} para ti`
                : "Tocá el regalo para descubrir tu sorpresa",
            type: "gift"
        };
    };

    const message = getBirthdayMessage();

    return (
        <AnimatePresence>
            {(
                <div
                    className={`fixed inset-0 z-9999 flex items-start justify-center transition-all duration-500 ${isMounted ? "opacity-100" : "opacity-0"
                        } ${isClosing ? "backdrop-blur-none bg-black/0" : "backdrop-blur-md bg-black/60"}`}
                    onClick={handleClose}
                >
                    {/* Confetti súper mejorado */}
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

                    {/* Modal desde arriba */}
                    {/* Modal desde arriba */}
                    <motion.div
                        className="relative bg-white w-full shadow-2xl overflow-hidden max-h-[70vh] overflow-y-auto"
                        style={{
                            borderBottomLeftRadius: '3rem',
                            borderBottomRightRadius: '3rem'
                        }}
                        initial={{ y: "-100%", opacity: 0 }}
                        animate={{
                            y: isMounted && !isClosing ? "0%" : "-100%",
                            opacity: isMounted && !isClosing ? 1 : 0
                        }}
                        transition={{
                            type: "spring",
                            damping: 20,
                            stiffness: 200,
                            duration: 0.8
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header con gradiente de la app */}
                        <div
                            className="p-8 relative overflow-hidden"
                            style={{
                                background: 'linear-gradient(135deg, var(--violet) 0%, var(--rose) 100%)'
                            }}
                        >
                            {/* Elementos decorativos de fondo */}
                            <div className="absolute inset-0 opacity-20">
                                {[...Array(20)].map((_, i) => (
                                    <motion.div
                                        key={i}
                                        className="absolute w-2 h-2 bg-white rounded-full"
                                        style={{
                                            left: `${Math.random() * 100}%`,
                                            top: `${Math.random() * 100}%`,
                                        }}
                                        animate={{
                                            scale: [0, 1, 0],
                                            opacity: [0, 1, 0]
                                        }}
                                        transition={{
                                            duration: 3,
                                            delay: i * 0.2,
                                            repeat: Infinity,
                                            ease: "easeInOut"
                                        }}
                                    />
                                ))}
                            </div>

                            <button
                                className="absolute top-6 right-6 text-white/80 hover:text-white hover:scale-110 transition-all duration-200 z-20"
                                onClick={handleClose}
                            >
                                <X size={28} />
                            </button>

                            <div className="text-center text-white relative z-10">
                                <motion.div
                                    initial={{ scale: 0, rotate: -180 }}
                                    animate={{ scale: 1, rotate: 0 }}
                                    transition={{ delay: 0.3, type: "spring", damping: 12 }}
                                    className="mb-6"
                                >
                                    <Gift size={60} className="mx-auto text-yellow-300 drop-shadow-lg" />
                                </motion.div>

                                <motion.h2
                                    className="text-3xl font-bold mb-3 drop-shadow-lg"
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.4, duration: 0.6 }}
                                >
                                    {message.title}
                                </motion.h2>

                                <motion.p
                                    className="text-white/90 text-lg"
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5, duration: 0.6 }}
                                >
                                    {message.subtitle}
                                </motion.p>
                            </div>
                        </div>

                        {/* Content */}
                        {
                            cuponesCumpleanos.length > 0 &&
                            <div className="p-8 bg-white">
                                {message.type === "loading" && (
                                    <div className="text-center">
                                        <motion.div
                                            className="w-16 h-16 border-4 border-violet rounded-full border-t-transparent mx-auto mb-6"
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                        />
                                        <p className="text-gray-600 text-lg">Cargando regalos mágicos...</p>
                                    </div>
                                )}

                                {message.type === "error" && (
                                    <div className="text-center">
                                        <motion.div
                                            className="text-rose mb-6"
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{ type: "spring", damping: 10 }}
                                        >
                                            <X size={60} className="mx-auto" />
                                        </motion.div>
                                        <p className="text-gray-600 mb-6 text-lg">Algo salió mal con la magia...</p>
                                        <motion.button
                                            onClick={cargarCuponesCumpleanos}
                                            className="px-6 py-3 bg-gradient-to-r from-violet to-rose text-white rounded-2xl font-semibold shadow-lg"
                                            whileHover={{ scale: 1.05, y: -2 }}
                                            whileTap={{ scale: 0.95 }}
                                            style={{ boxShadow: '0 10px 30px rgba(123,97,255,0.3)' }}
                                        >
                                            Intentar de nuevo
                                        </motion.button>
                                    </div>
                                )}

                                {message.type === "empty" && (
                                    <div className="text-center">
                                        <motion.div
                                            className="text-gray-400 mb-6"
                                            initial={{ scale: 0, rotate: -180 }}
                                            animate={{ scale: 1, rotate: 0 }}
                                            transition={{ type: "spring", damping: 15 }}
                                        >
                                            <Calendar size={60} className="mx-auto" />
                                        </motion.div>
                                        <p className="text-gray-600 text-lg">Los regalos mágicos aparecen en tu mes especial</p>
                                    </div>
                                )}

                                {message.type === "gift" && (
                                    <div className="space-y-8">
                                        {!giftOpened && (
                                            <motion.div
                                                className="cursor-pointer"
                                                onClick={handleGiftClick}
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                            >
                                                <SuperAnimatedGift
                                                    isOpening={giftOpened}
                                                    onOpenComplete={handleOpenComplete}
                                                />
                                                <motion.p
                                                    className="text-center text-gray-600 font-medium"
                                                    animate={{ opacity: [0.7, 1, 0.7] }}
                                                    transition={{ duration: 2, repeat: Infinity }}
                                                >
                                                    ¡Toca para abrir! ✨
                                                </motion.p>
                                            </motion.div>
                                        )}

                                        {giftOpened && (
                                            <motion.div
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
                                            </motion.div>
                                        )}

                                        {cuponesCumpleanos.length === 0 && (
                                            <div className="text-center">
                                                <SuperAnimatedGift
                                                    isOpening={false}
                                                    onOpenComplete={() => { }}
                                                />
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        }
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}