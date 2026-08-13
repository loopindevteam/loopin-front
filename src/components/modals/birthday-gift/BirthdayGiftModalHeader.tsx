"use client";

import { X } from "lucide-react";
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
        <div className="relative p-8">
            <button
                type="button"
                aria-label="Cerrar"
                onClick={onClose}
                className="absolute right-5 top-5 z-20 flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/90 backdrop-blur-sm transition-all duration-200 hover:bg-white/20 hover:text-white active:scale-95"
            >
                <X size={18} />
            </button>

            <div className="relative z-10 text-center" style={{ color: "var(--lp-color-on-brand)" }}>
                <m.h2
                    className="mb-2 text-2xl font-bold tracking-tight sm:text-3xl"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, duration: 0.5 }}
                >
                    {title}
                </m.h2>

                <m.p
                    className="text-base text-white/80 sm:text-lg"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25, duration: 0.5 }}
                >
                    {subtitle}
                </m.p>
            </div>
        </div>
    );
}
