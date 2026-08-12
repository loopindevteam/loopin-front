"use client";

import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { useScrollCollapse } from "@/hooks/useScrollCollapse";

interface HeroLayoutProps {
    children: ReactNode;
    className?: string;
    /** Disable collapse (rare). Default true — cliente standard. */
    collapseOnScroll?: boolean;
    /**
     * Fondo del hero. Default: mismos colores que el sidebar / `--lp-gradient-brand`
     * (coral al 100% para que el degrade se vea en el shell corto).
     * En páginas de comercio/credencial pasar `var(--commerce-gradient)`.
     */
    background?: string;
}

const FALLBACK_EXPANDED_PX = 160;
const SCROLL_RANGE = 180;
const BUSY_AT = 0.2;
/** Ignore RO updates for this long after re-expand (matches CSS open duration). */
const SPACER_LOCK_AFTER_EXPAND_MS = 480;

/** Mismos stops que el sidebar / mobile hero; coral al 100% para que se vea en el shell corto. */
const BRAND_HERO_BACKGROUND =
    "linear-gradient(135deg, var(--lp-brand-950) 0%, var(--lp-brand-800) 55%, var(--lp-coral-800) 100%)";

/**
 * Cliente hero shell: fixed to viewport on mobile + collapses on scroll.
 * Spacer is measured once (locked) so re-expand never pushes page content.
 */
export default function HeroLayout({
    children,
    className = "",
    collapseOnScroll = true,
    background = BRAND_HERO_BACKGROUND,
}: HeroLayoutProps) {
    const shellRef = useRef<HTMLElement>(null);
    const expandLockUntilRef = useRef(0);
    const wasExpandedRef = useRef(true);
    const [spacerHeight, setSpacerHeight] = useState(FALLBACK_EXPANDED_PX);
    const busyRef = useRef(false);

    const setProgressVars = useCallback(
        (p: number) => {
            const el = shellRef.current;
            if (!el) return;
            if (!collapseOnScroll) {
                el.style.setProperty("--hero-p", "0");
                if (busyRef.current) {
                    busyRef.current = false;
                    el.removeAttribute("data-hero-busy");
                }
                return;
            }
            el.style.setProperty("--hero-p", String(p));
            const busy = p >= BUSY_AT;
            if (busy !== busyRef.current) {
                busyRef.current = busy;
                if (busy) el.setAttribute("data-hero-busy", "true");
                else el.removeAttribute("data-hero-busy");
            }
        },
        [collapseOnScroll]
    );

    const { expanded } = useScrollCollapse(SCROLL_RANGE, setProgressVars);
    const isExpanded = !collapseOnScroll || expanded;

    // After collapse→expand, freeze spacer updates until open animation ends.
    useEffect(() => {
        if (isExpanded && !wasExpandedRef.current) {
            expandLockUntilRef.current = Date.now() + SPACER_LOCK_AFTER_EXPAND_MS;
        }
        wasExpandedRef.current = isExpanded;
    }, [isExpanded]);

    // Measure expanded height when stable; never shrink; ignore during re-expand.
    useEffect(() => {
        const el = shellRef.current;
        if (!el || typeof ResizeObserver === "undefined") return;

        const sync = () => {
            if (el.getAttribute("data-hero-collapsed") === "true") return;
            if (Date.now() < expandLockUntilRef.current) return;

            const p = Number(el.style.getPropertyValue("--hero-p") || "0");
            if (p > 0.05) return;

            const next = Math.ceil(el.getBoundingClientRect().height);
            if (next <= 0) return;

            // Only grow — never push content by shrinking, never chase open animation.
            setSpacerHeight((prev) => (next > prev ? next : prev));
        };

        sync();
        const ro = new ResizeObserver(sync);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    useEffect(() => {
        setProgressVars(0);
    }, [collapseOnScroll, setProgressVars]);

    return (
        <>
            <section
                ref={shellRef}
                data-hero-collapsed={collapseOnScroll && !isExpanded ? "true" : undefined}
                className={`fixed top-0 right-0 left-0 z-40 flex w-full flex-col items-center justify-center rounded-b-4xl px-5 shadow-[0_8px_24px_rgba(0,0,0,0.18)] md:static md:z-auto md:mb-5 ${className}`}
                style={{
                    background,
                    // Fixed padding — avoids shell growth fighting the expand transition.
                    paddingTop: "calc(env(safe-area-inset-top, 0px) + 2.25rem)",
                    paddingBottom: "1.5rem",
                    gap: "1.125rem",
                }}
            >
                {children}
            </section>
            <div
                className="shrink-0 bg-white md:hidden"
                style={{ height: spacerHeight }}
                aria-hidden
            />
        </>
    );
}
