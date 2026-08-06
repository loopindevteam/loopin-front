"use client";

import { useEffect, useRef, useState } from "react";

const DEFAULT_RANGE = 180;
/** Collapse chrome (fav / pointer-events) after this progress. */
const COLLAPSE_AT = 0.45;
/** Re-expand chrome only after scrolling back below this. */
const EXPAND_AT = 0.15;

export type ScrollCollapseProgressHandler = (progress: number) => void;

/**
 * Scroll progress 0→1 for collapsing cliente heroes.
 * - Progress updates via rAF (no setState per scroll tick).
 * - Expanded uses hysteresis for discrete chrome (fav, pointer-events).
 */
export function useScrollCollapse(
    range = DEFAULT_RANGE,
    onProgress?: ScrollCollapseProgressHandler
) {
    const [expanded, setExpanded] = useState(true);
    const expandedRef = useRef(true);
    const rafRef = useRef(0);
    const pendingYRef = useRef<number | null>(null);
    const onProgressRef = useRef(onProgress);
    onProgressRef.current = onProgress;

    useEffect(() => {
        const apply = (y: number) => {
            const next = Math.min(1, Math.max(0, y / range));
            onProgressRef.current?.(next);

            let nextExpanded = expandedRef.current;
            if (expandedRef.current && next >= COLLAPSE_AT) {
                nextExpanded = false;
            } else if (!expandedRef.current && next <= EXPAND_AT) {
                nextExpanded = true;
            }

            if (nextExpanded !== expandedRef.current) {
                expandedRef.current = nextExpanded;
                setExpanded(nextExpanded);
            }
        };

        const flush = () => {
            rafRef.current = 0;
            const y = pendingYRef.current ?? window.scrollY ?? 0;
            pendingYRef.current = null;
            apply(y);
        };

        const onScroll = () => {
            pendingYRef.current = window.scrollY || 0;
            if (rafRef.current) return;
            rafRef.current = requestAnimationFrame(flush);
        };

        apply(window.scrollY || 0);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", onScroll);
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, [range]);

    return { expanded };
}
