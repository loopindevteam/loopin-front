"use client";

import { useEffect, useRef, useState } from "react";

const DEFAULT_RANGE = 180;
/** Collapse chrome (fav / pointer-events) after this progress. */
const COLLAPSE_AT = 0.45;
/** Re-expand only near the top so --hero-p is already low (smoother open). */
const EXPAND_AT = 0.06;
/** Min scrollable room before enabling collapse on short pages. */
const MIN_SCROLL_SLACK = 48;

export type ScrollCollapseProgressHandler = (progress: number) => void;

function maxScrollY(): number {
    if (typeof document === "undefined") return 0;
    return Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
    );
}

/**
 * Scroll progress 0→1 for collapsing cliente heroes.
 * Spacer no longer shrinks on collapse, so short-page oscillation is mild;
 * we still skip collapse when there is almost no scroll room.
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
            if (expandedRef.current && maxScrollY() < range + MIN_SCROLL_SLACK) {
                onProgressRef.current?.(0);
                return;
            }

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

        const schedule = () => {
            pendingYRef.current = window.scrollY || 0;
            if (rafRef.current) return;
            rafRef.current = requestAnimationFrame(flush);
        };

        apply(window.scrollY || 0);
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule, { passive: true });
        return () => {
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, [range]);

    return { expanded };
}
