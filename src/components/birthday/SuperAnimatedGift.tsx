"use client";

import { useEffect, useState } from "react";
import { m } from "framer-motion";
import { Gift } from "lucide-react";
import ExplosionParticle from "./ExplosionParticle";

interface SuperAnimatedGiftProps {
    isOpening: boolean;
    onOpenComplete: () => void;
}

const OPEN_DURATION = 0.6;

export default function SuperAnimatedGift({ isOpening, onOpenComplete }: SuperAnimatedGiftProps) {
    const [showBurst, setShowBurst] = useState(false);

    useEffect(() => {
        if (!isOpening) {
            setShowBurst(false);
            return;
        }
        const burstTimer = setTimeout(() => setShowBurst(true), 200);
        const completeTimer = setTimeout(onOpenComplete, OPEN_DURATION * 1000 + 150);
        return () => {
            clearTimeout(burstTimer);
            clearTimeout(completeTimer);
        };
    }, [isOpening, onOpenComplete]);

    return (
        <div className="relative mx-auto flex h-32 w-32 items-center justify-center">
            {showBurst && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    {[...Array(14)].map((_, i) => (
                        <ExplosionParticle key={i} delay={i * 0.015} angle={(i / 14) * Math.PI * 2} />
                    ))}
                </div>
            )}

            <m.div
                className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/20 bg-white/12 backdrop-blur-sm"
                animate={
                    isOpening
                        ? { scale: [1, 1.2, 0.4], opacity: [1, 1, 0] }
                        : { scale: [1, 1.08, 1] }
                }
                transition={
                    isOpening
                        ? { duration: OPEN_DURATION, ease: "easeInOut" }
                        : { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
                }
            >
                <Gift size={40} className="text-white" strokeWidth={1.5} />
            </m.div>
        </div>
    );
}
