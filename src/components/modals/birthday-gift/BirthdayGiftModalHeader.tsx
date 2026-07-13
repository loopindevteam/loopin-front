"use client";

import { X, Gift } from "lucide-react";
import { m } from "framer-motion";

interface BirthdayGiftModalHeaderProps {
    title: string;
    subtitle: string;
    onClose: () => void;
}

export default function BirthdayGiftModalHeader({
    title,
    subtitle,
    onClose,
}: BirthdayGiftModalHeaderProps) {
    return (
        <div
            className="p-8 relative overflow-hidden"
            style={{
                background: "linear-gradient(135deg, var(--violet) 0%, var(--rose) 100%)",
            }}
        >
            <div className="absolute inset-0 opacity-20">
                {[...Array(20)].map((_, i) => (
                    <m.div
                        key={i}
                        className="absolute w-2 h-2 bg-white rounded-full"
                        style={{
                            left: `${(i * 17 + 13) % 100}%`,
                            top: `${(i * 23 + 7) % 100}%`,
                        }}
                        animate={{
                            scale: [0, 1, 0],
                            opacity: [0, 1, 0],
                        }}
                        transition={{
                            duration: 3,
                            delay: i * 0.2,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                    />
                ))}
            </div>

            <button
                type="button"
                aria-label="Cerrar"
                className="absolute top-6 right-6 text-white/80 hover:text-white hover:scale-110 transition-all duration-200 z-20"
                onClick={onClose}
            >
                <X size={28} />
            </button>

            <div className="text-center text-white relative z-10">
                <m.div
                    initial={{ scale: 0.95, opacity: 0, rotate: -180 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    transition={{ delay: 0.3, type: "spring", damping: 12 }}
                    className="mb-6"
                >
                    <Gift size={60} className="mx-auto text-yellow-300 drop-shadow-lg" />
                </m.div>

                <m.h2
                    className="text-3xl font-bold mb-3 drop-shadow-lg"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.6 }}
                >
                    {title}
                </m.h2>

                <m.p
                    className="text-white/90 text-lg"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.6 }}
                >
                    {subtitle}
                </m.p>
            </div>
        </div>
    );
}
