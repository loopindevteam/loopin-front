import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import ExplosionParticle from "./ExplosionParticle";

const SuperAnimatedGift = ({ isOpening, onOpenComplete }: {
    isOpening: boolean;
    onOpenComplete: () => void;
}) => {
    const [showExplosion, setShowExplosion] = useState(false);

    useEffect(() => {
        if (isOpening) {
            // Mostrar explosión después de 0.8s
            const explosionTimer = setTimeout(() => setShowExplosion(true), 800);
            // Completar después de 2s
            const completeTimer = setTimeout(onOpenComplete, 2000);

            return () => {
                clearTimeout(explosionTimer);
                clearTimeout(completeTimer);
            };
        }
    }, [isOpening, onOpenComplete]);

    return (
        <div className="relative w-40 h-40 mx-auto mb-8">
            {/* Partículas de explosión */}
            {showExplosion && (
                <div className="absolute inset-0 flex items-center justify-center">
                    {[...Array(20)].map((_, i) => (
                        <ExplosionParticle
                            key={i}
                            delay={i * 0.05}
                            angle={(i / 20) * Math.PI * 2}
                        />
                    ))}
                </div>
            )}

            {/* Base del regalo con sombra */}
            <motion.div
                className="absolute inset-2 bg-gradient-to-br from-red-500 via-red-600 to-red-700 rounded-2xl shadow-2xl"
                animate={isOpening ? {
                    scale: [1, 1.1, 1.05],
                    rotate: [0, -3, 3, -2, 2, 0],
                    y: [0, -10, 0]
                } : {
                    y: [0, -5, 0],
                    scale: [1, 1.02, 1]
                }}
                transition={{
                    duration: isOpening ? 0.8 : 2,
                    ease: "easeInOut",
                    repeat: isOpening ? 0 : Infinity
                }}
                style={{
                    boxShadow: '0 20px 40px rgba(0,0,0,0.3), 0 0 20px rgba(255,107,129,0.3)'
                }}
            />

            {/* Cinta horizontal con brillo */}
            <motion.div
                className="absolute top-1/2 left-1 right-1 h-6 bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-400 transform -translate-y-1/2 shadow-lg"
                animate={isOpening ? {
                    scaleX: [1, 0.8, 0],
                    opacity: [1, 0.5, 0],
                    rotateY: [0, 90, 180]
                } : {
                    boxShadow: [
                        '0 0 10px rgba(255,215,0,0.5)',
                        '0 0 20px rgba(255,215,0,0.8)',
                        '0 0 10px rgba(255,215,0,0.5)'
                    ]
                }}
                transition={{
                    duration: isOpening ? 0.6 : 2,
                    delay: isOpening ? 0.3 : 0,
                    repeat: isOpening ? 0 : Infinity
                }}
            />

            {/* Cinta vertical con brillo */}
            <motion.div
                className="absolute left-1/2 top-1 bottom-1 w-6 bg-gradient-to-b from-yellow-400 via-yellow-500 to-yellow-400 transform -translate-x-1/2 shadow-lg"
                animate={isOpening ? {
                    scaleY: [1, 0.8, 0],
                    opacity: [1, 0.5, 0],
                    rotateX: [0, 90, 180]
                } : {
                    boxShadow: [
                        '0 0 10px rgba(255,215,0,0.5)',
                        '0 0 20px rgba(255,215,0,0.8)',
                        '0 0 10px rgba(255,215,0,0.5)'
                    ]
                }}
                transition={{
                    duration: isOpening ? 0.6 : 2,
                    delay: isOpening ? 0.3 : 0,
                    repeat: isOpening ? 0 : Infinity
                }}
            />

            {/* Tapa del regalo con efecto 3D */}
            <motion.div
                className="absolute -top-1 left-3 right-3 h-8 bg-gradient-to-br from-red-400 via-red-500 to-red-600 rounded-2xl shadow-xl"
                animate={isOpening ? {
                    y: [-4, -80, -120],
                    rotateX: [0, -45, -90],
                    rotateZ: [0, 15, 30],
                    opacity: [1, 0.8, 0],
                    scale: [1, 1.1, 1.3]
                } : {
                    y: [-4, -8, -4],
                    rotateX: [0, -5, 0]
                }}
                transition={{
                    duration: isOpening ? 1.2 : 3,
                    delay: isOpening ? 0.5 : 0,
                    ease: isOpening ? "easeOut" : "easeInOut",
                    repeat: isOpening ? 0 : Infinity
                }}
                style={{
                    transformStyle: 'preserve-3d'
                }}
            />

            {/* Moño súper animado */}
            <motion.div
                className="absolute -top-6 left-1/2 transform -translate-x-1/2"
                animate={isOpening ? {
                    y: [-24, -100, -150],
                    scale: [1, 1.2, 0],
                    rotate: [0, 180, 360],
                    opacity: [1, 0.8, 0]
                } : {
                    y: [-24, -28, -24],
                    rotate: [0, 5, -5, 0],
                    scale: [1, 1.05, 1]
                }}
                transition={{
                    duration: isOpening ? 1.2 : 4,
                    delay: isOpening ? 0.5 : 0,
                    ease: "easeInOut",
                    repeat: isOpening ? 0 : Infinity
                }}
            >
                <div className="relative">
                    {/* Centro del moño */}
                    <div className="w-10 h-8 bg-gradient-to-br from-yellow-300 via-yellow-400 to-yellow-500 rounded-full shadow-lg" />
                    {/* Lado izquierdo */}
                    <div className="absolute -left-3 top-1/2 w-6 h-6 bg-gradient-to-br from-yellow-300 via-yellow-400 to-yellow-500 rounded-full transform -translate-y-1/2 shadow-md" />
                    {/* Lado derecho */}
                    <div className="absolute -right-3 top-1/2 w-6 h-6 bg-gradient-to-br from-yellow-300 via-yellow-400 to-yellow-500 rounded-full transform -translate-y-1/2 shadow-md" />
                    {/* Brillo del moño */}
                    <motion.div
                        className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent rounded-full"
                        animate={{
                            opacity: [0.3, 0.7, 0.3]
                        }}
                        transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                    />
                </div>
            </motion.div>

            {/* Destellos mágicos alrededor del regalo */}
            {!isOpening && (
                <>
                    {[...Array(8)].map((_, i) => (
                        <motion.div
                            key={i}
                            className="absolute w-1 h-1 bg-white rounded-full"
                            style={{
                                top: '50%',
                                left: '50%',
                                transform: `rotate(${i * 45}deg) translateY(-60px)`
                            }}
                            animate={{
                                opacity: [0, 1, 0],
                                scale: [0, 1, 0]
                            }}
                            transition={{
                                duration: 2,
                                delay: i * 0.2,
                                repeat: Infinity,
                                ease: "easeInOut"
                            }}
                        />
                    ))}
                </>
            )}
        </div>
    );
};

export default SuperAnimatedGift;