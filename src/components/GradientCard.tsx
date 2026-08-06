"use client";

import { ReactNode } from "react";
import { m } from "framer-motion";
import { cn } from "@/utils/utils";
import {
    PAGE_REVEAL_ANIMATE,
    PAGE_REVEAL_INITIAL,
    getPageRevealTransition,
} from "@/lib/ui/pageReveal";
import { usePageRevealDelay } from "@/components/ui/PageReveal";

interface GradientCardProps {
    children: ReactNode;
    className?: string;
    /** Delay absoluto; si se omite, usa el índice del PageReveal del layout. */
    delay?: number;
}

export default function GradientCard({
    children,
    className = "",
    delay,
}: GradientCardProps) {
    const resolvedDelay = usePageRevealDelay(delay);

    return (
        <m.div
            className={cn(
                "mb-4 rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-5 sm:p-6",
                className
            )}
            initial={PAGE_REVEAL_INITIAL}
            animate={PAGE_REVEAL_ANIMATE}
            transition={getPageRevealTransition(resolvedDelay)}
        >
            {children}
        </m.div>
    );
}
