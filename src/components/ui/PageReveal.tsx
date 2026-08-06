"use client";

import {
    createContext,
    useContext,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";
import { m, type HTMLMotionProps } from "framer-motion";
import { usePathname } from "next/navigation";
import {
    PAGE_REVEAL,
    PAGE_REVEAL_ANIMATE,
    PAGE_REVEAL_INITIAL,
    getPageRevealTransition,
} from "@/lib/ui/pageReveal";
import { cn } from "@/utils/utils";

type PageRevealContextValue = {
    takeIndex: () => number;
};

const PageRevealContext = createContext<PageRevealContextValue | null>(null);

/**
 * Scope de cascada por ruta. Montar en layouts (user / encargado / admin).
 * Al cambiar de pathname se remonta y reinicia el índice.
 */
export function PageReveal({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    const pathname = usePathname();
    const counterRef = useRef(0);
    counterRef.current = 0;

    const value = useMemo<PageRevealContextValue>(
        () => ({
            takeIndex: () => counterRef.current++,
        }),
        []
    );

    return (
        <PageRevealContext.Provider value={value}>
            <div className={className} key={pathname}>
                {children}
            </div>
        </PageRevealContext.Provider>
    );
}

/** Delay de entrada: `explicit` gana; si no, índice automático × stagger. */
export function usePageRevealDelay(explicit?: number): number {
    const ctx = useContext(PageRevealContext);
    const [autoIndex] = useState(() => ctx?.takeIndex() ?? 0);
    return explicit ?? autoIndex * PAGE_REVEAL.stagger;
}

type PageRevealItemProps = {
    children: ReactNode;
    className?: string;
    /** Delay absoluto en segundos (override del auto-índice). */
    delay?: number;
} & Omit<HTMLMotionProps<"div">, "children" | "initial" | "animate" | "transition">;

/** Bloque animado (header, card, sección, tabla…). */
export function PageRevealItem({
    children,
    className,
    delay,
    ...rest
}: PageRevealItemProps) {
    const resolvedDelay = usePageRevealDelay(delay);

    return (
        <m.div
            className={cn(className)}
            initial={PAGE_REVEAL_INITIAL}
            animate={PAGE_REVEAL_ANIMATE}
            transition={getPageRevealTransition(resolvedDelay)}
            {...rest}
        >
            {children}
        </m.div>
    );
}
