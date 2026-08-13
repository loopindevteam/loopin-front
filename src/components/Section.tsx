"use client";
import { m } from "framer-motion";
import {
    PAGE_REVEAL_ANIMATE,
    PAGE_REVEAL_INITIAL,
    getPageRevealTransition,
} from "@/lib/ui/pageReveal";
import { usePageRevealDelay } from "@/components/ui/PageReveal";

interface SectionProps {
    id?: string;
    title?: string;
    children: React.ReactNode;
    delay?: number;
}

export default function Section({ title, children, id, delay }: SectionProps) {
    const resolvedDelay = usePageRevealDelay(delay);

    return (
        <m.section
            id={id}
            className="flex w-full flex-col gap-3"
            initial={PAGE_REVEAL_INITIAL}
            animate={PAGE_REVEAL_ANIMATE}
            transition={getPageRevealTransition(resolvedDelay)}
        >
            {title ? (
                <h2 className="text-base font-semibold text-[var(--lp-color-text)] sm:text-lg">
                    {title}
                </h2>
            ) : null}
            {children}
        </m.section>
    );
}
