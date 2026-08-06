"use client";

import { useEffect, useState } from "react";

const DEFAULT_RANGE = 140;

/**
 * Scroll progress 0→1 for collapsing cliente heroes (web standard).
 */
export function useScrollCollapse(range = DEFAULT_RANGE) {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const onScroll = () => {
            const y = window.scrollY || 0;
            const next = Math.min(1, Math.max(0, y / range));
            setProgress((prev) => (prev === next ? prev : next));
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, [range]);

    return {
        progress,
        /** Roughly expanded enough for expandedContent to stay interactive */
        expanded: progress < 0.65,
    };
}
